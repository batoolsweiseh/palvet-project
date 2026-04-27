<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $data = json_decode(file_get_contents("php://input"));

    if (
        !isset($data->email) || 
        !isset($data->password) || 
        !isset($data->userType)
    ) {
        http_response_code(400);
        echo json_encode(["message" => "Incomplete data. Email, password and userType are required."]);
        exit();
    }

    // Check if email already exists
    $checkQuery = "SELECT id FROM users WHERE email = :email";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->bindParam(":email", $data->email);
    $checkStmt->execute();

    if ($checkStmt->rowCount() > 0) {
        http_response_code(409); // Conflict
        echo json_encode(["message" => "Email already exists."]);
        exit();
    }

    // Hash password
    $password_hash = password_hash($data->password, PASSWORD_BCRYPT);

    // Insert into users table
    $query = "INSERT INTO users (email, password_hash, user_type, full_name) VALUES (:email, :password_hash, :user_type, :full_name)";
    $stmt = $db->prepare($query);

    $fullName = isset($data->name) ? $data->name : explode('@', $data->email)[0];

    $stmt->bindParam(":email", $data->email);
    $stmt->bindParam(":password_hash", $password_hash);
    $stmt->bindParam(":user_type", $data->userType);
    $stmt->bindParam(":full_name", $fullName);

    if ($stmt->execute()) {
        $userId = $db->lastInsertId();
        $relatedId = null;

        // If user is a clinic, create a clinic record
        if ($data->userType === 'clinic') {
            // Generate a unique ID for the clinic (using timestamp as in previous schema)
            $clinicId = number_format(microtime(true) * 1000, 0, '', '');
            
            $clinicQuery = "INSERT INTO clinics (id, user_id, name, email, phone, address, created_at) VALUES (:id, :user_id, :name, :email, :phone, :address, NOW())";
            $clinicStmt = $db->prepare($clinicQuery);
            
            // Default values for new clinic
            $clinicName = $fullName; // Use user's name as clinic name initially
            $clinicPhone = isset($data->phone) ? $data->phone : "";
            $clinicAddress = isset($data->address) ? $data->address : "العنوان غير محدد";

            $clinicStmt->bindParam(":id", $clinicId);
            $clinicStmt->bindParam(":user_id", $userId);
            $clinicStmt->bindParam(":name", $clinicName);
            $clinicStmt->bindParam(":email", $data->email);
            $clinicStmt->bindParam(":phone", $clinicPhone);
            $clinicStmt->bindParam(":address", $clinicAddress);
            
            if ($clinicStmt->execute()) {
                $relatedId = $clinicId;
            } else {
                // Rollback user creation if clinic creation fails (simplified)
                $db->exec("DELETE FROM users WHERE id = $userId");
                throw new Exception("Failed to create clinic profile.");
            }
        }
        else if ($data->userType === 'petowner') {
             // Since pet_owners table is merged into users, relatedId is just the userId
             $relatedId = $userId;
        }

        http_response_code(201);
        echo json_encode([
            "message" => "User registered successfully.",
            "user" => [
                "id" => $userId,
                "email" => $data->email,
                "name" => $fullName,
                "type" => $data->userType,
                "related_id" => $relatedId
            ]
        ]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to register user."]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
