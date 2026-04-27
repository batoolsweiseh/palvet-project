<?php
/**
 * Palvet AI Featured Recommendations API
 * Path: php-backend/api/ai/featured_recommendations.php
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 1. Setup & Autoload
$autoloadPath = __DIR__ . '/../../../vendor/autoload.php';
require_once $autoloadPath;
require_once __DIR__ . '/../config/database.php';

use Dotenv\Dotenv;

// 2. Load Env
try {
    $dotenv = Dotenv::createImmutable(realpath(__DIR__ . '/../../../'));
    $dotenv->load();
} catch (Exception $e) {
    // Env might get loaded from server
}

$apiKey = $_ENV['GEMINI_API_KEY'] ?? $_SERVER['GEMINI_API_KEY'] ?? getenv('GEMINI_API_KEY');

if (!$apiKey) {
    echo json_encode(["status" => "error", "message" => "Server Config Error: Missing API Key"]);
    exit();
}

// 3. Get User ID (Case-insensitive headers)
$headers = array_change_key_case(getallheaders(), CASE_LOWER);
$userId = $headers['x-user-id'] ?? $_GET['user_id'] ?? null;

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // DEBUG LOGGING
    error_log("FEATURED_DEBUG: userId=" . ($userId ?? 'NULL'));
    header("X-Debug-UserID: " . ($userId ?? 'NULL'));

    // 4. Handle Cases (User vs Guest)
    $pets = [];
    $userSpecies = [];
    if ($userId) {
        // [MODIFIED] Added gender to the query
        $petStmt = $db->prepare("SELECT id, name, species, breed, age, gender FROM pets WHERE owner_id = ?");
        $petStmt->execute([$userId]);
        $pets = $petStmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($pets as &$pet) {
            $userSpecies[] = strtolower(trim($pet['species']));
            $condStmt = $db->prepare("SELECT name FROM medical_conditions WHERE pet_id = ?");
            $condStmt->execute([$pet['id']]);
            $pet['conditions'] = $condStmt->fetchAll(PDO::FETCH_COLUMN);

            $algStmt = $db->prepare("SELECT name FROM allergies WHERE pet_id = ?");
            $algStmt->execute([$pet['id']]);
            $pet['allergies'] = $algStmt->fetchAll(PDO::FETCH_COLUMN);
        }
        unset($pet);
        $userSpecies = array_unique($userSpecies);
    }

    // 5. Fetch Candidate Products
    $prodQuery = "SELECT p.*, pc.name as category_name, c.name as clinic_name 
                  FROM products p 
                  LEFT JOIN product_categories pc ON p.category_id = pc.id
                  LEFT JOIN clinics c ON p.clinic_id = c.id
                  WHERE p.is_available = 1";
    
    // Initial species filtering at SQL level
    if (!empty($userSpecies)) {
        $allowed = ["'both'", "'all'", "'general'"];
        foreach ($userSpecies as $s) {
            $s = strtolower(trim($s));
            if ($s === 'cat' || $s === 'قط') $allowed[] = "'cat'";
            elseif ($s === 'dog' || $s === 'كلب') $allowed[] = "'dog'";
            elseif ($s === 'bird' || $s === 'طير' || $s === 'طيور') $allowed[] = "'bird'";
            else $allowed[] = "'" . addslashes($s) . "'"; 
        }
        $prodQuery .= " AND p.animal_type IN (" . implode(", ", array_unique($allowed)) . ")";
    }

    $prodStmt = $db->query($prodQuery . " LIMIT 200");
    $allProducts = $prodStmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($allProducts)) {
        echo json_encode(["status" => "success", "data" => []]);
        exit();
    }

    // 6. REFACTOR: Local Decision Engine logic
    if (empty($pets)) {
        // GUEST CASE: Pick featured/top-rated products
        shuffle($allProducts);
        $selected = array_slice($allProducts, 0, 8);
        foreach ($selected as &$p) {
            $p['recommendation_reason'] = "منتج مميز ومختار بعناية لضمان جودة حياة أليفك.";
        }
        echo json_encode(["status" => "success", "data" => $selected]);
        exit();
    }

    // USER CASE: Intelligent local pre-selection for each pet
    if (!function_exists('normalizeArabic')) {
        function normalizeArabic($text) {
            if (!$text) return "";
            $search = array("أ", "إ", "آ", "ة", "ى", "ـ", "ً", "ٌ", "ٍ", "َ", "ُ", "ِ", "ّ", "ْ");
            $replace = array("ا", "ا", "ا", "ه", "ي", "", "", "", "", "", "", "", "", "");
            return str_replace($search, $replace, mb_strtolower($text, 'UTF-8'));
        }
    }

    $localCandidates = [];
    foreach ($pets as $pet) {
        $petSpecies = strtolower(trim($pet['species']));
        $mappedSpecies = ($petSpecies === 'cat' || $petSpecies === 'قط') ? 'cat' : (($petSpecies === 'dog' || $petSpecies === 'كلب') ? 'dog' : 'bird');
        $petAgeMonths = ($pet['age'] > 0) ? $pet['age'] * 12 : 0;
        $petGender = normalizeArabic($pet['gender'] ?? '');
        
        $petSpecificCandidates = [];
        foreach ($allProducts as $p) {
            // Species/Age constraints
            if ($p['animal_type'] !== 'both' && $p['animal_type'] !== 'all' && $p['animal_type'] !== 'general' && $p['animal_type'] !== $mappedSpecies) continue;
            if ($p['min_age'] !== null && $petAgeMonths < $p['min_age']) continue;
            if ($p['max_age'] !== null && $p['max_age'] < 240 && $petAgeMonths > $p['max_age']) continue;

            // Gender constraint (Males vs Nursing/Pregnant products)
            if ($petGender === 'ذكر' || strtolower($petGender) === 'male') {
                $pMeta = normalizeArabic(($p['use_case'] ?? '') . ' ' . ($p['tags'] ?? ''));
                if (mb_stripos($pMeta, 'حامل') !== false || mb_stripos($pMeta, 'مرضع') !== false) continue;
            }

            // Allergies & Medical conditions
            $pData = normalizeArabic($p['name'] . ' ' . ($p['description'] ?? '') . ' ' . ($p['active_ingredients'] ?? ''));
            foreach ($pet['allergies'] as $alg) { if (trim($alg) !== '' && mb_stripos($pData, normalizeArabic($alg)) !== false) continue 2; }
            foreach ($pet['conditions'] as $cnd) { if (trim($cnd) !== '' && mb_stripos(normalizeArabic($p['contraindications'] ?? ''), normalizeArabic($cnd)) !== false) continue 2; }

            // Feature score
            $score = (float)($p['rating'] ?? 0);
            if ($p['is_featured'] == 1) $score += 10;
            
            $pCandidate = $p;
            $pCandidate['target_pet'] = $pet['name'];
            $pCandidate['selection_score'] = $score;
            $petSpecificCandidates[] = $pCandidate;
        }

        usort($petSpecificCandidates, function($a, $b) { return $b['selection_score'] <=> $a['selection_score']; });
        foreach(array_slice($petSpecificCandidates, 0, 5) as $selected) {
            $localCandidates[$selected['id']] = $selected;
        }
    }

    // Final pre-selection for AI reasons
    $preSelectedForAi = array_slice($localCandidates, 0, 15);
    $aiInputProducts = array_map(function($p) use ($pets) {
        // Find the specific pet data for this candidate
        $petData = null;
        foreach ($pets as $pet) {
            if ($pet['name'] === $p['target_pet']) {
                $petData = $pet;
                break;
            }
        }
        
        return [
            "id" => $p['id'], 
            "name" => $p['name'], 
            "category" => $p['category_name'], 
            "for_pet" => $p['target_pet'],
            "pet_conditions" => $petData ? implode(', ', $petData['conditions']) : 'None',
            "pet_allergies" => $petData ? implode(', ', $petData['allergies']) : 'None'
        ];
    }, $preSelectedForAi);

    // 7. Request Creative Descriptions from Gemini
    $systemPrompt = "You are a professional veterinary assistant at 'Palvet'.
    I have pre-selected products based on strict medical rules for the user's pets.
    
    Task: Select exactly 5 products from THIS list and write a 1-sentence persuasive reason in Arabic for each.
    
    CRITICAL: 
    - Mention the specific pet's name (from 'for_pet') in the reason.
    - Mention why this product is suitable based on the pet's 'pet_conditions' or 'pet_allergies' (if any). 
    - For example: 'هذا المنتج مثالي لـ كيتي لأنه لطيف على الجهاز التنفسي ويناسبها تماماً لأنها تعاني من الربو'.
    
    Pre-Selected Products (with Medical Context): " . json_encode($aiInputProducts, JSON_UNESCAPED_UNICODE) . "
    
    Output Format: ONLY JSON [{\"product_id\": id, \"reason\": \"Arabic reason\"}]";

    $apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" . $apiKey;
    $payload = [
        "contents" => [["parts" => [["text" => $systemPrompt]]]],
        "generationConfig" => ["temperature" => 0.3, "responseMimeType" => "application/json"]
    ];

    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $response = curl_exec($ch);
    curl_close($ch);

    $responseData = json_decode($response, true);
    $aiText = $responseData['candidates'][0]['content']['parts'][0]['text'] ?? '[]';
    
    // Clean JSON
    $aiText = trim($aiText);
    if (strpos($aiText, '```json') === 0) $aiText = substr($aiText, 7, -3);
    $recommendations = json_decode($aiText, true);

    // [Fallback] If AI fails, use local selection
    if (empty($recommendations)) {
        $recommendations = [];
        $fallbackItems = array_values($preSelectedForAi);
        for ($i=0; $i < min(5, count($fallbackItems)); $i++) {
            $recommendations[] = [
                "product_id" => $fallbackItems[$i]['id'],
                "reason" => "منتج مختار بعناية لـ " . $fallbackItems[$i]['target_pet'] . " بناءً على حالته الصحية."
            ];
        }
    }

    // 8. Merge Data
    $finalResults = [];
    foreach ($recommendations as $rec) {
        if (!isset($rec['product_id'])) continue;
        foreach ($allProducts as $p) {
            if ($p['id'] == $rec['product_id']) {
                $p['recommendation_reason'] = $rec['reason'] ?? "منتج مختار بعناية";
                $finalResults[] = $p;
                break;
            }
        }
    }

    echo json_encode([
        "status" => "success",
        "data" => $finalResults
    ]);

} catch (Throwable $e) {
    error_log("Featured AI Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Internal Error"]);
}
