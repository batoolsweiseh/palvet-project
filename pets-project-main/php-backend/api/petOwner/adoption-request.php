<?php
/**
 * Adoption Requests API
 * Handle pet adoption requests from pet owners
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
    
    // Require authentication
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $user);
            break;
        case 'POST':
            handlePost($db, $user);
            break;
        case 'PUT':
            handlePut($db, $user);
            break;
        case 'DELETE':
            handleDelete($db, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * GET - Fetch adoption requests
 */
function handleGet($db, $user) {
    // Both pet owners (requesters) and pet owners (receivers) use this endpoint
    $userId = $user['id'];
    
    $query = "SELECT ar.*, p.name as pet_name, p.species, p.breed, p.age, p.image,
              po.full_name as owner_name, po.phone as owner_phone,
              p.owner_id as pet_owner_id,
              CASE 
                WHEN ar.requester_id = :user_id THEN 'sent'
                ELSE 'received'
              END as direction
              FROM adoption_requests ar
              JOIN pets p ON ar.pet_id = p.id
              JOIN users po ON p.owner_id = po.id
              WHERE ar.requester_id = :user_id OR p.owner_id = :user_id
              ORDER BY ar.created_at DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['user_id' => $userId]);
    
    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['requests' => $requests]);
}

/**
 * POST - Create new adoption request
 */
function handlePost($db, $user) {
    if ($user['user_type'] !== 'petowner') {
        Response::forbidden("Only pet owners can submit adoption requests");
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    $errors = Validator::validateRequired((array)$data, ['pet_id']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Use user ID directly as requester ID
    $requesterId = $user['id'];
    
    // Verify pet exists and is available for adoption
    $petQuery = "SELECT * FROM pets WHERE id = :pet_id";
    $petStmt = $db->prepare($petQuery);
    $petStmt->execute(['pet_id' => $data->pet_id]);
    $pet = $petStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$pet) {
        Response::notFound("Pet not found");
    }
    
    // Check if pet is marked for adoption
    if (!isset($pet['is_for_adoption']) || !$pet['is_for_adoption']) {
        Response::validationError(['pet_id' => 'This pet is not available for adoption']);
    }
    
    // Check if user already has a pending request for this pet
    $existingQuery = "SELECT id FROM adoption_requests 
                      WHERE pet_id = :pet_id AND requester_id = :requester_id 
                      AND status = 'pending'";
    $existingStmt = $db->prepare($existingQuery);
    $existingStmt->execute([
        'pet_id' => $data->pet_id,
        'requester_id' => $requesterId
    ]);
    
    if ($existingStmt->fetch()) {
        Response::validationError(['pet_id' => 'You already have a pending request for this pet']);
    }
    
    // Create adoption request
    $insertQuery = "INSERT INTO adoption_requests 
                   (pet_id, requester_id, requester_name, requester_phone, requester_email,
                    requester_address, message, status, created_at)
                   VALUES 
                   (:pet_id, :requester_id, :requester_name, :requester_phone, :requester_email,
                    :requester_address, :message, 'pending', NOW())";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'requester_id' => $requesterId,
        'requester_name' => $data->name ?? $user['full_name'],
        'requester_phone' => $data->phone ?? null,
        'requester_email' => $data->email ?? $user['email'],
        'requester_address' => $data->address ?? null,
        'message' => $data->message ?? null
    ]);
    
    $requestId = $db->lastInsertId();

    // Create Notification for the Pet Owner
    try {
        $notifQuery = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) 
                       VALUES (:user_id, 'adoption_request', 'طلب تبني جديد', :message, :related_id, 0, NOW())";
        
        $notifStmt = $db->prepare($notifQuery);
        $notifStmt->execute([
            'user_id' => $pet['owner_id'],
            'message' => "يوجد طلب تبني جديد لأليفك: " . $pet['name'],
            'related_id' => $requestId
        ]);
    } catch (Exception $e) {
        // Log error but don't fail the request
        error_log("Failed to create notification: " . $e->getMessage());
    }
    
    Response::created([
        'id' => $requestId,
        'message' => 'Adoption request submitted successfully',
        'status' => 'pending'
    ]);
}

/**
 * PUT - Update adoption request status
 */
function handlePut($db, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Request ID required");
    }
    
    // Get request details
    $requestQuery = "SELECT ar.*, p.owner_id 
                     FROM adoption_requests ar
                     JOIN pets p ON ar.pet_id = p.id
                     WHERE ar.id = :id";
    $requestStmt = $db->prepare($requestQuery);
    $requestStmt->execute(['id' => $data->id]);
    $request = $requestStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$request) {
        Response::notFound("Adoption request not found");
    }
    
    // Use user ID directly
    
    // Authorization: Only the pet owner (who listed the pet) or the requester can update
    // Note: p.owner_id in pets table now refers to users table directly
    $isOwner = ($user['id'] == $request['owner_id']);
    $isRequester = ($user['id'] == $request['requester_id']);
    
    if (!$isOwner && !$isRequester) {
        Response::forbidden("You don't have permission to update this request");
    }
    
    // Build update
    $updates = [];
    $params = ['id' => $data->id];
    
    // Only pet owner can approve/reject
    if (isset($data->status) && $isOwner) {
        $validStatuses = ['pending', 'approved', 'rejected'];
        if (!in_array($data->status, $validStatuses)) {
            Response::validationError(['status' => 'Invalid status']);
        }
        
        $updates[] = "status = :status";
        $params['status'] = $data->status;
        
        if ($data->status === 'approved') {
            $updates[] = "approved_at = NOW()";
            
            // Mark pet as adopted
            $updatePetQuery = "UPDATE pets SET adoption_status = 'adopted', is_for_adoption = FALSE 
                              WHERE id = :pet_id";
            $updatePetStmt = $db->prepare($updatePetQuery);
            $updatePetStmt->execute(['pet_id' => $request['pet_id']]);
            
            // Reject other pending requests for this pet
            $rejectOthersQuery = "UPDATE adoption_requests 
                                 SET status = 'rejected', notes = 'Pet already adopted'
                                 WHERE pet_id = :pet_id AND id != :request_id AND status = 'pending'";
            $rejectStmt = $db->prepare($rejectOthersQuery);
            $rejectStmt->execute(['pet_id' => $request['pet_id'], 'request_id' => $data->id]);
        }
    }
    
    // Requester can cancel their own request
    if (isset($data->status) && $data->status === 'cancelled' && $isRequester) {
        $updates[] = "status = 'cancelled'";
    }
    
    if (isset($data->notes)) {
        $updates[] = "notes = :notes";
        $params['notes'] = $data->notes;
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE adoption_requests SET " . implode(', ', $updates) . 
                   " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Adoption request updated successfully");
}

/**
 * DELETE - Cancel/delete adoption request
 */
function handleDelete($db, $user) {
    if (!isset($_GET['id'])) {
        Response::badRequest("Request ID required");
    }
    
    $requestId = (int)$_GET['id'];
    
    // Use user ID directly
    
    // Verify ownership
    $checkQuery = "SELECT id FROM adoption_requests 
                   WHERE id = :id AND requester_id = :requester_id AND status = 'pending'";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->execute(['id' => $requestId, 'requester_id' => $user['id']]);
    
    if (!$checkStmt->fetch()) {
        Response::forbidden("Request not found or cannot be deleted");
    }
    
    // Soft delete - mark as cancelled
    $updateQuery = "UPDATE adoption_requests SET status = 'cancelled' WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['id' => $requestId]);
    
    Response::success(null, "Adoption request cancelled successfully");
}
