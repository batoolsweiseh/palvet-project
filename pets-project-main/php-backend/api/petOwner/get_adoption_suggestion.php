<?php
/**
 * PalVet Adoption Suggestion API - Revised
 * Path: php-backend/api/petOwner/get_adoption_suggestion.php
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

    // 1. Get User Context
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

    // 2. Targeted Suggestions (Species Match)
    if (!empty($userSpecies)) {
        $sPlaces = implode(',', array_fill(0, count($userSpecies), '?'));
        $idClause = "";
        $params = $userSpecies;
        if (!empty($userExcludedIds)) {
            $idClause = "AND p.id NOT IN (" . implode(',', array_fill(0, count($userExcludedIds), '?')) . ")";
            $params = array_merge($params, $userExcludedIds);
        }

        $query = "
            SELECT p.*, ap.location as adoption_location, ap.created_at as listed_at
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
                "name" => $suggestion['name'],
                "age" => $suggestion['age'] ? (int)($suggestion['age']) : 0,
                "location" => $suggestion['adoption_location'] ?? 'غير محدد',
                "image" => $suggestion['image'],
                "recommendation_reason" => "بما أنك تهتم برعاية {$speciesAr}، قد ترغب في التعرف على {$suggestion['name']}.",
                "badge" => "مطابقة مخصصة",
                "species" => $suggestion['species'],
                "breed" => $suggestion['breed'] ?: 'غير معروف'
            ];
            $userExcludedIds[] = $suggestion['id'];
        }
    }

    // 3. Fallback: Latest Available
    if (count($suggestions) < 10) {
        $limit = 10 - count($suggestions);
        $idClause = "";
        $paramsArr = [];
        if (!empty($userExcludedIds)) {
            $idClause = "AND p.id NOT IN (" . implode(',', array_fill(0, count($userExcludedIds), '?')) . ")";
            $paramsArr = $userExcludedIds;
        }

        $query = "
            SELECT p.*, ap.location as adoption_location, ap.created_at as listed_at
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
                "name" => $suggestion['name'],
                "age" => $suggestion['age'] ? (int)($suggestion['age']) : 0,
                "location" => $suggestion['adoption_location'] ?? 'غير محدد',
                "image" => $suggestion['image'],
                "recommendation_reason" => "انضم مؤخراً صديق جديد لبرنامج التبني، ربما يكون الرفيق المثالي لك.",
                "badge" => "اقتراح جديد",
                "species" => $suggestion['species'],
                "breed" => $suggestion['breed'] ?: 'غير معروف'
            ];
            $userExcludedIds[] = $suggestion['id'];
        }
    }

    // 4. Final Fallback: Any available
    if (empty($suggestions)) {
        $query = "
            SELECT p.*, ap.location as adoption_location, ap.created_at as listed_at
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
                "name" => $suggestion['name'],
                "age" => $suggestion['age'] ? (int)($suggestion['age']) : 0,
                "location" => $suggestion['adoption_location'] ?? 'غير محدد',
                "image" => $suggestion['image'],
                "recommendation_reason" => "هل فكرت في تبني أليف جديد؟ شاهد هذا الاقتراح المميز.",
                "badge" => "اقتراح",
                "species" => $suggestion['species'],
                "breed" => $suggestion['breed'] ?: 'غير معروف'
            ];
        }
    }

    if (!empty($suggestions)) {
        echo json_encode([
            "status" => "success",
            "data" => $suggestions
        ]);
    } else {
        echo json_encode(["status" => "success", "data" => [], "message" => "No pets available for adoption"]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
