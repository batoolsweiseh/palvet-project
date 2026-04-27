<?php
/**
 * PalVet Adoption Match API - Revised
 * Path: php-backend/api/petOwner/get_adoption_match.php
 */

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
    $inputData = json_decode(file_get_contents("php://input"), true);
    $userId = $inputData['user_id'] ?? null;

    if (!$userId) {
        throw new Exception("Missing user_id");
    }

    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // 1. Get User Pets info to tailor the suggestion
    $userPetsStmt = $db->prepare("SELECT id, name, species FROM pets WHERE owner_id = ?");
    $userPetsStmt->execute([$userId]);
    $userPets = $userPetsStmt->fetchAll(PDO::FETCH_ASSOC);

    $userSpecies = [];
    $userExcludedIds = [];
    foreach ($userPets as $pet) {
        $s = strtolower(trim($pet['species']));
        if ($s && !in_array($s, $userSpecies)) $userSpecies[] = $s;
        $userExcludedIds[] = $pet['id'];
    }

    $suggestions = [];

    // 2. Try to match by species first (Best matches)
    if (!empty($userSpecies)) {
        $sPlaces = implode(',', array_fill(0, count($userSpecies), '?'));
        
        $idClause = "";
        $params = $userSpecies;
        if (!empty($userExcludedIds)) {
            $idClause = "AND p.id NOT IN (" . implode(',', array_fill(0, count($userExcludedIds), '?')) . ")";
            $params = array_merge($params, $userExcludedIds);
        }

        $query = "
            SELECT p.*, ap.id as adoption_id, ap.location as adoption_location
            FROM adoption_pets ap
            JOIN pets p ON ap.pet_id = p.id
            WHERE p.is_for_adoption = 1 
            AND p.adoption_status = 'available'
            AND ap.status = 'available'
            AND LOWER(TRIM(p.species)) IN ($sPlaces)
            $idClause
            ORDER BY ap.created_at DESC
            LIMIT 5
        ";

        $stmt = $db->prepare($query);
        $stmt->execute($params);
        $matches = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($matches as $suggestion) {
            $speciesLower = strtolower(trim($suggestion['species']));
            $speciesAr = ($speciesLower == 'cat' || $speciesLower == 'قطة') ? 'القطط' : 
                          (($speciesLower == 'dog' || $speciesLower == 'كلب') ? 'الكلاب' : $suggestion['species']);
            
            $suggestions[] = [
                "id" => $suggestion['id'],
                "adoption_id" => $suggestion['adoption_id'],
                "name" => $suggestion['name'],
                "age" => $suggestion['age'] ? (int)$suggestion['age'] : 0,
                "location" => $suggestion['adoption_location'] ?? 'نابلس',
                "image" => $suggestion['image'],
                "reason" => "بما أنك خبير في رعاية {$speciesAr}، قد تجد في {$suggestion['name']} رفيقاً جديداً مميزاً.",
                "species" => $suggestion['species'],
                "breed" => $suggestion['breed'] ?: 'غير معروف',
                "type" => "match"
            ];
            $userExcludedIds[] = $suggestion['id'];
        }
    }

    // 3. Fallback: Latest available pets that the user doesn't own
    if (count($suggestions) < 10) {
        $limit = 10 - count($suggestions);
        $idClause = "";
        $paramsArr = [];
        if (!empty($userExcludedIds)) {
            $idClause = "AND p.id NOT IN (" . implode(',', array_fill(0, count($userExcludedIds), '?')) . ")";
            $paramsArr = $userExcludedIds;
        }

        $query = "
            SELECT p.*, ap.id as adoption_id, ap.location as adoption_location
            FROM adoption_pets ap
            JOIN pets p ON ap.pet_id = p.id
            WHERE p.is_for_adoption = 1 
            AND p.adoption_status = 'available'
            AND ap.status = 'available'
            $idClause
            ORDER BY ap.created_at DESC
            LIMIT $limit
        ";

        $stmt = $db->prepare($query);
        $stmt->execute($paramsArr);
        $fallbacks = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($fallbacks as $suggestion) {
            $suggestions[] = [
                "id" => $suggestion['id'],
                "adoption_id" => $suggestion['adoption_id'],
                "name" => $suggestion['name'],
                "age" => $suggestion['age'] ? (int)$suggestion['age'] : 0,
                "location" => $suggestion['adoption_location'] ?? 'نابلس',
                "image" => $suggestion['image'],
                "reason" => "تعرّف على صديق جديد يبحث عن منزل دافئ في Palvet.",
                "species" => $suggestion['species'],
                "breed" => $suggestion['breed'] ?: 'غير معروف',
                "type" => "fallback"
            ];
            $userExcludedIds[] = $suggestion['id'];
        }
    }

    // 4. Final Fallback: Any available pet (if still empty)
    if (empty($suggestions)) {
        $query = "
            SELECT p.*, ap.id as adoption_id, ap.location as adoption_location
            FROM adoption_pets ap
            JOIN pets p ON ap.pet_id = p.id
            WHERE p.is_for_adoption = 1 
            AND p.adoption_status = 'available'
            AND ap.status = 'available'
            ORDER BY RAND()
            LIMIT 3
        ";
        $extras = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);
        foreach ($extras as $suggestion) {
            $suggestions[] = [
                "id" => $suggestion['id'],
                "adoption_id" => $suggestion['adoption_id'],
                "name" => $suggestion['name'],
                "age" => $suggestion['age'] ? (int)$suggestion['age'] : 0,
                "location" => $suggestion['adoption_location'] ?? 'نابلس',
                "image" => $suggestion['image'],
                "reason" => "هل تفكر في منح هذا الصديق فرصة ثانية للحياة؟",
                "species" => $suggestion['species'],
                "breed" => $suggestion['breed'] ?: 'غير معروف',
                "type" => "extra"
            ];
        }
    }

    // Return response
    echo json_encode([
        "status" => "success",
        "data" => $suggestions
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
