<?php
/**
 * get_pet_alerts.php
 * Rule-Based AI Alert System for Pet Health
 * Fetches medical records and matches diagnoses with a health knowledge base
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/database.php';
require_once '../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $pet_id = $_GET['pet_id'] ?? null;

    if (!$pet_id) {
        Response::badRequest("Pet ID is required");
    }

    // 1. Fetch text from 'medical_conditions' (Permanent Profile Conditions)
    // This is now the primary source as requested by the user
    $queryConditions = "SELECT name as condition_text 
                        FROM medical_conditions 
                        WHERE pet_id = :pet_id";
    $stmt2 = $db->prepare($queryConditions);
    $stmt2->execute(['pet_id' => $pet_id]);
    $allRecords = $stmt2->fetchAll(PDO::FETCH_ASSOC);

    if (empty($allRecords)) {
        Response::success([
            'pet_id' => $pet_id,
            'alerts_count' => 0,
            'alerts' => []
        ], "No medical records found in profile.");
    }

    // 2. Fetch the health knowledge base rules/conditions
    $kbQuery = "SELECT condition_key, content as advice, title, alert_type, icon FROM health_knowledge_base";
    $kbStmt = $db->query($kbQuery);
    $rules = $kbStmt->fetchAll(PDO::FETCH_ASSOC);

    $alerts = [];
    $matchedKeys = [];

    // Arabic synonyms mapping (Simple Thesaurus)
    $synonyms = [
        'ربو' => 'asthma',
        'ضيق تنفس' => 'asthma',
        'سكري' => 'diabetes',
        'السكري' => 'diabetes',
        'حساسية' => 'allergy',
        'بدانة' => 'obesity',
        'سمنة' => 'obesity',
        'وزن زائد' => 'obesity',
        'كسر' => 'fracture',
        'حمى' => 'fever',
        'حرارة' => 'fever',
        'تسمم' => 'poisoning',
        'سعار' => 'rabies'
    ];

    // 3. Rule-Based AI Logic: Match text with knowledge base
    $tempAlerts = []; // Temporary storage before deduplication
    
    foreach ($allRecords as $record) {
        $text = $record['condition_text'] ?? '';
        $normalizedText = mb_strtolower(trim($text), 'UTF-8');

        // Check for Arabic synonyms and inject English key if found
        foreach ($synonyms as $arabic => $english) {
            if (mb_strpos($normalizedText, $arabic, 0, 'UTF-8') !== false) {
                $normalizedText .= ' ' . $english;
            }
        }

        foreach ($rules as $rule) {
            $key = mb_strtolower(trim($rule['condition_key']), 'UTF-8');
            
            // Match if:
            // 1. Exact match
            // 2. Partial match (the key is inside the recorded text)
            // 3. The recorded text is inside the key (e.g. "ربو" matching "ربو حاد")
            if (!empty($key) && (mb_strpos($normalizedText, $key, 0, 'UTF-8') !== false || mb_strpos($key, $normalizedText, 0, 'UTF-8') !== false)) {
                // Store all matches temporarily with a composite key
                $compositeKey = $normalizedText . '-' . $key;
                
                if (!isset($tempAlerts[$compositeKey])) {
                    $tempAlerts[$compositeKey] = [];
                }
                
                $tempAlerts[$compositeKey][] = [
                    'condition' => $rule['condition_key'],
                    'title' => $rule['title'] ?? 'تنبيه صحي',
                    'type' => $rule['alert_type'] ?? 'warning',
                    'icon' => $rule['icon'] ?? 'alert-circle',
                    'advice' => $rule['advice'],
                    'match_source' => 'AI Rule Engine'
                ];
            }
        }
    }
    
    // Deduplicate: For each condition match, prefer Arabic-titled alerts
    foreach ($tempAlerts as $compositeKey => $matchedRules) {
        // Find Arabic alert (title contains Arabic characters)
        $arabicAlert = null;
        foreach ($matchedRules as $alert) {
            if (preg_match('/[\x{0600}-\x{06FF}]/u', $alert['title'])) {
                $arabicAlert = $alert;
                break;
            }
        }
        
        // Use Arabic alert if found, otherwise use the first one
        $alerts[] = $arabicAlert ?? $matchedRules[0];
        $matchedKeys[] = $compositeKey;
    }

    // Standardized response
    Response::success([
        'pet_id' => $pet_id,
        'alerts_count' => count($alerts),
        'alerts' => $alerts
    ]);

} catch (Exception $e) {
    Response::serverError("Error processing health alerts: " . $e->getMessage(), $e);
}
?>
