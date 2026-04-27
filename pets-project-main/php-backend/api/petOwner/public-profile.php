<?php
/**
 * Public User Profile API
 * Fetch public profile information and pets for a specific user
 * Used for verifying potential adopters
 */

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");
header("Content-Type: application/json; charset=UTF-8");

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
    
    // Require authentication (only logged in users can view other profiles)
    $auth = new Auth();
    $currentUser = $auth->requireAuth();
    
    // Get target user ID from query params
    $targetUserId = isset($_GET['user_id']) ? $_GET['user_id'] : null;
    
    if (!$targetUserId) {
        Response::badRequest("User ID is required");
    }
    
    // 1. Fetch User Details (Public Info only)
    $userQuery = "SELECT id, full_name, city, bio, user_photo, created_at, user_type 
                  FROM users 
                  WHERE id = :id";
    $userStmt = $db->prepare($userQuery);
    $userStmt->execute(['id' => $targetUserId]);
    $userProfile = $userStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$userProfile) {
        Response::notFound("User not found");
    }
    
    // 2. Fetch User's Pets
    $petsQuery = "SELECT id, name, species, breed, age, gender, image, 
                         vaccinated, adoption_status
                  FROM pets 
                  WHERE owner_id = :owner_id 
                  ORDER BY added_date DESC";
                  
    $petsStmt = $db->prepare($petsQuery);
    $petsStmt->execute(['owner_id' => $targetUserId]);
    $pets = $petsStmt->fetchAll(PDO::FETCH_ASSOC);
    
    // 3. Get Stats
    $statsQuery = "SELECT 
                    (SELECT COUNT(*) FROM pets WHERE owner_id = :uid1) as pets_count,
                    (SELECT COUNT(*) FROM adoption_requests WHERE requester_id = :uid2) as requests_count";
    $statsStmt = $db->prepare($statsQuery);
    $statsStmt->execute(['uid1' => $targetUserId, 'uid2' => $targetUserId]);
    $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);

    // Construct Response
    $response = [
        'profile' => [
            'id' => $userProfile['id'],
            'name' => $userProfile['full_name'],
            'city' => $userProfile['city'] ?? 'غير محدد',
            'bio' => $userProfile['bio'] ?? 'لا يوجد نبذة شخصية',
            'image' => $userProfile['user_photo'],
            'join_date' => $userProfile['created_at'],
            'role' => $userProfile['user_type']
        ],
        'stats' => [
            'pets_count' => (int)$stats['pets_count'],
            'requests_made' => (int)$stats['requests_count']
        ],
        'pets' => $pets
    ];
    
    Response::success($response);

} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}
?>
