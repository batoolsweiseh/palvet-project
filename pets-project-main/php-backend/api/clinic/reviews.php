<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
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
    
    // Auth check moved to specific methods
    // $user = $auth->requireAuth(); 
    // $userId = $user['id'];

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Public Access
        $clinicId = $_GET['clinic_id'] ?? null;
        if (!$clinicId) {
            Response::badRequest("clinic_id is required");
        }

        $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
        $limit = isset($_GET['limit']) ? max(1, intval($_GET['limit'])) : 5;
        $offset = ($page - 1) * $limit;
        
        $ratingFilter = isset($_GET['rating']) ? intval($_GET['rating']) : null;

        $conditions = ["clinic_id = :cid"];
        $params = ['cid' => $clinicId];
        
        if ($ratingFilter) {
            $conditions[] = "rating = :rating";
            $params['rating'] = $ratingFilter;
        }

        $whereSQL = implode(" AND ", $conditions);

        // Get Total Count
        $countQuery = "SELECT COUNT(*) FROM clinic_reviews WHERE $whereSQL";
        $stmt = $db->prepare($countQuery);
        $stmt->execute($params);
        $totalReviews = $stmt->fetchColumn();
        $totalPages = ceil($totalReviews / $limit);

        // Get Reviews
        $query = "SELECT r.id, r.rating, r.comment, r.created_at, u.full_name as user_name 
                  FROM clinic_reviews r 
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
        
        if (!isset($data->clinic_id) || !isset($data->rating)) {
            Response::badRequest("Missing required fields: clinic_id, rating");
        }

        $clinicId = $data->clinic_id;
        $rating = floatval($data->rating);
        $comment = $data->comment ?? '';

        if ($rating < 1 || $rating > 5) {
            Response::badRequest("Rating must be between 1 and 5");
        }

        // Insert Review
        $query = "INSERT INTO clinic_reviews (clinic_id, user_id, rating, comment) VALUES (:cid, :uid, :rating, :comment)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            'cid' => $clinicId,
            'uid' => $userId,
            'rating' => $rating,
            'comment' => $comment
        ]);

        // Update Clinic Aggregated Rating (Denormalization)
        updateClinicRating($db, $clinicId);

        Response::success(null, "Review submitted successfully");
    } else {
        Response::badRequest("Method not allowed");
    }

} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

function updateClinicRating($db, $clinicId) {
    // Recalculate average rating and count
    $query = "SELECT COUNT(*) as count, AVG(rating) as avg_rating FROM clinic_reviews WHERE clinic_id = :cid";
    $stmt = $db->prepare($query);
    $stmt->execute(['cid' => $clinicId]);
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);

    $count = $stats['count'];
    $rating = number_format((float)$stats['avg_rating'], 1, '.', '');

    // Update clinic table
    $update = "UPDATE clinics SET rating = :rating, total_reviews = :count WHERE id = :cid"; // Note: total_reviews col name based on debug schema
    // Wait, debug schema said `total_reviews`. Schema file said `review_count`.
    // Let's check debug_schema_v2.php output for clinics table again.
    // Output: `total_reviews | int(11)`.
    // So `total_reviews` is correct.
    
    $stmt = $db->prepare($update);
    $stmt->execute(['rating' => $rating, 'count' => $count, 'cid' => $clinicId]);
}
?>
