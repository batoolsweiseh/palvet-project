<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/database.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // --- GET: Fetch Veterinarian Profile ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $email = $_GET['email'] ?? null;
        $id = $_GET['id'] ?? null;

        if (!$email && !$id) {
            http_response_code(400);
            echo json_encode(['message' => 'Email or ID is required']);
            exit();
        }

        $query = "SELECT * FROM veterinarians WHERE ";
        $params = [];

        if ($id) {
            $query .= "id = :id";
            $params['id'] = $id;
        } else {
            $query .= "email = :email";
            $params['email'] = $email;
        }

        $stmt = $db->prepare($query);
        $stmt->execute($params);
        $vet = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($vet) {
            // Decode JSON fields if they exist as strings
            if (isset($vet['available_hours']) && is_string($vet['available_hours'])) {
                $vet['available_hours'] = json_decode($vet['available_hours'], true);
            }
            echo json_encode($vet);
        } else {
            http_response_code(404);
            echo json_encode(['message' => 'Veterinarian not found']);
        }
    }

    // --- PUT: Update Veterinarian Profile ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Require authentication
        require_once 'utils/auth.php';
        require_once 'utils/response.php';
        
        $auth = new Auth();
        $user = $auth->requireAuth();
        
        // Only allow clinic users to update veterinarian profiles
        if ($user['user_type'] !== 'clinic') {
            Response::forbidden("Only clinic users can update veterinarian profiles");
        }
        
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['email']) && !isset($input['id'])) {
            http_response_code(422);
            echo json_encode(['message' => 'ID or Email is required for update']);
            exit();
        }
        
        // First, check if the veterinarian exists and belongs to this user's clinic
        $vetCheckQuery = "SELECT v.id, v.clinic_id, c.user_id 
                          FROM veterinarians v 
                          JOIN clinics c ON v.clinic_id = c.id 
                          WHERE ";
        if (isset($input['id'])) {
            $vetCheckQuery .= "v.id = :id";
            $vetCheckParams = ['id' => $input['id']];
        } else {
            $vetCheckQuery .= "v.email = :email";
            $vetCheckParams = ['email' => $input['email']];
        }
        
        $vetCheckStmt = $db->prepare($vetCheckQuery);
        $vetCheckStmt->execute($vetCheckParams);
        $vet = $vetCheckStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$vet) {
            http_response_code(404);
            echo json_encode(['message' => 'Veterinarian not found']);
            exit();
        }
        
        // Verify ownership - the vet must belong to a clinic owned by this user
        if ($vet['user_id'] != $user['id']) {
            Response::forbidden("You can only update veterinarians from your own clinic");
        }

        // Construct Update Query dynamically
        $fields = [];
        $params = [];

        if (isset($input['name'])) { $fields[] = "name = :name"; $params['name'] = $input['name']; }
        if (isset($input['specialization'])) { $fields[] = "specialization = :specialization"; $params['specialization'] = $input['specialization']; }
        if (isset($input['phone'])) { $fields[] = "phone = :phone"; $params['phone'] = $input['phone']; }
        if (isset($input['experience_years'])) { $fields[] = "experience_years = :experience_years"; $params['experience_years'] = $input['experience_years']; }
        if (isset($input['bio'])) { $fields[] = "bio = :bio"; $params['bio'] = $input['bio']; }
        if (isset($input['education'])) { $fields[] = "education = :education"; $params['education'] = $input['education']; }
        if (isset($input['available_hours'])) { 
            $fields[] = "available_hours = :available_hours"; 
            $params['available_hours'] = json_encode($input['available_hours']); 
        }

        if (empty($fields)) {
            echo json_encode(['message' => 'No fields to update']);
            exit();
        }

        $query = "UPDATE veterinarians SET " . implode(', ', $fields) . " WHERE ";
        
        if (isset($input['id'])) {
            $query .= "id = :id";
            $params['id'] = $input['id'];
        } else {
            $query .= "email = :email";
            $params['email'] = $input['email'];
        }

        $stmt = $db->prepare($query);
        
        if ($stmt->execute($params)) {
            echo json_encode(['message' => 'Profile updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['message' => 'Failed to update profile']);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
