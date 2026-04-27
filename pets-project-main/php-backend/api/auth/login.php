<?php
// Prevent any non-JSON output
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/jwt_config.php';
require_once __DIR__ . '/../utils/JWT.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // Ensure users table exists (Simple auto-setup)
    $db->exec("CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255),
        user_type ENUM('petowner', 'clinic') DEFAULT 'petowner',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    $data = json_decode(file_get_contents("php://input"));

    if (!isset($data->email) || !isset($data->password)) {
        http_response_code(400);
        echo json_encode(["message" => "Email and password are required."]);
        exit();
    }

    // Find user by email
    $query = "SELECT * FROM users WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":email", $data->email);
    $stmt->execute();

    if ($stmt->rowCount() == 0) {
        // If database is empty, let's give a helpful message
        http_response_code(401);
        echo json_encode(["message" => "لا يوجد حساب مسجل بهذا البريد. يرجى إنشاء حساب جديد أولاً."]);
        exit();
    }

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Verify password
    if (!password_verify($data->password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(["message" => "البريد الإلكتروني أو كلمة المرور غير صحيحة"]);
        exit();
    }

    // Get related data based on user type
    $relatedId = null;
    if ($user['user_type'] === 'clinic') {
        $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id LIMIT 1";
        $clinicStmt = $db->prepare($clinicQuery);
        $clinicStmt->execute(['user_id' => $user['id']]);
        $clinic = $clinicStmt->fetch(PDO::FETCH_ASSOC);
        $relatedId = $clinic ? $clinic['id'] : null;
    } else if ($user['user_type'] === 'petowner') {
        // Since tables are merged, relatedId is same as user id
        $relatedId = $user['id'];
    }

    // Generate JWT
    $payload = [
        'iss' => 'http://localhost/pets-project', // Issuer
        'aud' => 'http://localhost/pets-project', // Audience
        'iat' => time(), // Issued at
        'exp' => time() + JWT_EXPIRATION, // Expiration time
        'sub' => $user['id'], // Subject (User ID)
        'type' => $user['user_type'] // User role
    ];

    $token = JWT::encode($payload, JWT_SECRET);

    http_response_code(200);
    echo json_encode([
        "message" => "Login successful",
        "user" => [
            "id" => $user['id'],
            "email" => $user['email'],
            "name" => $user['full_name'],
            "type" => $user['user_type'],
            "relatedId" => $relatedId,
            "image" => $user['user_photo'] ?? null,
            "profile_image" => $user['user_photo'] ?? null,
            "city" => $user['city'] ?? null
        ],
        "token" => $token
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
