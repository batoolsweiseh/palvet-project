<?php
/**
 * Reviews API
 * Product and clinic reviews management
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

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
    
    $method = $_SERVER['REQUEST_METHOD'];
    $type = isset($_GET['type']) ? $_GET['type'] : 'product'; // product or clinic
    
    $typeError = Validator::validateEnum($type, ['product', 'clinic'], 'type');
    if ($typeError) {
        Response::badRequest($typeError);
    }
    
    switch ($method) {
        case 'GET':
            handleGet($db, $type);
            break;
        case 'POST':
            $user = $auth->requireAuth();
            handlePost($db, $type, $user['id']);
            break;
        case 'PUT':
            $user = $auth->requireAuth();
            handlePut($db, $type, $user['id']);
            break;
        case 'DELETE':
            $user = $auth->requireAuth();
            handleDelete($db, $type, $user['id']);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * Get reviews (public - no auth required)
 */
function handleGet($db, $type) {
    $tableName = $type === 'product' ? 'product_reviews' : 'clinic_reviews';
    $itemField = $type === 'product' ? 'product_id' : 'clinic_id';
    
    // Get reviews for specific item
    if (isset($_GET['item_id'])) {
        $itemId = (int)$_GET['item_id'];
        
        $query = "SELECT r.*, u.full_name as user_name
                  FROM {$tableName} r
                  LEFT JOIN users u ON r.user_id = u.id
                  WHERE r.{$itemField} = :item_id
                  ORDER BY r.created_at DESC";
        
        $stmt = $db->prepare($query);
        $stmt->execute(['item_id' => $itemId]);
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Calculate average rating
        $avgQuery = "SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews
                     FROM {$tableName}
                     WHERE {$itemField} = :item_id";
        $stmt = $db->prepare($avgQuery);
        $stmt->execute(['item_id' => $itemId]);
        $stats = $stmt->fetch(PDO::FETCH_ASSOC);
        
        Response::success([
            'reviews' => $reviews,
            'stats' => [
                'average_rating' => round($stats['avg_rating'], 1),
                'total_reviews' => (int)$stats['total_reviews']
            ]
        ]);
    }
    
    // Get all reviews (with pagination)
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $perPage = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 20;
    $offset = ($page - 1) * $perPage;
    
    $query = "SELECT r.*, u.full_name as user_name
              FROM {$tableName} r
              LEFT JOIN users u ON r.user_id = u.id
              ORDER BY r.created_at DESC
              LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['reviews' => $reviews]);
}

/**
 * Create review
 */
function handlePost($db, $type, $userId) {
    $data = json_decode(file_get_contents("php://input"));
    
    $tableName = $type === 'product' ? 'product_reviews' : 'clinic_reviews';
    $itemField = $type === 'product' ? 'product_id' : 'clinic_id';
    $itemTable = $type === 'product' ? 'products' : 'clinics';
    
    // Validate
    $errors = Validator::validateRequired((array)$data, ['item_id', 'rating']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $ratingError = Validator::validateInt($data->rating, 1, 5, 'rating');
    if ($ratingError) {
        Response::validationError(['rating' => $ratingError]);
    }
    
    // Check if item exists
    $checkQuery = "SELECT id FROM {$itemTable} WHERE id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->item_id]);
    
    if (!$stmt->fetch()) {
        Response::notFound(ucfirst($type) . " not found");
    }
    
    // Check if user already reviewed this item
    $duplicateQuery = "SELECT id FROM {$tableName} 
                       WHERE {$itemField} = :item_id AND user_id = :user_id";
    $stmt = $db->prepare($duplicateQuery);
    $stmt->execute(['item_id' => $data->item_id, 'user_id' => $userId]);
    
    if ($stmt->fetch()) {
        Response::badRequest("You have already reviewed this {$type}");
    }
    
    // Insert review
    $insertQuery = "INSERT INTO {$tableName} ({$itemField}, user_id, rating, comment)
                    VALUES (:item_id, :user_id, :rating, :comment)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'item_id' => $data->item_id,
        'user_id' => $userId,
        'rating' => $data->rating,
        'comment' => $data->comment ?? null
    ]);
    
    $reviewId = $db->lastInsertId();
    
    // Update average rating in the item table
    updateAverageRating($db, $type, $data->item_id);
    
    Response::created(['id' => $reviewId], "Review submitted successfully");
}

/**
 * Update review
 */
function handlePut($db, $type, $userId) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Review ID required");
    }
    
    $tableName = $type === 'product' ? 'product_reviews' : 'clinic_reviews';
    $itemField = $type === 'product' ? 'product_id' : 'clinic_id';
    
    // Get review and verify ownership
    $checkQuery = "SELECT * FROM {$tableName} WHERE id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id]);
    $review = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$review) {
        Response::notFound("Review not found");
    }
    
    if ($review['user_id'] != $userId) {
        Response::forbidden("You can only edit your own reviews");
    }
    
    // Build update query
    $updates = [];
    $params = ['id' => $data->id];
    
    if (isset($data->rating)) {
        $ratingError = Validator::validateInt($data->rating, 1, 5, 'rating');
        if ($ratingError) {
            Response::validationError(['rating' => $ratingError]);
        }
        $updates[] = "rating = :rating";
        $params['rating'] = $data->rating;
    }
    
    if (isset($data->comment)) {
        $updates[] = "comment = :comment";
        $params['comment'] = $data->comment;
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE {$tableName} SET " . implode(', ', $updates) . " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    // Update average rating
    updateAverageRating($db, $type, $review[$itemField]);
    
    Response::success(null, "Review updated successfully");
}

/**
 * Delete review
 */
function handleDelete($db, $type, $userId) {
    if (!isset($_GET['id'])) {
        Response::badRequest("Review ID required");
    }
    
    $reviewId = (int)$_GET['id'];
    $tableName = $type === 'product' ? 'product_reviews' : 'clinic_reviews';
    $itemField = $type === 'product' ? 'product_id' : 'clinic_id';
    
    // Get review and verify ownership
    $checkQuery = "SELECT * FROM {$tableName} WHERE id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $reviewId]);
    $review = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$review) {
        Response::notFound("Review not found");
    }
    
    if ($review['user_id'] != $userId) {
        Response::forbidden("You can only delete your own reviews");
    }
    
    $itemId = $review[$itemField];
    
    // Delete review
    $deleteQuery = "DELETE FROM {$tableName} WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $reviewId]);
    
    // Update average rating
    updateAverageRating($db, $type, $itemId);
    
    Response::success(null, "Review deleted successfully");
}

/**
 * Helper: Update average rating in item table
 */
function updateAverageRating($db, $type, $itemId) {
    $tableName = $type === 'product' ? 'product_reviews' : 'clinic_reviews';
    $itemField = $type === 'product' ? 'product_id' : 'clinic_id';
    $itemTable = $type === 'product' ? 'products' : 'clinics';
    
    // Calculate new average
    $avgQuery = "SELECT AVG(rating) as avg_rating, COUNT(*) as total
                 FROM {$tableName}
                 WHERE {$itemField} = :item_id";
    $stmt = $db->prepare($avgQuery);
    $stmt->execute(['item_id' => $itemId]);
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Update item table
    if ($type === 'product') {
        $updateQuery = "UPDATE {$itemTable} 
                       SET rating = :rating, reviews_count = :count 
                       WHERE id = :id";
    } else {
        $updateQuery = "UPDATE {$itemTable} 
                       SET rating = :rating, total_reviews = :count 
                       WHERE id = :id";
    }
    
    $stmt = $db->prepare($updateQuery);
    $stmt->execute([
        'rating' => round($stats['avg_rating'], 1),
        'count' => $stats['total'],
        'id' => $itemId
    ]);
}
?>
