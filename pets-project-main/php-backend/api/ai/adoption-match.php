<?php
/**
 * PalVet Adoption Match API
 * Smart pet matching algorithm with fallback to latest pets
 * Path: php-backend/api/ai/adoption-match.php
 */

// CORS Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';

try {
    $inputData = json_decode(file_get_contents("php://input"), true);
    $userId = $inputData['user_id'] ?? null;

    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $userPetSpecies = [];
    $excludeIds = [];

    // 1. جلب بيانات مستخدم (إن وجد) لاستثناء حيواناته وتحليل اهتماماته
    if ($userId) {
        $userPetsStmt = $db->prepare("
            SELECT id, species 
            FROM pets 
            WHERE owner_id = ? 
            AND (adoption_status IS NULL OR adoption_status != 'adopted')
        ");
        $userPetsStmt->execute([$userId]);
        $userPetsData = $userPetsStmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($userPetsData as $row) {
            $species = mb_strtolower(trim($row['species']));
            if (!in_array($species, $userPetSpecies)) {
                $userPetSpecies[] = $species;
            }
            $excludeIds[] = $row['id'];
        }
    }

    $recommendations = [];

    // 2. محاولة المطابقة المخصصة (فقط إذا كان لدى المستخدم حيوانات)
    if (!empty($userPetSpecies)) {
        
        // 2.1 البحث عن قطط ودودة (إذا كان يملك قططاً)
        if (in_array('cat', $userPetSpecies) || in_array('قطة', $userPetSpecies)) {
            $excludePart = !empty($excludeIds) ? "AND p.id NOT IN (" . implode(',', array_fill(0, count($excludeIds), '?')) . ")" : "";
            $matchStmt = $db->prepare("
                SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at,
                       u.city, u.full_name as owner_name
                FROM adoption_pets ap
                JOIN pets p ON ap.pet_id = p.id
                LEFT JOIN users u ON p.owner_id = u.id
                WHERE p.adoption_status = 'available'
                AND (p.species = 'cat' OR p.species = 'قطة')
                $excludePart
                AND (p.distinguishing_marks LIKE '%friendly%' OR p.distinguishing_marks LIKE '%social%' OR p.distinguishing_marks LIKE '%ودود%')
                ORDER BY ap.created_at DESC LIMIT 3
            ");
            $matchStmt->execute($excludeIds);
            $friendlyCats = $matchStmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($friendlyCats as $pet) {
                $recommendations[] = [
                    "pet" => formatPetData($pet),
                    "match_reason" => "لأن لديك قطة، نقترح عليك هذه القطة الودودة لتكون رفيقة رائعة لقطتك الحالية! 🐱"
                ];
                $excludeIds[] = $pet['id'];
            }
        }
        
        // 2.2 البحث عن نفس الأنواع التي يملكها المستخدم
        if (count($recommendations) < 3) {
            $limit = 3 - count($recommendations);
            $placeholders = implode(',', array_fill(0, count($userPetSpecies), '?'));
            $excludePart = !empty($excludeIds) ? "AND p.id NOT IN (" . implode(',', array_fill(0, count($excludeIds), '?')) . ")" : "";
            
            $matchStmt = $db->prepare("
                SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at, u.city, u.full_name as owner_name
                FROM adoption_pets ap
                JOIN pets p ON ap.pet_id = p.id
                LEFT JOIN users u ON p.owner_id = u.id
                WHERE p.adoption_status = 'available'
                AND p.species IN ($placeholders)
                $excludePart
                ORDER BY ap.created_at DESC LIMIT $limit
            ");
            $matchStmt->execute(array_merge($userPetSpecies, $excludeIds));
            foreach ($matchStmt->fetchAll(PDO::FETCH_ASSOC) as $pet) {
                $speciesArabic = formatSpeciesArabic($pet['species']);
                $recommendations[] = [
                    "pet" => formatPetData($pet),
                    "match_reason" => "بما أنك تملك خبرة في تربية $speciesArabic، قد يعجبك هذا الصديق الجديد لينضم لعائلتك! 🏡"
                ];
                $excludeIds[] = $pet['id'];
            }
        }
    }

    // 3. الفلتر العام (Fallback): إذا لم نصل للعدد المطلوب، أو لم نجد مطابقة، نجلب أحدث الحيوانات
    if (count($recommendations) < 5) {
        $limit = 5 - count($recommendations);
        $excludePart = !empty($excludeIds) ? "AND p.id NOT IN (" . implode(',', array_fill(0, count($excludeIds), '?')) . ")" : "";
        
        $latestStmt = $db->prepare("
            SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at, u.city, u.full_name as owner_name
            FROM adoption_pets ap
            JOIN pets p ON ap.pet_id = p.id
            LEFT JOIN users u ON p.owner_id = u.id
            WHERE p.adoption_status = 'available'
            $excludePart
            ORDER BY ap.created_at DESC LIMIT $limit
        ");
        $latestStmt->execute($excludeIds);
        foreach ($latestStmt->fetchAll(PDO::FETCH_ASSOC) as $pet) {
            $isFallback = (count($recommendations) === 0);
            $reason = $isFallback 
                ? "بما أنه لا توجد مطابقات حالياً، نودّ أن نعرّفك على {$pet['name']} الذي انضم إلينا حديثاً ✨" 
                : "اكتشف هذا الأليف المتاح حديثاً للتبني، قد يكون هو صديقك الجديد! ✨";
            
            $recommendations[] = [
                "pet" => formatPetData($pet),
                "match_reason" => $reason,
                "is_fallback" => $isFallback
            ];
            $excludeIds[] = $pet['id'];
        }
    }

    echo json_encode(["status" => "success", "data" => $recommendations]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}

function formatPetData($pet) {
    return [
        "id" => $pet['id'],
        "name" => $pet['name'],
        "species" => $pet['species'],
        "breed" => $pet['breed'],
        "age" => $pet['age'],
        "image" => $pet['image'],
        "location" => $pet['city'] ?? 'غير محدد',
        "vaccinated" => $pet['vaccinated'] ?? 0
    ];
}

function formatSpeciesArabic($species) {
    $mapping = [
        'cat' => 'القطط', 'dog' => 'الكلاب', 'bird' => 'الطيور', 'rabbit' => 'الأرانب',
        'قطة' => 'القطط', 'كلب' => 'الكلاب', 'عصفور' => 'الطيور', 'طائر' => 'الطيور', 'أرنب' => 'الأرانب'
    ];
    return $mapping[mb_strtolower(trim($species))] ?? $species;
}
