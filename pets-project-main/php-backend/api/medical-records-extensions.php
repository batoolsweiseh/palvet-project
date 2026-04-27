<?php
/**
 * Medical Records Extension - New Features
 * Prescriptions, Lab Results, Diagnostic Images, Treatment Timeline
 * 
 * Add to existing medical-records.php after the medications functions
 */

/**
 * Handle prescriptions
 */
function handlePrescriptions($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getPrescriptions($db, $userId, $user);
            break;
        case 'POST':
            createPrescription($db, $userId, $user);
            break;
        case 'PUT':
            updatePrescription($db, $userId, $user);
            break;
        case 'DELETE':
            deletePrescription($db, $userId, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function getPrescriptions($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    $query = "SELECT p.*, c.name as clinic_name
              FROM prescriptions p
              LEFT JOIN clinics c ON p.clinic_id = c.id
              WHERE p.pet_id = :pet_id
              ORDER BY p.prescription_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $prescriptions = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Add status indicators
    foreach ($prescriptions as &$prescription) {
        if ($prescription['status'] === 'active' && $prescription['expiry_date']) {
            if (strtotime($prescription['expiry_date']) < time()) {
                $prescription['status'] = 'expired';
            }
        }
    }
    
    Response::success(['prescriptions' => $prescriptions, 'count' => count($prescriptions)]);
}

function createPrescription($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $errors = Validator::validateRequired((array)$data, ['pet_id', 'medication_name', 'dosage', 'frequency']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($data->pet_id)) {
        Response::forbidden("You don't own this pet");
    }
    
    $insertQuery = "INSERT INTO prescriptions 
                   (pet_id, medical_record_id, clinic_id, prescription_date, medication_name,
                    dosage, frequency, duration, quantity, instructions, refills_allowed, expiry_date, notes)
                   VALUES 
                   (:pet_id, :record_id, :clinic_id, :date, :medication,
                    :dosage, :frequency, :duration, :quantity, :instructions, :refills, :expiry, :notes)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'record_id' => $data->medical_record_id ?? null,
        'clinic_id' => $data->clinic_id ?? null,
        'date' => $data->prescription_date ?? date('Y-m-d'),
        'medication' => $data->medication_name,
        'dosage' => $data->dosage,
        'frequency' => $data->frequency,
        'duration' => $data->duration ?? null,
        'quantity' => $data->quantity ?? null,
        'instructions' => $data->instructions ?? null,
        'refills' => $data->refills_allowed ?? 0,
        'expiry' => $data->expiry_date ?? null,
        'notes' => $data->notes ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId()], "Prescription created");
}

function updatePrescription($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Prescription ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT p.*, pet.owner_id 
                   FROM prescriptions p
                   JOIN pets pet ON p.pet_id = pet.id
                   WHERE p.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id]);
    $prescription = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$prescription) {
        Response::notFound("Prescription not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($prescription['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    // Build update query
    $updates = [];
    $params = ['id' => $data->id];
    
    $fields = ['status', 'refills_used', 'notes'];
    foreach ($fields as $field) {
        if (isset($data->$field)) {
            $updates[] = "$field = :$field";
            $params[$field] = $data->$field;
        }
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE prescriptions SET " . implode(', ', $updates) . " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Prescription updated");
}

function deletePrescription($db, $userId, $user) {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    
    if (!$id) {
        Response::badRequest("Prescription ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT p.*, pet.owner_id 
                   FROM prescriptions p
                   JOIN pets pet ON p.pet_id = pet.id
                   WHERE p.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $id]);
    $prescription = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$prescription) {
        Response::notFound("Prescription not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($prescription['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    $deleteQuery = "DELETE FROM prescriptions WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $id]);
    
    Response::success(null, "Prescription deleted");
}

/**
 * Handle lab results
 */
function handleLabResults($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getLabResults($db, $userId, $user);
            break;
        case 'POST':
            createLabResult($db, $userId, $user);
            break;
        case 'PUT':
            updateLabResult($db, $userId, $user);
            break;
        case 'DELETE':
            deleteLabResult($db, $userId, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function getLabResults($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    $query = "SELECT lr.*, c.name as clinic_name
              FROM lab_results lr
              LEFT JOIN clinics c ON lr.clinic_id = c.id
              WHERE lr.pet_id = :pet_id
              ORDER BY lr.test_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['lab_results' => $results, 'count' => count($results)]);
}

function createLabResult($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $errors = Validator::validateRequired((array)$data, ['pet_id', 'test_type', 'test_date']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($data->pet_id)) {
        Response::forbidden("You don't own this pet");
    }
    
    $insertQuery = "INSERT INTO lab_results 
                   (pet_id, medical_record_id, clinic_id, test_date, test_type, test_name,
                    result_value, result_unit, reference_range, status, interpretation, 
                    lab_name, technician_name, notes, result_file_path)
                   VALUES 
                   (:pet_id, :record_id, :clinic_id, :test_date, :test_type, :test_name,
                    :result_value, :result_unit, :ref_range, :status, :interpretation,
                    :lab_name, :technician, :notes, :file_path)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'record_id' => $data->medical_record_id ?? null,
        'clinic_id' => $data->clinic_id ?? null,
        'test_date' => $data->test_date,
        'test_type' => $data->test_type,
        'test_name' => $data->test_name ?? null,
        'result_value' => $data->result_value ?? null,
        'result_unit' => $data->result_unit ?? null,
        'ref_range' => $data->reference_range ?? null,
        'status' => $data->status ?? 'pending',
        'interpretation' => $data->interpretation ?? null,
        'lab_name' => $data->lab_name ?? null,
        'technician' => $data->technician_name ?? null,
        'notes' => $data->notes ?? null,
        'file_path' => $data->result_file_path ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId()], "Lab result created");
}

function updateLabResult($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Lab result ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT lr.*, p.owner_id 
                   FROM lab_results lr
                   JOIN pets p ON lr.pet_id = p.id
                   WHERE lr.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$result) {
        Response::notFound("Lab result not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($result['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    // Build update query
    $updates = [];
    $params = ['id' => $data->id];
    
    $fields = ['result_value', 'result_unit', 'status', 'interpretation', 'notes', 'result_file_path'];
    foreach ($fields as $field) {
        if (isset($data->$field)) {
            $updates[] = "$field = :$field";
            $params[$field] = $data->$field;
        }
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE lab_results SET " .implode(', ', $updates) . " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Lab result updated");
}

function deleteLabResult($db, $userId, $user) {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    
    if (!$id) {
        Response::badRequest("Lab result ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT lr.*, p.owner_id 
                   FROM lab_results lr
                   JOIN pets p ON lr.pet_id = p.id
                   WHERE lr.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $id]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$result) {
        Response::notFound("Lab result not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($result['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    $deleteQuery = "DELETE FROM lab_results WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $id]);
    
    Response::success(null, "Lab result deleted");
}

/**
 * Handle diagnostic images
 */
function handleDiagnosticImages($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getDiagnosticImages($db, $userId, $user);
            break;
        case 'POST':
            createDiagnosticImage($db, $userId, $user);
            break;
        case 'DELETE':
            deleteDiagnosticImage($db, $userId, $user);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
}

function getDiagnosticImages($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    $query = "SELECT di.*, c.name as clinic_name
              FROM diagnostic_images di
              LEFT JOIN clinics c ON di.clinic_id = c.id
              WHERE di.pet_id = :pet_id
              ORDER BY di.image_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['diagnostic_images' => $images, 'count' => count($images)]);
}

function createDiagnosticImage($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    $errors = Validator::validateRequired((array)$data, ['pet_id', 'image_type', 'image_path']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($data->pet_id)) {
        Response::forbidden("You don't own this pet");
    }
    
    $insertQuery = "INSERT INTO diagnostic_images 
                   (pet_id, medical_record_id, clinic_id, image_date, image_type,
                    body_part, image_path, description, findings, diagnosis, notes)
                   VALUES 
                   (:pet_id, :record_id, :clinic_id, :image_date, :image_type,
                    :body_part, :image_path, :description, :findings, :diagnosis, :notes)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'pet_id' => $data->pet_id,
        'record_id' => $data->medical_record_id ?? null,
        'clinic_id' => $data->clinic_id ?? null,
        'image_date' => $data->image_date ?? date('Y-m-d'),
        'image_type' => $data->image_type,
        'body_part' => $data->body_part ?? null,
        'image_path' => $data->image_path,
        'description' => $data->description ?? null,
        'findings' => $data->findings ?? null,
        'diagnosis' => $data->diagnosis ?? null,
        'notes' => $data->notes ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId()], "Diagnostic image created");
}

function deleteDiagnosticImage($db, $userId, $user) {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    
    if (!$id) {
        Response::badRequest("Diagnostic image ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT di.*, p.owner_id 
                   FROM diagnostic_images di
                   JOIN pets p ON di.pet_id = p.id
                   WHERE di.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $id]);
    $image = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$image) {
        Response::notFound("Diagnostic image not found");
    }
    
    $auth = new Auth();
    $owner = $auth->getUserOwnerRecord();
    if ($image['owner_id'] != $owner['id']) {
        Response::forbidden("You don't own this pet");
    }
    
    $deleteQuery = "DELETE FROM diagnostic_images WHERE id = :id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $id]);
    
    Response::success(null, "Diagnostic image deleted");
}

/**
 * Handle treatment timeline
 */
function handleTimeline($db, $userId, $user, $method) {
    switch ($method) {
        case 'GET':
            getTimeline($db, $userId, $user);
            break;
        default:
            Response::badRequest("Only GET method allowed for timeline");
    }
}

function getTimeline($db, $userId, $user) {
    $petId = isset($_GET['pet_id']) ? (int)$_GET['pet_id'] : null;
    
    if (!$petId) {
        Response::badRequest("pet_id is required");
    }
    
    $auth = new Auth();
    if ($user['user_type'] === 'petowner' && !$auth->verifyPetOwnership($petId)) {
        Response::forbidden("You don't own this pet");
    }
    
    // Get comprehensive timeline from multiple sources
    $query = "
    SELECT 'visit' as event_type, mr.id, mr.visit_date as event_date, 
           CONCAT('زيارة بيطرية: ', mr.reason_for_visit) as title,
           mr.diagnosis as description, c.name as clinic_name, v.name as vet_name
    FROM medical_records mr
    LEFT JOIN clinics c ON mr.clinic_id = c.id
    LEFT JOIN veterinarians v ON mr.veterinarian_id = v.id
    WHERE mr.pet_id = :pet_id
    
    UNION ALL
    
    SELECT 'vaccination' as event_type, v.id, v.date_administered as event_date,
           CONCAT('تطعيم: ', v.vaccine_name) as title,
           v.notes as description, c.name as clinic_name, v.administered_by as vet_name
    FROM vaccinations v
    LEFT JOIN clinics c ON v.clinic_id = c.id
    WHERE v.pet_id = :pet_id
    
    UNION ALL
    
    SELECT 'prescription' as event_type, p.id, p.prescription_date as event_date,
           CONCAT('وصفة طبية: ', p.medication_name) as title,
           CONCAT(p.dosage, ' - ', p.frequency) as description, c.name as clinic_name, NULL as vet_name
    FROM prescriptions p
    LEFT JOIN clinics c ON p.clinic_id = c.id
    WHERE p.pet_id = :pet_id
    
    UNION ALL
    
    SELECT 'lab_test' as event_type, lr.id, lr.test_date as event_date,
           CONCAT('فحص: ', lr.test_type) as title,
           lr.interpretation as description, c.name as clinic_name, NULL as vet_name
    FROM lab_results lr
    LEFT JOIN clinics c ON lr.clinic_id = c.id
    WHERE lr.pet_id = :pet_id
    
    UNION ALL
    
    SELECT 'diagnostic_image' as event_type, di.id, di.image_date as event_date,
           CONCAT('صورة تشخيصية: ', di.image_type) as title,
           di.findings as description, c.name as clinic_name, NULL as vet_name
    FROM diagnostic_images di
    LEFT JOIN clinics c ON di.clinic_id = c.id
    WHERE di.pet_id = :pet_id
    
    ORDER BY event_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['pet_id' => $petId]);
    $timeline = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['timeline' => $timeline, 'count' => count($timeline)]);
}
?>
