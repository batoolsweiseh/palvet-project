<?php
/**
 * Store API - Read-Only Product Listing for Pet Owners
 * Pet owners can view products from clinics
 * Clinics CANNOT use this endpoint - use clinic/products.php instead
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

// Only GET is allowed - this is READ-ONLY for pet owners
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::badRequest("Only GET requests are allowed. Clinics should use clinic/products.php for product management.");
}

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    
    // Build query - show ALL available products from ALL clinics
    $query = "SELECT p.*, 
              pc.name as category_name,
              c.name as clinic_name,
              c.id as clinic_id
              FROM products p 
              LEFT JOIN product_categories pc ON p.category_id = pc.id
              LEFT JOIN clinics c ON p.clinic_id = c.id
              WHERE p.is_available = 1";
    
    $params = [];
    
    // Filter by clinic (optional - to show one clinic's store)
    if (isset($_GET['clinic_id']) && $_GET['clinic_id'] !== 'all') {
        $query .= " AND p.clinic_id = :clinic_id";
        $params['clinic_id'] = $_GET['clinic_id'];
    }
    
    // Filter by category
    if (isset($_GET['category']) && $_GET['category'] !== 'all') {
        $query .= " AND p.category_id = :category";
        $params['category'] = $_GET['category'];
    }

    // Filter by animal_type
    if (isset($_GET['animal_type']) && $_GET['animal_type'] !== 'all') {
        $query .= " AND (p.animal_type = :animal_type OR p.animal_type = 'both' OR p.animal_type = 'all')";
        $params['animal_type'] = $_GET['animal_type'];
    }
    
    // Search
    // Search
    if (isset($_GET['search']) && !empty($_GET['search'])) {
        $query .= " AND (p.name LIKE :search1 OR p.description LIKE :search2 OR c.name LIKE :search3)";
        $params['search1'] = "%{$_GET['search']}%";
        $params['search2'] = "%{$_GET['search']}%";
        $params['search3'] = "%{$_GET['search']}%";
    }
    
    // Sorting
    $sort = $_GET['sort'] ?? 'default';
    switch ($sort) {
        case 'price_low':
        case 'price-low':
            $query .= " ORDER BY p.price ASC";
            break;
        case 'price_high':
        case 'price-high':
            $query .= " ORDER BY p.price DESC";
            break;
        case 'name':
            $query .= " ORDER BY p.name ASC";
            break;
        case 'rating':
            $query .= " ORDER BY p.rating DESC";
            break;
        default:
            $query .= " ORDER BY p.id DESC";
    }
    
    // Pagination
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 20;
    $offset = ($page - 1) * $limit;
    
    // Get total count
    // JOIN clinics to support searching by clinic name in the count query
    $countQuery = "SELECT COUNT(*) as total 
                   FROM products p 
                   LEFT JOIN clinics c ON p.clinic_id = c.id 
                   WHERE p.is_available = 1";

    if (isset($_GET['clinic_id']) && $_GET['clinic_id'] !== 'all') {
        $countQuery .= " AND p.clinic_id = :clinic_id";
    }
    if (isset($_GET['category']) && $_GET['category'] !== 'all') {
        $countQuery .= " AND p.category_id = :category";
    }
    if (isset($_GET['animal_type']) && $_GET['animal_type'] !== 'all') {
        $countQuery .= " AND (p.animal_type = :animal_type OR p.animal_type = 'both' OR p.animal_type = 'all')";
    }
    if (isset($_GET['search']) && !empty($_GET['search'])) {
        // Must match the main query's search logic exactly
        $countQuery .= " AND (p.name LIKE :search1 OR p.description LIKE :search2 OR c.name LIKE :search3)";
    }
    
    $countStmt = $db->prepare($countQuery);
    $countStmt->execute($params);
    $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Add pagination to main query
    $query .= " LIMIT :limit OFFSET :offset";
    $params['limit'] = $limit;
    $params['offset'] = $offset;
    
    $stmt = $db->prepare($query);
    
    // Bind pagination params separately (PDO requirement)
    foreach ($params as $key => $value) {
        if ($key === 'limit' || $key === 'offset') {
            $stmt->bindValue(":$key", $value, PDO::PARAM_INT);
        } else {
            $stmt->bindValue(":$key", $value);
        }
    }
    
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success([
        'products' => $products,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => (int)$total,
            'pages' => ceil($total / $limit)
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => [
            "message" => $e->getMessage(),
            "file" => $e->getFile(),
            "line" => $e->getLine()
        ]
    ], JSON_UNESCAPED_UNICODE);
}
