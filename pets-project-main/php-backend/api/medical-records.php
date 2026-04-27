<?php
/**
 * Medical Records API
 * Complete medical history management for pets (Profile View)
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// FIX: Corrected path to config (was ../config, but api/config exists)
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/auth.php';
require_once __DIR__ . '/utils/response.php';
require_once __DIR__ . '/utils/validators.php';

// Debug Logging - Read input ONCE and reuse it
$debugFile = __DIR__ . '/../../debug_medical_api.log';
$reqDump = date('Y-m-d H:i:s') . " " . $_SERVER['REQUEST_METHOD'] . " " . $_SERVER['REQUEST_URI'] . "\n";

// Capture raw input
$rawInput = file_get_contents("php://input");
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $reqDump .= "Body Length: " . strlen($rawInput) . "\n";
    // Optional: Log body if needed (be careful with size/secrets)
    // $reqDump .= "Body: " . $rawInput . "\n";
}
file_put_contents($debugFile, $reqDump, FILE_APPEND);

// Parse JSON from the captured string
$data = json_decode($rawInput, true);

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    // Auth Check
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    // Main handler
    if ($method === 'GET') {
        getPetMedicalProfile($db, $userId, $user);
    } elseif ($method === 'POST') {
        savePetMedicalProfile($db, $userId, $user, $data); // Pass $data explicitly
    } elseif ($method === 'DELETE') {
        Response::badRequest("Delete operation not supported on this endpoint.");
    } else {
        Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    file_put_contents($debugFile, "Exception: " . $e->getMessage() . "\n", FILE_APPEND);
    Response::serverError("An error occurred", $e);
}

function getPetMedicalProfile($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }

    // 1. Basic Info
    $stmt = $db->prepare("SELECT microchip_id, blood_type, weight, color, distinguishing_marks FROM pets WHERE id = ?");
    $stmt->execute([$petId]);
    $petInfo = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$petInfo) {
        Response::notFound("Pet not found");
    }
    
    $basicInfo = [
        'microchipId' => $petInfo['microchip_id'] ?? '',
        'bloodType' => $petInfo['blood_type'] ?? '',
        'weight' => $petInfo['weight'] ?? '',
        'color' => $petInfo['color'] ?? '',
        'distinguishingMarks' => $petInfo['distinguishing_marks'] ?? ''
    ];
    
    // 2. Medical History
    $medicalHistory = [
        'conditions' => [],
        'allergies' => [],
        'surgeries' => []
    ];
    
    // Conditions (Map DB columns to Frontend keys)
    $stmt = $db->prepare("SELECT id, name, diagnosed_date as diagnosedDate, status FROM medical_conditions WHERE pet_id = ?");
    $stmt->execute([$petId]);
    $medicalHistory['conditions'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Allergies
    $stmt = $db->prepare("SELECT id, name, severity FROM allergies WHERE pet_id = ?");
    $stmt->execute([$petId]);
    $medicalHistory['allergies'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Surgeries
    $stmt = $db->prepare("SELECT id, name, surgery_date as date, notes FROM surgeries WHERE pet_id = ?");
    $stmt->execute([$petId]);
    $medicalHistory['surgeries'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // 3. Vaccinations (Map DB columns to Frontend keys explicitly)
    // FIX: Using vaccine_name, date_administered, administered_by based on legacy schema
    $stmt = $db->prepare("SELECT id, vaccine_name as name, date_administered as date, next_due_date as nextDue, administered_by as vet, notes FROM vaccinations WHERE pet_id = ? ORDER BY date_administered DESC");
    $stmt->execute([$petId]);
    $vaccinations = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $medications = [];
    $clinicVisits = [];
    $labResults = [];

    $response = [
        'basicInfo' => $basicInfo,
        'medicalHistory' => $medicalHistory,
        'vaccinations' => $vaccinations,
        'medications' => $medications,
        'clinicVisits' => $clinicVisits,
        'labResults' => $labResults
    ];
    
    Response::success($response);
}

function savePetMedicalProfile($db, $userId, $user, $data) {
    // $data is passed from top level
    
    $petId = $data['pet_id'] ?? ($_GET['pet_id'] ?? null);
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    try {
        $db->beginTransaction();
        
        // 1. Update Basic Info
        if (isset($data['basicInfo'])) {
            $info = $data['basicInfo'];
            $stmt = $db->prepare("UPDATE pets SET 
                microchip_id = :microchip,
                blood_type = :blood,
                weight = :weight,
                color = :color,
                distinguishing_marks = :marks
                WHERE id = :id");
            
            $stmt->execute([
                'microchip' => $info['microchipId'] ?? null,
                'blood' => $info['bloodType'] ?? null,
                'weight' => $info['weight'] ?? null,
                'color' => $info['color'] ?? null,
                'marks' => $info['distinguishingMarks'] ?? null,
                'id' => $petId
            ]);
        }
        
        // 2. Medical History
        if (isset($data['medicalHistory'])) {
            $hist = $data['medicalHistory'];
            
            // Conditions
            if (isset($hist['conditions'])) {
                $db->prepare("DELETE FROM medical_conditions WHERE pet_id = ?")->execute([$petId]);
                $stmt = $db->prepare("INSERT INTO medical_conditions (pet_id, name, diagnosed_date) VALUES (?, ?, ?)");
                foreach ($hist['conditions'] as $cond) {
                    $stmt->execute([$petId, $cond['name'], $cond['diagnosedDate']]);
                }
            }
            
            // Allergies
            if (isset($hist['allergies'])) {
                $db->prepare("DELETE FROM allergies WHERE pet_id = ?")->execute([$petId]);
                $stmt = $db->prepare("INSERT INTO allergies (pet_id, name, severity) VALUES (?, ?, ?)");
                foreach ($hist['allergies'] as $all) {
                    $stmt->execute([$petId, $all['name'], $all['severity']]);
                }
            }
            
            // Surgeries
            if (isset($hist['surgeries'])) {
                $db->prepare("DELETE FROM surgeries WHERE pet_id = ?")->execute([$petId]);
                $stmt = $db->prepare("INSERT INTO surgeries (pet_id, name, surgery_date, notes) VALUES (?, ?, ?, ?)");
                foreach ($hist['surgeries'] as $surg) {
                    $stmt->execute([$petId, $surg['name'], $surg['date'], $surg['notes'] ?? '']);
                }
            }
        }
        
        // 3. Vaccinations
        // FIX: Using vaccine_name, date_administered, administered_by based on legacy schema
        if (isset($data['vaccinations'])) {
            $db->prepare("DELETE FROM vaccinations WHERE pet_id = ?")->execute([$petId]);
            $stmt = $db->prepare("INSERT INTO vaccinations (pet_id, vaccine_name, date_administered, next_due_date, administered_by, notes) VALUES (?, ?, ?, ?, ?, ?)");
            foreach ($data['vaccinations'] as $vacc) {
                $stmt->execute([
                    $petId, 
                    $vacc['name'], 
                    $vacc['date'], 
                    $vacc['nextDue'] ?? null, 
                    $vacc['vet'] ?? null, 
                    $vacc['notes'] ?? null
                ]);
            }
        }
        
        $db->commit();
        Response::success(null, "Medical profile updated successfully");
        
    } catch (Exception $e) {
        $db->rollBack();
        // Log error
        global $debugFile;
        file_put_contents($debugFile, "DB Error: " . $e->getMessage() . "\n", FILE_APPEND);
        
        Response::serverError("Failed to save medical profile", $e);
    }
}
?>
