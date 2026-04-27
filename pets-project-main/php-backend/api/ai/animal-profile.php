<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../utils/auth.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $auth = new Auth();
    $user_id = $auth->getAuthenticatedUserId();

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!$data) {
            throw new Exception("No data provided");
        }

        $db->beginTransaction();

        // 1. Save to 'pets' table (Primary Record)
        $pet_id = $data['id'] ?? number_format(microtime(true) * 1000, 0, '', '');
        
        $sqlPet = "INSERT INTO pets (id, owner_id, name, species, breed, age, gender, weight, color, status, image) 
                   VALUES (:id, :owner_id, :name, :species, :breed, :age, :gender, :weight, :color, :status, :image)
                   ON DUPLICATE KEY UPDATE 
                   name=:name, species=:species, breed=:breed, age=:age, gender=:gender, weight=:weight, color=:color, status=:status, image=:image";
        
        $stmtPet = $db->prepare($sqlPet);
        $stmtPet->execute([
            'id' => $pet_id,
            'owner_id' => $user_id,
            'name' => $data['name'],
            'species' => $data['species'],
            'breed' => $data['breed'] ?? null,
            'age' => $data['age'] ?? 0,
            'gender' => $data['gender'] ?? 'unknown',
            'weight' => $data['weight'] ?? null,
            'color' => $data['color'] ?? null,
            'status' => $data['status'] ?? 'available',
            'image' => $data['image'] ?? null
        ]);

        // 2. Save Behavioral Data
        if (isset($data['behavior'])) {
            $bh = $data['behavior'];
            $sqlBh = "INSERT INTO pet_behavior (animal_id, activity_level, is_aggressive, social_behavior, training_level, notes)
                      VALUES (:animal_id, :activity_level, :is_aggressive, :social_behavior, :training_level, :notes)
                      ON DUPLICATE KEY UPDATE 
                      activity_level=:activity_level, is_aggressive=:is_aggressive, social_behavior=:social_behavior, training_level=:training_level, notes=:notes";
            
            $stmtBh = $db->prepare($sqlBh);
            $stmtBh->execute([
                'animal_id' => $pet_id,
                'activity_level' => $bh['activity_level'] ?? 'medium',
                'is_aggressive' => (isset($bh['is_aggressive']) && $bh['is_aggressive']) ? 1 : 0,
                'social_behavior' => $bh['social_behavior'] ?? null,
                'training_level' => $bh['training_level'] ?? 'none',
                'notes' => $bh['notes'] ?? null
            ]);
        }

        // 3. Save Medical Data (as a record for AI training)
        if (isset($data['medical'])) {
            $med = $data['medical'];
            $sqlMed = "INSERT INTO medical_records (pet_id, visit_date, symptoms, disease_name, diagnosis, treatment, notes)
                       VALUES (:pet_id, CURDATE(), :symptoms, :disease_name, :diagnosis, :treatment, :notes)";
            
            $stmtMed = $db->prepare($sqlMed);
            $stmtMed->execute([
                'pet_id' => $pet_id,
                'symptoms' => $med['symptoms'] ?? null,
                'disease_name' => $med['disease_name'] ?? null,
                'diagnosis' => $med['diagnosis'] ?? null,
                'treatment' => $med['treatment'] ?? null,
                'notes' => $med['notes'] ?? null
            ]);
        }

        // 4. Save AI Images Metadata
        if (isset($data['ai_images']) && is_array($data['ai_images'])) {
            foreach ($data['ai_images'] as $img) {
                $sqlImg = "INSERT INTO ai_animal_images (animal_id, image_path, image_type, label)
                           VALUES (:animal_id, :image_path, :image_type, :label)";
                $stmtImg = $db->prepare($sqlImg);
                $stmtImg->execute([
                    'animal_id' => $pet_id,
                    'image_path' => $img['path'],
                    'image_type' => $img['type'] ?? 'other',
                    'label' => $img['label'] ?? null
                ]);
            }
        }

        $db->commit();
        echo json_encode(["status" => "success", "pet_id" => $pet_id, "message" => "AI Profile updated fully"]);

    } else if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $pet_id = $_GET['pet_id'] ?? null;
        if (!$pet_id) throw new Exception("Pet ID required");

        // Fetch everything
        $res = [];
        
        $qPet = $db->prepare("SELECT * FROM pets WHERE id = ?");
        $qPet->execute([$pet_id]);
        $res['basic'] = $qPet->fetch(PDO::FETCH_ASSOC);

        $qBh = $db->prepare("SELECT * FROM pet_behavior WHERE animal_id = ?");
        $qBh->execute([$pet_id]);
        $res['behavior'] = $qBh->fetch(PDO::FETCH_ASSOC);

        $qMed = $db->prepare("SELECT * FROM medical_records WHERE pet_id = ? ORDER BY visit_date DESC LIMIT 5");
        $qMed->execute([$pet_id]);
        $res['medical_history'] = $qMed->fetchAll(PDO::FETCH_ASSOC);

        $qImg = $db->prepare("SELECT * FROM ai_animal_images WHERE animal_id = ?");
        $qImg->execute([$pet_id]);
        $res['ai_images'] = $qImg->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode($res);
    }

} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
