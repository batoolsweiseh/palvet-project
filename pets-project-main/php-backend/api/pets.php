<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");


if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/database.php';

try {
    $database = new Database("pets_management");

    $db = $database->getConnection();

    // --- GET: fetch all pets ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $query = "SELECT * FROM pets ORDER BY added_date DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $pets = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($pets);
    } 

    // --- POST: create new pet ---
    else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['name'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: Name is required']);
            exit();
        }

        // Ensure Owner ID 1 exists
        $ownerCheck = $db->prepare("SELECT id FROM owners WHERE id = 1");
        $ownerCheck->execute();
        if ($ownerCheck->rowCount() == 0) {
            $db->exec("INSERT INTO owners (id, name, email, phone) VALUES (1, 'Default Owner', 'default@example.com', '0000000000')");
        }

        // استخدم الأعمدة الموجودة فقط (حذف vaccinated و health_status)

        $query = "INSERT INTO pets (
            id, owner_id, name, species, breed, age, gender, weight, image, added_date,
            microchip_id, blood_type, color, distinguishing_marks
        ) VALUES (
            :id, :owner_id, :name, :species, :breed, :age, :gender, :weight, :image, :added_date,
            :microchip_id, :blood_type, :color, :distinguishing_marks
        )";

        $stmt = $db->prepare($query);
        $id = number_format(microtime(true) * 1000, 0, '', '');

        $stmt->execute([
            'id' => $id,
            'owner_id' => 1,
            'name' => $input['name'],
            'species' => $input['species'] ?? null,
            'breed' => $input['breed'] ?? null,
            'age' => $input['age'] ?? null,
            'gender' => $input['gender'] ?? null,
            'weight' => $input['weight'] ?? null,
            'image' => $input['image'] ?? null,
            'added_date' => date('Y/m/d'),
            'microchip_id' => $input['microchipId'] ?? null,
            'blood_type' => $input['bloodType'] ?? null,
            'color' => $input['color'] ?? null,
            'distinguishing_marks' => $input['distinguishingMarks'] ?? $input['notes'] ?? null

        ]);

        // Return the created pet
        $stmt = $db->prepare("SELECT * FROM pets WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    // --- PUT: update pet ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['id']) || !isset($input['name'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: ID and Name are required']);
            exit();
        }

        // استخدم الأعمدة الموجودة فقط
        $query = "UPDATE pets SET 
            name = :name, 
            species = :species, 
            breed = :breed, 
            age = :age, 
            gender = :gender, 
            weight = :weight, 
            image = :image,
            microchip_id = :microchip_id,
            blood_type = :blood_type,
            color = :color,
            distinguishing_marks = :distinguishing_marks
            WHERE id = :id";

        $stmt = $db->prepare($query);

        $stmt->execute([
            'id' => $input['id'],
            'name' => $input['name'],
            'species' => $input['species'] ?? null,
            'breed' => $input['breed'] ?? null,
            'age' => $input['age'] ?? null,
            'gender' => $input['gender'] ?? null,
            'weight' => $input['weight'] ?? null,
            'image' => $input['image'] ?? null,
            'microchip_id' => $input['microchipId'] ?? null,
            'blood_type' => $input['bloodType'] ?? null,
            'color' => $input['color'] ?? null,
            'distinguishing_marks' => $input['distinguishingMarks'] ?? $input['notes'] ?? null
        ]);

        // Return the updated pet
        $stmt = $db->prepare("SELECT * FROM pets WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }


    // --- DELETE: remove a pet ---
    else if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Try to get ID from query string or request body
        parse_str(file_get_contents("php://input"), $deleteVars);
        $id = $deleteVars['id'] ?? $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(422);
            echo json_encode(['message' => 'ID is required']);
            exit();
        }

        // Delete related records first
        $db->prepare("DELETE FROM medical_conditions WHERE pet_id = :id")->execute(['id' => $id]);
        $db->prepare("DELETE FROM allergies WHERE pet_id = :id")->execute(['id' => $id]);
        $db->prepare("DELETE FROM surgeries WHERE pet_id = :id")->execute(['id' => $id]);
        $db->prepare("DELETE FROM vaccinations WHERE pet_id = :id")->execute(['id' => $id]);

        $stmt = $db->prepare("DELETE FROM pets WHERE id = :id");
        $stmt->bindParam(':id', $id);

        if ($stmt->execute()) {
            echo json_encode(['message' => 'Pet deleted successfully']);
        } else {
            $errorInfo = $stmt->errorInfo();
            http_response_code(500);
            echo json_encode([
                'message' => 'Failed to delete pet',
                'error' => $errorInfo
            ]);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage(),
        "file" => $e->getFile(),
        "line" => $e->getLine()
    ]);
}

