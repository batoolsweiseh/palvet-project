<?php
/**
 * Favorites API
 * Manage user favorites (clinics and products)
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    // Require authentication for all operations
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $userId);
            break;
            
        case 'POST':
            handlePost($db, $userId);
            break;
            
        case 'DELETE':
            handleDelete($db, $userId);
            break;
            
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * Get user's favorites
 */
function handleGet($db, $userId) {
    // Pagination parameters
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 12;
    $offset = ($page - 1) * $limit;

    // Get filter type (clinic, product, or all)
    $type = isset($_GET['type']) ? $_GET['type'] : 'all';
    
    if ($type !== 'all' && !in_array($type, ['clinic', 'product'])) {
        Response::badRequest("Invalid type. Must be 'clinic', 'product', or 'all'");
    }
    
    // Build total count query
    $countQuery = "SELECT COUNT(*) FROM favorites WHERE user_id = :user_id";
    if ($type !== 'all') {
        $countQuery .= " AND favoritable_type = :type";
    }
    $stmt = $db->prepare($countQuery);
    $countParams = ['user_id' => $userId];
    if ($type !== 'all') {
        $countParams['type'] = $type;
    }
    $stmt->execute($countParams);
    $totalCount = (int)$stmt->fetchColumn();

    // Build main data query
    $query = "SELECT f.id, f.favoritable_type, f.favoritable_id, f.created_at";
    
    if ($type === 'clinic') {
        $query .= ", c.name, c.name_en, c.address, c.phone, c.rating, c.image, c.logo, c.cover_image, c.city
                   FROM favorites f
                   JOIN clinics c ON f.favoritable_id = c.id
                   WHERE f.user_id = :user_id AND f.favoritable_type = 'clinic'
                   ORDER BY f.created_at DESC";
    } elseif ($type === 'product') {
        $query .= ", p.name, p.description, p.price, p.discount_price, p.image, p.brand,
                   pc.name as category_name
                   FROM favorites f
                   JOIN products p ON f.favoritable_id = p.id
                   LEFT JOIN product_categories pc ON p.category_id = pc.id
                   WHERE f.user_id = :user_id AND f.favoritable_type = 'product'
                   ORDER BY f.created_at DESC";
    } else {
        $query .= " FROM favorites f
                   WHERE f.user_id = :user_id
                   ORDER BY f.favoritable_type, f.created_at DESC";
    }

    // Apply pagination
    $query .= " LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
    if ($type !== 'all') {
        // No need for type param here as it's hardcoded in the if/elseif branches
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $favorites = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // If type is 'all', we need to fetch details for each favorite
    if ($type === 'all' && count($favorites) > 0) {
        $enrichedFavorites = [];
        foreach ($favorites as $fav) {
            $enriched = $fav;
            
            if ($fav['favoritable_type'] === 'clinic') {
                $clinicQuery = "SELECT name, address, phone, rating, image, logo, cover_image, city 
                               FROM clinics WHERE id = :id";
                $stmt = $db->prepare($clinicQuery);
                $stmt->execute(['id' => $fav['favoritable_id']]);
                $details = $stmt->fetch(PDO::FETCH_ASSOC);
                $enriched = array_merge($enriched, $details ?: []);
            } elseif ($fav['favoritable_type'] === 'product') {
                $productQuery = "SELECT p.name, p.description, p.price, p.discount_price, 
                                p.image, p.brand, pc.name as category_name
                                FROM products p
                                LEFT JOIN product_categories pc ON p.category_id = pc.id
                                WHERE p.id = :id";
                $stmt = $db->prepare($productQuery);
                $stmt->execute(['id' => $fav['favoritable_id']]);
                $details = $stmt->fetch(PDO::FETCH_ASSOC);
                $enriched = array_merge($enriched, $details ?: []);
            }
            
            $enrichedFavorites[] = $enriched;
        }
        $favorites = $enrichedFavorites;
    }
    
    Response::success([
        'favorites' => $favorites,
        'count' => count($favorites),
        'pagination' => [
            'total' => $totalCount,
            'page' => $page,
            'limit' => $limit,
            'pages' => ceil($totalCount / $limit)
        ]
    ]);
}

/**
 * Add a favorite
 */
function handlePost($db, $userId) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    $errors = Validator::validateRequired((array)$data, ['type', 'id']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Validate type
    $typeError = Validator::validateEnum($data->type, ['clinic', 'product'], 'type');
    if ($typeError) {
        Response::validationError(['type' => $typeError]);
    }
    
    // Validate ID is integer
    $idError = Validator::validateInt($data->id, 1, null, 'id');
    if ($idError) {
        Response::validationError(['id' => $idError]);
    }
    
    // Check if item exists
    $tableName = $data->type === 'clinic' ? 'clinics' : 'products';
    $checkQuery = "SELECT id FROM $tableName WHERE id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id]);
    
    if (!$stmt->fetch()) {
        Response::notFound(ucfirst($data->type) . " not found");
    }
    
    // Try to insert (will fail if already favorited due to UNIQUE constraint)
    try {
        $insertQuery = "INSERT INTO favorites (user_id, favoritable_type, favoritable_id) 
                       VALUES (:user_id, :type, :id)";
        $stmt = $db->prepare($insertQuery);
        $stmt->execute([
            'user_id' => $userId,
            'type' => $data->type,
            'id' => $data->id
        ]);
        
        Response::created([
            'id' => $db->lastInsertId(),
            'message' => 'Added to favorites'
        ]);
        
    } catch (PDOException $e) {
        // Check if it's a duplicate entry error
        if ($e->getCode() == 23000) {
            Response::badRequest("Already in favorites");
        }
        throw $e;
    }
}

/**
 * Remove a favorite
 */
function handleDelete($db, $userId) {
    // Accept both DELETE /favorites/:id and DELETE /favorites?type=X&id=Y
    
    if (isset($_GET['type']) && (isset($_GET['itemId']) || isset($_GET['id']))) {
        // Delete by type and item ID (product/clinic ID)
        $type = $_GET['type'];
        $itemId = (int)($_GET['itemId'] ?? $_GET['id']);
        
        $typeError = Validator::validateEnum($type, ['clinic', 'product'], 'type');
        if ($typeError) {
            Response::badRequest($typeError);
        }
        
        $deleteQuery = "DELETE FROM favorites 
                       WHERE user_id = :user_id 
                       AND favoritable_type = :type 
                       AND favoritable_id = :item_id";
        $stmt = $db->prepare($deleteQuery);
        $stmt->execute([
            'user_id' => $userId,
            'type' => $type,
            'item_id' => $itemId
        ]);
        
    } elseif (isset($_GET['id'])) {
        // Delete by favorite record ID
        $favoriteId = (int)$_GET['id']; // Ensure favoriteId is cast to int
        
        $deleteQuery = "DELETE FROM favorites WHERE id = :id AND user_id = :user_id";
        $stmt = $db->prepare($deleteQuery);
        $stmt->execute([
            'id' => $favoriteId,
            'user_id' => $userId
        ]);
        
    } else {
        Response::badRequest("Must provide either 'id' or both 'type' and either 'itemId' or 'id'");
    }
    
    if ($stmt->rowCount() > 0) {
        Response::success(null, "Removed from favorites");
    } else {
        Response::notFound("Favorite not found");
    }
}
?>
