<?php
/**
 * Pet Owner Profile API
 * Manage pet owner profile data
 */

require_once __DIR__ . '/../utils/cors.php';
handleCors();

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    // Only pet owners can access this endpoint
    if ($user['user_type'] !== 'petowner') {
        Response::forbidden("This endpoint is for pet owners only");
    }
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $userId, $user);
            break;
            
        case 'PUT':
            handlePut($db, $userId, $user);
            break;
            
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * Get pet owner profile
 */
function handleGet($db, $userId, $user) {
    // Get user record
    $query = "SELECT id, full_name, email, phone, city, address, bio, user_photo, created_at
              FROM users
              WHERE id = :user_id";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['user_id' => $userId]);
    $profile = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$profile) {
        Response::notFound("Profile not found");
    }
    
    // Get statistics
    
    // Pet count
    $petQuery = "SELECT COUNT(*) as count FROM pets WHERE owner_id = :owner_id";
    $stmt = $db->prepare($petQuery);
    $stmt->execute(['owner_id' => $userId]); // owner_id is now user_id
    $petsCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Favorites count
    $favQuery = "SELECT COUNT(*) as count FROM favorites WHERE user_id = :user_id";
    $stmt = $db->prepare($favQuery);
    $stmt->execute(['user_id' => $userId]);
    $favoritesCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Appointments count
    $apptQuery = "SELECT COUNT(*) as count FROM bookings WHERE user_id = :user_id";
    $stmt = $db->prepare($apptQuery);
    $stmt->execute(['user_id' => $userId]);
    $appointmentsCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Adoption pets count
    $adoptionQuery = "SELECT COUNT(*) as count FROM adoption_pets WHERE owner_id = :user_id";
    $stmt = $db->prepare($adoptionQuery);
    $stmt->execute(['user_id' => $userId]);
    $adoptionsCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    // Construct response
    $response = [
        'id' => $profile['id'], // This is now user_id, which matches logic effectively
        'user_id' => $profile['id'],
        'name' => $profile['full_name'],
        'email' => $profile['email'],
        'phone' => $profile['phone'],
        'address' => $profile['address'],
        'city' => $profile['city'],
        'bio' => $profile['bio'],
        'profile_image' => $profile['user_photo'],
        'join_date' => $profile['created_at'],
        'stats' => [
            'pets' => (int)$petsCount,
            'favorites' => (int)$favoritesCount,
            'appointments' => (int)$appointmentsCount,
            'adoptions' => (int)$adoptionsCount
        ]
    ];
    
    Response::success($response);
}

/**
 * Update pet owner profile
 */
function handlePut($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Build update query dynamically based on provided fields
    $updates = [];
    $params = ['user_id' => $userId];
    
    // Key mapping: input_field => db_column
    $fieldMap = [
        'owner_name' => 'full_name',
        'email' => 'email',
        'phone' => 'phone',
        'address' => 'address',
        'city' => 'city',
        'bio' => 'bio',
        'profile_image' => 'user_photo'
    ];
    
    foreach ($fieldMap as $jsonKey => $dbCol) {
        if (isset($data->$jsonKey)) {
            $updates[] = "$dbCol = :$dbCol";
            $params[$dbCol] = $data->$jsonKey;
        }
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    // Validation
    if (isset($data->email)) {
        $emailError = Validator::validateEmail($data->email);
        if ($emailError !== null) {
            Response::validationError(['email' => $emailError]);
        }
    }
    
    if (isset($data->phone)) {
        $phoneError = Validator::validatePhone($data->phone);
        if ($phoneError !== null) {
            Response::validationError(['phone' => $phoneError]);
        }
    }
    
    // Execute update on users table
    $updateQuery = "UPDATE users SET " . implode(', ', $updates) . " WHERE id = :user_id";
    
    try {
        $stmt = $db->prepare($updateQuery);
        $stmt->execute($params);
        Response::success(null, "Profile updated successfully");
    } catch (PDOException $e) {
        if ($e->errorInfo[1] == 1062) { // Duplicate entry for email
             Response::validationError(['email' => 'Email already exists']);
        }
        throw $e;
    }
}
?>
