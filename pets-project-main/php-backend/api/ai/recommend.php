<?php
/**
 * Palvet Product Recommendation API - Clinical Version
 * V3: Prioritizes immediate query with strict safety enforcement.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 1. Load Dependencies
require_once __DIR__ . '/../config/database.php';

// 2. Load Environment Variables (Manual Parser)
$envPath = __DIR__ . '/../../../.env';
$apiKey = '';

if (file_exists($envPath)) {
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value, " \t\n\r\0\x0B\"'");
            if ($name === 'GEMINI_API_KEY' || $name === 'VITE_GEMINI_API_KEY') {
                $apiKey = $value;
            }
        }
    }
}

// 3. Process Input
$inputData = json_decode(file_get_contents("php://input"), true);
$petId = $inputData['pet_id'] ?? null;
$userDescription = $inputData['user_description'] ?? '';

if (!$petId || empty($userDescription)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Missing pet_id or user_description."]);
    exit();
}

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // 4. Fetch Deep Pet Context
    $petStmt = $db->prepare("SELECT name, species, breed, age, gender FROM pets WHERE id = ?");
    $petStmt->execute([$petId]);
    $pet = $petStmt->fetch(PDO::FETCH_ASSOC);

    if (!$pet) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Pet not found."]);
        exit();
    }

    $petAgeStr = ($pet['age'] ?? '0') . " years";
    $petAgeMonths = (float)($pet['age'] ?? 0) * 12;

    // Fetch Chronic Conditions & Allergy Search Phrases
    $condStmt = $db->prepare("SELECT name FROM medical_conditions WHERE pet_id = ?");
    $condStmt->execute([$petId]);
    $conditions = $condStmt->fetchAll(PDO::FETCH_COLUMN);

    $allergyStmt = $db->prepare("SELECT name FROM allergies WHERE pet_id = ?");
    $allergyStmt->execute([$petId]);
    $allergies = $allergyStmt->fetchAll(PDO::FETCH_COLUMN);

    // Add common variants to ensure strict filtering (e.g., Chicken -> دجاج، دجاجة)
    $allergyVariants = [];
    foreach ($allergies as $alg) {
        $alg = strtolower(trim($alg));
        $allergyVariants[] = $alg;
        if ($alg === 'chicken' || $alg === 'دجاج') {
            $allergyVariants = array_merge($allergyVariants, ['chicken', 'دجاج', 'دجاجة', 'لحم دجاج', 'poultry']);
        }
        // Add more common allergens if needed
    }
    $allergyVariants = array_unique(array_filter($allergyVariants));

    // 5. STAGE 1: Species & Safety Whitelist
    $petSpeciesLower = strtolower(trim($pet['species']));
    $speciesMap = [
        'cat' => 'cat', 'قطة' => 'cat', 'قط' => 'cat', 'قطه' => 'cat',
        'dog' => 'dog', 'كلب' => 'dog', 'كلبه' => 'dog',
        'bird' => 'bird', 'طيرة' => 'bird', 'عصفور' => 'bird', 'طيور' => 'bird'
    ];
    $mappedSpecies = $speciesMap[$petSpeciesLower] ?? 'both';

    // Fetch all applicable products
    $query = "SELECT p.*, pc.name as category_name 
              FROM products p
              LEFT JOIN product_categories pc ON p.category_id = pc.id
              WHERE p.is_available = 1 
              AND (p.animal_type = ? OR p.animal_type = 'both' OR p.animal_type = 'all' OR p.animal_type = 'general')";
    
    $productStmt = $db->prepare($query);
    $productStmt->execute([$mappedSpecies]);
    $allAvailable = $productStmt->fetchAll(PDO::FETCH_ASSOC);

    $candidates = [];
    foreach ($allAvailable as $p) {
        // Hard clinical filters (Age)
        if ($p['min_age'] !== null && $petAgeMonths < $p['min_age']) continue;
        if ($p['max_age'] !== null && $petAgeMonths > $p['max_age'] && $p['max_age'] < 240) continue;
        
        // Allergen strict cross-checking (Manual Stage 1)
        $pContent = mb_strtolower($p['name'] . ' ' . $p['active_ingredients'] . ' ' . $p['tags'] . ' ' . $p['description'], 'UTF-8');
        $isSafe = true;
        foreach ($allergyVariants as $algVariant) {
            if (mb_stripos($pContent, $algVariant) !== false) {
                // If the product contains the allergen, skip it immediately
                $isSafe = false;
                break;
            }
        }
        if (!$isSafe) continue;
        
        // Initial match scoring based on USER QUERY (Primary Priority)
        $score = (float)($p['rating'] ?? 0);
        $normQuery = mb_strtolower($userDescription, 'UTF-8');
        
        // Remove common Arabic stopwords to focus on medical keywords
        $stopWords = ['عنده', 'عندي', 'بدي', 'اريد', 'ابغى', 'فيه', 'لها', 'انه', 'ان', 'علي', 'على', 'من', 'في', 'هو', 'هي', 'ال'];
        $keywords = array_filter(preg_split('/\s+/u', $normQuery), function($w) use ($stopWords) {
            return mb_strlen($w) > 2 && !in_array($w, $stopWords);
        });
        
        // Check text fields
        $pName = mb_strtolower($p['name'], 'UTF-8');
        $pUseCase = mb_strtolower($p['use_case'] ?? '', 'UTF-8');
        $pDesc = mb_strtolower($p['description'] ?? '', 'UTF-8');
        
        // Medical Intent Detection: Categorize the query for strict filtering
        // Using roots/stems to match various verb forms (e.g. 'كح' matches 'بتكح', 'كحة', 'سعال')
        $clinicalSymptoms = ['تساقط', 'قيء', 'استفر', 'سهال', 'دم', 'جرح', 'كسر', 'حرارة', 'خمول', 'فطر', 'براغيث', 'ديدان', 'التبا', 'حسس', 'كح', 'سعل', 'برد', 'رشح', 'هرش', 'حك', 'صلع', 'عطس', 'زكم'];
        $medicalConditions = ['ربو', 'نفس', 'كلى', 'كبد', 'سكر', 'عظم', 'مفاصل', 'صرع', 'قلب'];
        $commonStopwords = ['شعر', 'جلد', 'عين', 'اذن']; 
        
        $isClinicalQuery = false;
        $isMedicalQuery = false;
        $isRespiratoryQuery = false;
        $detectedMedicalTerms = []; 
        
        foreach ($clinicalSymptoms as $sym) {
            if (mb_stripos($normQuery, $sym) !== false) {
                $isClinicalQuery = true;
                $isMedicalQuery = true;
                $detectedMedicalTerms[] = $sym;
                // Coughing/Sneezing/Cold are clinical but also respiratory
                if (in_array($sym, ['كح', 'سعل', 'برد', 'رشح', 'عطس'])) {
                    $isRespiratoryQuery = true;
                }
            }
        }
        
        foreach ($medicalConditions as $cond) {
            if (mb_stripos($normQuery, $cond) !== false) {
                $isMedicalQuery = true;
                $detectedMedicalTerms[] = $cond;
                if (in_array($cond, ['ربو', 'نفس'])) {
                    $isRespiratoryQuery = true;
                }
            }
        }

        $nameMatch = false;
        $useCaseMatch = false;
        $matchedTerms = [];
        
        // Final Search Terms: User's words + The medical keywords that were detected
        // This solves the "بتكح" vs "كحة" problem
        $searchTerms = array_unique(array_merge($keywords, $detectedMedicalTerms));
        
        foreach ($searchTerms as $word) {
            // Case 1: Match in Name (Very High)
            if (mb_stripos($pName, $word) !== false) {
                $score += 100;
                $nameMatch = true;
                $matchedTerms[] = $word;
            }
            // Case 2: Match in Use Case (High - Medical relevance)
            if (mb_stripos($pUseCase, $word) !== false) {
                $score += 150; 
                $useCaseMatch = true;
                $matchedTerms[] = $word;
            }
            // Case 3: Match in Description (Low - Noisy)
            if (mb_stripos($pDesc, $word) !== false) {
                $score += 10;
            }
        }
        
        // Exact Phrase Boost (e.g. "Hair Loss")
        if (mb_stripos($pName . ' ' . $pUseCase, $normQuery) !== false) {
            $score += 300;
            $nameMatch = true;
            $matchedTerms[] = $userDescription;
        }

        // Feature boost
        if ($p['is_featured'] == 1) $score += 10;
        
        // Store flags for fallback logic
        $p['match_type'] = ($nameMatch || $useCaseMatch) ? 'strong' : 'weak';
        $p['matched_terms'] = array_unique($matchedTerms); // Save matches for the reason text
        $p['match_score'] = $score;
        $candidates[] = $p;
    }

    // Sort by match score (Query relevancy)
    usort($candidates, function($a, $b) { 
        return $b['match_score'] <=> $a['match_score']; 
    });
    
    // Take the best candidates to the AI stage
    $preSelected = array_slice($candidates, 0, 6);

    if (empty($preSelected)) {
        echo json_encode(["status" => "success", "message" => "عذراً، لم نجد منتجات طبية آمنة تطابق وصفك وتناسب الحالة الصحية لأليفك حالياً.", "data" => []]);
        exit();
    }

    // 6. STAGE 2: Gemini Deep Personalization & Clinical Reasoning
    if (!empty($apiKey)) {
        $aiInput = array_map(function($p) {
            return [
                "id" => $p['id'], 
                "name" => $p['name'], 
                "use_case" => $p['use_case'] ?? '', 
                "ingredients" => $p['active_ingredients'] ?? '',
                "side_effects" => $p['side_effects'] ?? '',
                "contraindications" => $p['contraindications'] ?? ''
            ];
        }, $preSelected);

        $systemPrompt = "You are a Specialist Veterinary Clinical Pharmacist at Palvet. 

        PRIMARY MISSION: Solve the owner's immediate query: \"$userDescription\" using the provided safe products list.
        
        PET DATA: 
        - Name: {$pet['name']}
        - Species: {$pet['species']}
        - Age: {$petAgeStr}
        - Medical History (CRITICAL SAFETY CONTEXT): " . (empty($conditions) ? 'Healthy' : implode(', ', $conditions)) . ".
        - ACTIVE ALLERGIES: " . (empty($allergies) ? 'None' : implode(', ', $allergies)) . ".

        TASK:
        1. Select UP TO 3 products from the JSON list that BEST solve the concern: \"$userDescription\".
        2. IF NO PRODUCTS ARE RELEVANT: Return an empty recommendations list. Do NOT force a selection.
        3. For each selection, you MUST write a specialized justification in Arabic (40-60 words). 
           - Explain exactly how it solves the current issue.
           - Mention {$pet['name']}'s chronic conditions and EXPLICITLY state why this product is safe to use alongside them.
           - For allergies (like " . (empty($allergies) ? 'any' : $allergies[0]) . "), confirm the product is safe and free from those triggers.
        4. Write a 'warnings' section in Arabic: Clear technical advice on usage, dosage adherence, or common side-effects to watch for.
        5. Provide a 'summary' (تحليل إكلينيكي): A professional overview of the recommendation plan.

        STRICT RULES:
        - Prioritize the query \"$userDescription\".
        - If the query is about specific clinical symptoms (e.g. 'hair loss', 'vomiting'), ONLY select products with ingredients known to help that condition. 
        - CRITICAL: Never select Accessories, Toys, or Litter Boxes for clinical symptoms unless the query explicitly asks for them.
        - Mention {$pet['name']}'s chronic conditions (like " . (empty($conditions) ? 'any' : implode(', ', $conditions)) . ") and explain safety.
        - Menton {$pet['name']}'s name throughout.
        - Tone: Expert, authoritative yet caring.

        RESPONSE FORMAT (JSON ONLY):
        {
          \"summary\": \"...\",
          \"recommendations\": [
             {\"product_id\": id, \"reason\": \"يعتبر هذا المنتج مناسباً لـ {$pet['name']} لأنه [شرح طبي مفصل يربط بين الأعراض والمنتج والظروف الصحية لـ {$pet['name']}]\", \"warnings\": \"...\"}
          ]
        }";

        $apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" . $apiKey;
        $payload = [
            "contents" => [["parts" => [["text" => $systemPrompt . "\n\nPRODUCT LIST (JSON Whitelist):\n" . json_encode($aiInput, JSON_UNESCAPED_UNICODE)]]]],
            "generationConfig" => ["temperature" => 0.45, "responseMimeType" => "application/json"]
        ];

        $ch = curl_init($apiUrl);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_TIMEOUT, 15);
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode === 200) {
            $responseData = json_decode($response, true);
            $aiText = $responseData['candidates'][0]['content']['parts'][0]['text'] ?? '{}';
            if (preg_match('/\{.*\}/s', $aiText, $matches)) { $aiText = $matches[0]; }
            $aiData = json_decode($aiText, true);
            
            if (isset($aiData['recommendations'])) {
                $finalResults = [];
                foreach ($aiData['recommendations'] as $res) {
                    foreach ($preSelected as $p) {
                        if ($p['id'] == ($res['product_id'] ?? 0)) {
                            $p['ai_reason'] = $res['reason'];
                            $p['ai_warnings'] = $res['warnings'];
                            $finalResults[] = $p;
                            break;
                        }
                    }
                }
                if (!empty($finalResults)) {
                    echo json_encode(["status" => "success", "data" => $finalResults, "summary" => $aiData['summary']]);
                    exit();
                }
            }
        }
    }

    // 7. Robust Fallback (If AI fails or no API Key)
    // STRICT FILTER: Only allow products with STRONG matches (Name or UseCase).
    // MEDICAL FILTER: If query is medical, apply category restrictions.
    $fallbackCandidates = array_filter($preSelected, function($p) use ($isMedicalQuery, $isClinicalQuery, $isRespiratoryQuery) {
        // Strong Match Requirement
        if (($p['match_type'] ?? 'weak') !== 'strong') return false;

        // Sector-Based Blacklisting for Medical Queries
        if ($isMedicalQuery) {
            $catId = (string)($p['category_id'] ?? '');
            
            // Maintenance Keywords that trigger blacklisting for Clinical Queries
            $maintenanceTerms = ['رمل', 'رمله', 'تراب', 'صندوق', 'مجرفة', 'تواليت', 'litter', 'toilet', 'sand', 'scoop'];
            $pCombined = mb_strtolower($p['name'] . ' ' . ($p['use_case'] ?? '') . ' ' . ($p['tags'] ?? ''), 'UTF-8');
            
            $isMaintenanceProduct = false;
            foreach ($maintenanceTerms as $term) {
                if (mb_stripos($pCombined, $term) !== false) {
                    $isMaintenanceProduct = true;
                    break;
                }
            }

            // Rule 1: For Clinical Symptoms (Vomiting, Hair loss), BAN Maintenance/Accessories completely.
            if ($isClinicalQuery) {
                $medicalCategories = ['1', '3', '5', '7']; // Food, Meds, Care, Shampoo
                if (!in_array($catId, $medicalCategories) || $isMaintenanceProduct) {
                    return false;
                }
            }

            // Rule 2: For General Medical Conditions (Asthma), allow Accessories only if they are NOT clearly maintenance/litter boxes.
            if ($isRespiratoryQuery) {
                if ($isMaintenanceProduct && $catId === '4') {
                    // Even for asthma, we only want "Dust free litter" if it's very specific, 
                    // but usually, a litter BOX isn't the cure. Allow только if it's not a generic toilet.
                    if (mb_stripos($p['name'], 'صندوق') !== false) return false;
                }
            }
        }
        return true;
    });

    if (empty($fallbackCandidates)) {
         echo json_encode([
            "status" => "success", 
            "data" => [], 
            "summary" => "عذراً، لم نتمكن من الحصول على رد من المستشار الذكي حالياً، ولم نجد منتجات طبية تطابق وصفك العلاجي بدقة في المخزون. يرجى استشارة الطبيب."
        ]);
        exit();
    }

    $finalResults = [];
    foreach (array_slice($fallbackCandidates, 0, 3) as $p) {
        // Dynamic Fallback Reason - Personalized as requested
        $pName = $p['name'];
        $useCase = $p['use_case'] ?: 'دعم الصحة والعناية الفائقة';
        
        $reason = "يعتبر {$pName} مناسباً جداً لـ {$pet['name']} لأن أليفك يظهر عليه ({$userDescription})، ويتميز هذا المنتج سريرياً بأنه {$useCase}.";
        
        $p['ai_reason'] = $reason;
        $p['ai_warnings'] = "يرجى قراءة التعليمات والالتزام بالجرعات الموصى بها.";
        $finalResults[] = $p;
    }
    
    echo json_encode(["status" => "success", "data" => $finalResults, "summary" => "بناءً على الكلمات المفتاحية في وصفك، هذه المنتجات مصممة للتعامل مع هذه الحالة."]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Internal Error", "debug" => $e->getMessage()]);
}
?>
