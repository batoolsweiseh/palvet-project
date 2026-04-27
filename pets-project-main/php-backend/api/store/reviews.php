<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Public Access
        $productId = $_GET['product_id'] ?? null;
        if (!$productId) {
            Response::badRequest("product_id is required");
        }

        $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
        $limit = isset($_GET['limit']) ? max(1, intval($_GET['limit'])) : 5;
        $offset = ($page - 1) * $limit;
        
        $ratingFilter = isset($_GET['rating']) ? intval($_GET['rating']) : null;

        $conditions = ["product_id = :pid"];
        $params = ['pid' => $productId];
        
        if ($ratingFilter) {
            $conditions[] = "rating = :rating";
            $params['rating'] = $ratingFilter;
        }

        $whereSQL = implode(" AND ", $conditions);

        // Get Total Count
        $countQuery = "SELECT COUNT(*) FROM product_reviews WHERE $whereSQL";
        $stmt = $db->prepare($countQuery);
        $stmt->execute($params);
        $totalReviews = $stmt->fetchColumn();
        $totalPages = ceil($totalReviews / $limit);

        // Get Reviews
        $query = "SELECT r.id, r.rating, r.comment, r.created_at, u.full_name as user_name 
                  FROM product_reviews r 
                  LEFT JOIN users u ON r.user_id = u.id
                  WHERE $whereSQL 
                  ORDER BY r.created_at DESC 
                  LIMIT :limit OFFSET :offset";
        
        $stmt = $db->prepare($query);
        foreach ($params as $key => $val) {
            $stmt->bindValue(":$key", $val);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);

        Response::success([
            'reviews' => $reviews,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => $totalPages,
                'total_items' => $totalReviews,
                'per_page' => $limit
            ]
        ]);

    } else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $user = $auth->requireAuth(); 
        $userId = $user['id'];

        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->product_id) || !isset($data->rating)) {
            Response::badRequest("Missing required fields: product_id, rating");
        }

        $productId = $data->product_id;
        $rating = floatval($data->rating);
        $comment = $data->comment ?? '';

        if ($rating < 1 || $rating > 5) {
            Response::badRequest("Rating must be between 1 and 5");
        }

        // Insert Review
        $query = "INSERT INTO product_reviews (product_id, user_id, rating, comment, created_at) VALUES (:pid, :uid, :rating, :comment, NOW())";
        $stmt = $db->prepare($query);
        $stmt->execute([
            'pid' => $productId,
            'uid' => $userId,
            'rating' => $rating,
            'comment' => $comment
        ]);

        // Update Product Aggregated Rating (Denormalization)
        updateProductRating($db, $productId);

        Response::success(null, "Review submitted successfully");
    } else {
        Response::badRequest("Method not allowed");
    }

} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

function updateProductRating($db, $productId) {
    // Recalculate average rating and count
    $query = "SELECT COUNT(*) as count, AVG(rating) as avg_rating FROM product_reviews WHERE product_id = :pid";
    $stmt = $db->prepare($query);
    $stmt->execute(['pid' => $productId]);
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);

    $count = $stats['count'];
    $rating = number_format((float)$stats['avg_rating'], 1, '.', '');

    // CHECK if we update `inventory_items` or `products`.
    // The main table seems to be `products` based on schema analysis, but `inventory_items` links product to clinic.
    // The reviews link to `product_id`. `products` table has `rating` and `reviews_count`.
    
    $update = "UPDATE products SET rating = :rating, reviews_count = :count WHERE id = :pid";
    
    $stmt = $db->prepare($update);
    $stmt->execute(['rating' => $rating, 'count' => $count, 'pid' => $productId]);
}
?>
