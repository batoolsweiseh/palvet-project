<?php
/**
 * Medical Records API
 * Complete medical history management for pets
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    $resource = isset($_GET['resource']) ? $_GET['resource'] : 'records';
    
    // Route to appropriate handler
    switch ($resource) {
        case 'records':
            handleMedicalRecords($db, $userId, $user, $method);
            break;
        case 'vaccinations':
            handleVaccinations($db, $userId, $user, $method);
            break;
        case 'medications':
            handleMedications($db, $userId, $user, $method);
            break;
        default:
            Response::badRequest("Invalid resource. Use 'records', 'vaccinations', or 'medications'");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * Handle medical records
 */
function handleMedicalRecords($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getMedicalRecords($db, $userId, $user);
            break;
        case 'POST':
            createMedicalRecord($db, $userId, $user);
            break;
        case 'PUT':
            updateMedicalRecord($db, $userId, $user);
            break;
        case 'DELETE':
            deleteMedicalRecord($db, $userId, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function getMedicalRecords($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    // Verify pet ownership
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    $query = "SELECT mr.*, c.name as clinic_name, v.name as vet_name
              FROM medical_records mr
              LEFT JOIN clinics c ON mr.clinic_id = c.id
              LEFT JOIN veterinarians v ON mr.veterinarian_id = v.id
              WHERE mr.pet_id = :pet_id
              ORDER BY mr.visit_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $records = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['records' => $records, 'count' => count($records)]);
}

function createMedicalRecord($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $errors = Validator::validateRequired((array)$data, ['pet_id', 'visit_date', 'reason_for_visit']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Verify pet ownership
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($data->pet_id)) {
        Response::forbidden("You don't own this pet");
    }
    
    $insertQuery = "INSERT INTO medical_records 
                   (pet_id, clinic_id, veterinarian_id, visit_date, reason_for_visit,
                    diagnosis, treatment, prescription, notes, weight, temperature)
                   VALUES 
                   (:pet_id, :clinic_id, :vet_id, :visit_date, :reason,
                    :diagnosis, :treatment, :prescription, :notes, :weight, :temperature)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'clinic_id' => $data->clinic_id ?? null,
        'vet_id' => $data->veterinarian_id ?? null,
        'visit_date' => $data->visit_date,
        'reason' => $data->reason_for_visit,
        'diagnosis' => $data->diagnosis ?? null,
        'treatment' => $data->treatment ?? null,
        'prescription' => $data->prescription ?? null,
        'notes' => $data->notes ?? null,
        'weight' => $data->weight ?? null,
        'temperature' => $data->temperature ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId()], "Medical record created");
}

function updateMedicalRecord($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Record ID required");
    }
    
    // Get record and verify ownership
    $checkQuery = "SELECT mr.*, p.owner_id 
                   FROM medical_records mr
                   JOIN pets p ON mr.pet_id = p.id
                   WHERE mr.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id]);
    $record = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$record) {
        Response::notFound("Medical record not found");
    }
    
    // Verify ownership
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($record['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    // Build update query
    $updates = [];
    $params = ['id' => $data->id];
    
    $fields = ['diagnosis', 'treatment', 'prescription', 'notes', 'weight', 'temperature'];
    foreach ($fields as $field) {
        if (isset($data->$field)) {
            $updates[] = "$field = :$field";
            $params[$field] = $data->$field;
        }
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE medical_records SET " . implode(', ', $updates) . " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Medical record updated");
}

function deleteMedicalRecord($db, $userId, $user) {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    
    if (!$id) {
        Response::badRequest("Record ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT mr.*, p.owner_id 
                   FROM medical_records mr
                   JOIN pets p ON mr.pet_id = p.id
                   WHERE mr.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $id]);
    $record = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$record) {
        Response::notFound("Medical record not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($record['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    $deleteQuery = "DELETE FROM medical_records WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $id]);
    
    Response::success(null, "Medical record deleted");
}

/**
 * Handle vaccinations
 */
function handleVaccinations($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getVaccinations($db, $userId, $user);
            break;
        case 'POST':
            createVaccination($db, $userId, $user);
            break;
        case 'DELETE':
            deleteVaccination($db, $userId, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function getVaccinations($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    $query = "SELECT v.*, c.name as clinic_name
              FROM vaccinations v
              LEFT JOIN clinics c ON v.clinic_id = c.id
              WHERE v.pet_id = :pet_id
              ORDER BY v.date_administered DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $vaccinations = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['vaccinations' => $vaccinations, 'count' => count($vaccinations)]);
}

function createVaccination($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $errors = Validator::validateRequired((array)$data, ['pet_id', 'vaccine_name', 'date_administered']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($data->pet_id)) {
        Response::forbidden("You don't own this pet");
    }
    
    $insertQuery = "INSERT INTO vaccinations 
                   (pet_id, medical_record_id, vaccine_name, vaccine_type, date_administered,
                    next_due_date, batch_number, administered_by, clinic_id, notes)
                   VALUES 
                   (:pet_id, :record_id, :name, :type, :date,
                    :next_date, :batch, :admin_by, :clinic_id, :notes)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'record_id' => $data->medical_record_id ?? null,
        'name' => $data->vaccine_name,
        'type' => $data->vaccine_type ?? null,
        'date' => $data->date_administered,
        'next_date' => $data->next_due_date ?? null,
        'batch' => $data->batch_number ?? null,
        'admin_by' => $data->administered_by ?? null,
        'clinic_id' => $data->clinic_id ?? null,
        'notes' => $data->notes ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId()], "Vaccination record created");
}

function deleteVaccination($db, $userId, $user) {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    
    if (!$id) {
        Response::badRequest("Vaccination ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT v.*, p.owner_id 
                   FROM vaccinations v
                   JOIN pets p ON v.pet_id = p.id
                   WHERE v.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $id]);
    $vacc = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$vacc) {
        Response::notFound("Vaccination record not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($vacc['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    $deleteQuery = "DELETE FROM vaccinations WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $id]);
    
    Response::success(null, "Vaccination record deleted");
}

/**
 * Handle medications
 */
function handleMedications($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getMedications($db, $userId, $user);
            break;
        case 'POST':
            createMedication($db, $userId, $user);
            break;
        case 'DELETE':
            deleteMedication($db, $userId, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function getMedications($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    $query = "SELECT * FROM medications
              WHERE pet_id = :pet_id
              ORDER BY start_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $medications = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['medications' => $medications, 'count' => count($medications)]);
}

function createMedication($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $errors = Validator::validateRequired((array)$data, ['pet_id', 'medication_name', 'dosage', 'frequency', 'start_date']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($data->pet_id)) {
        Response::forbidden("You don't own this pet");
    }
    
    $insertQuery = "INSERT INTO medications 
                   (pet_id, medical_record_id, medication_name, dosage, frequency,
                    start_date, end_date, prescribed_by, purpose, side_effects, notes)
                   VALUES 
                   (:pet_id, :record_id, :name, :dosage, :frequency,
                    :start_date, :end_date, :prescribed_by, :purpose, :side_effects, :notes)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'record_id' => $data->medical_record_id ?? null,
        'name' => $data->medication_name,
        'dosage' => $data->dosage,
        'frequency' => $data->frequency,
        'start_date' => $data->start_date,
        'end_date' => $data->end_date ?? null,
        'prescribed_by' => $data->prescribed_by ?? null,
        'purpose' => $data->purpose ?? null,
        'side_effects' => $data->side_effects ?? null,
        'notes' => $data->notes ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId()], "Medication record created");
}

function deleteMedication($db, $userId, $user) {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    
    if (!$id) {
        Response::badRequest("Medication ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT m.*, p.owner_id 
                   FROM medications m
                   JOIN pets p ON m.pet_id = p.id
                   WHERE m.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $id]);
    $med = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$med) {
        Response::notFound("Medication record not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($med['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    $deleteQuery = "DELETE FROM medications WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $id]);
    
    Response::success(null, "Medication record deleted");
}
?>
