<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

require_once '../config/database.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $userId = isset($_SERVER['HTTP_X_USER_ID']) ? $_SERVER['HTTP_X_USER_ID'] : null;
    $city = isset($_GET['city']) ? $_GET['city'] : null;

    if (!$city && $userId) {
        // Find city from users table instead of pet_owners
        $query = "SELECT city FROM users WHERE id = :user_id LIMIT 1";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":user_id", $userId);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $city = $row['city'];
        }
    }

    $clinicsQuery = "SELECT id, name, address, phone, email FROM clinics";
    $params = [];

    if ($city) {
        // Basic search by city in address
        $clinicsQuery .= " WHERE address LIKE :city";
        // Add wildcards
        $cityParam = "%" . $city . "%";
        $params[':city'] = $cityParam;
    } else {
        // If no city found, maybe limit to random 5 or distinct ones?
        $clinicsQuery .= " ORDER BY RAND() LIMIT 5";
    }

    $stmt = $db->prepare($clinicsQuery);
    
    if ($city) {
        $stmt->bindParam(':city', $cityParam);
    }
    
    $stmt->execute();
    $clinics = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Add dummy distance and availability for UI consistent (optional)
    foreach ($clinics as &$clinic) {
        $clinic['distance'] = 'غير محدد'; // Calculation requires geolocation
        $clinic['available'] = 'مفتوح'; 
    }

    echo json_encode([
        "success" => true,
        "city_used" => $city,
        "data" => $clinics
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
?>
