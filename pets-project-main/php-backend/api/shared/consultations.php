<?php
/**
 * Consultations API
 * Manage medical consultations between pet owners and clinics
 */

ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';
require_once __DIR__ . '/../utils/Notification.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    $user = $auth->requireAuth();
    $userId = $user['id'];
    $userType = $user['user_type'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $userId, $userType);
            break;
        case 'POST':
            handlePost($db, $userId, $userType);
            break;
        case 'PUT':
            handlePut($db, $userId, $userType);
            break;
        case 'DELETE':
            handleDelete($db, $userId, $userType);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
} catch (Throwable $e) {
    Response::serverError("An error occurred: " . $e->getMessage(), $e);
}

function handleGet($db, $userId, $userType) {
    if ($userType === 'petowner') {
        $query = "SELECT c.*, cl.name as clinic_name, cl.image as clinic_image, 
                  p.name as pet_name, p.image as pet_image
                  FROM consultations c 
                  LEFT JOIN clinics cl ON c.clinic_id = cl.id 
                  LEFT JOIN pets p ON c.pet_id = p.id
                  WHERE c.user_id = :user_id 
                  ORDER BY c.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute(['user_id' => $userId]);
    } else if ($userType === 'clinic') {
        // Get clinic ID
        $cq = $db->prepare("SELECT id FROM clinics WHERE user_id = :uid");
        $cq->execute(['uid' => $userId]);
        $clinic = $cq->fetch();
        if (!$clinic) Response::notFound("Clinic not found");
        $clinicId = $clinic['id'];

        // Fetch consultations with complete pet information
        $query = "SELECT c.*, u.full_name as user_name,
                  p.id as pet_id, p.name as pet_name, p.image as pet_image,
                  p.species as pet_species, p.breed as pet_breed, p.age as pet_age,
                  p.gender as pet_gender, p.weight as pet_weight, p.health_status as pet_health_status,
                  p.vaccinated as pet_vaccinated, p.color as pet_color
                  FROM consultations c 
                  JOIN users u ON c.user_id = u.id 
                  LEFT JOIN pets p ON c.pet_id = p.id
                  WHERE c.clinic_id = :clinic_id OR c.clinic_id IS NULL
                  ORDER BY c.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute(['clinic_id' => $clinicId]);
    } else {
        Response::forbidden("Access denied");
    }

    $consultations = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Fetch replies and medical records for each consultation
    foreach ($consultations as &$consultation) {
        // Fetch replies
        $rq = $db->prepare("SELECT r.*, cl.name as clinic_name 
                           FROM consultation_replies r 
                           JOIN clinics cl ON r.clinic_id = cl.id 
                           WHERE r.consultation_id = :cid");
        $rq->execute(['cid' => $consultation['id']]);
        $consultation['replies'] = $rq->fetchAll(PDO::FETCH_ASSOC);
        
        // Fetch medical records if pet_id exists (only for clinics)
        if ($userType === 'clinic' && !empty($consultation['pet_id'])) {
            $mrq = $db->prepare("SELECT id, clinic_id, reason_for_visit, visit_date, diagnosis, treatment, created_at
                                FROM medical_records 
                                WHERE pet_id = :pid 
                                ORDER BY visit_date DESC 
                                LIMIT 10");
            $mrq->execute(['pid' => $consultation['pet_id']]);
            $consultation['medical_records'] = $mrq->fetchAll(PDO::FETCH_ASSOC);
        } else {
            $consultation['medical_records'] = [];
        }
    }

    Response::success($consultations);
}

function handlePost($db, $userId, $userType) {
    if ($userType !== 'petowner') {
        Response::forbidden("Only pet owners can send consultations");
    }

    $data = json_decode(file_get_contents("php://input"), true);
    
    // Symptoms are always required
    if (empty($data['symptoms'])) {
        Response::badRequest("Symptoms are required");
    }
    
    $species = !empty($data['species']) ? trim($data['species']) : null;
    $pet_id = !empty($data['pet_id']) ? (int)$data['pet_id'] : null;
    
    if ($pet_id) {
        if (empty($species)) {
            $petQ = $db->prepare("SELECT species FROM pets WHERE id = :pid");
            $petQ->execute(['pid' => $pet_id]);
            $petData = $petQ->fetch(PDO::FETCH_ASSOC);
            if ($petData && !empty($petData['species'])) {
                $species = $petData['species'];
            }
        }
    }
    
    if (empty($species)) {
        Response::badRequest("Species is required");
    }

    $query = "INSERT INTO consultations (
                user_id, pet_id, clinic_id, species, breed, age, sex, weight, 
                symptoms, onset, progression, possible_causes, 
                treatments_tried, behavior_changes, medical_history, image
              ) VALUES (
                :user_id, :pet_id, :clinic_id, :species, :breed, :age, :sex, :weight, 
                :symptoms, :onset, :progression, :possible_causes, 
                :treatments_tried, :behavior_changes, :medical_history, :image
              )";
    
    $stmt = $db->prepare($query);
    $stmt->execute([
        'user_id' => $userId,
        'pet_id' => $pet_id, 
        'clinic_id' => $data['clinic_id'] ?? null,
        'species' => $species,
        'breed' => $data['breed'] ?? null,
        'age' => $data['age'] ?? null,
        'sex' => $data['sex'] ?? null,
        'weight' => $data['weight'] ?? null,
        'symptoms' => $data['symptoms'],
        'onset' => $data['onset'] ?? null,
        'progression' => $data['progression'] ?? null,
        'possible_causes' => $data['possible_causes'] ?? null,
        'treatments_tried' => $data['treatments_tried'] ?? null,
        'behavior_changes' => $data['behavior_changes'] ?? null,
        'medical_history' => $data['medical_history'] ?? null,
        'image' => $data['image'] ?? null
    ]);

    $newId = $db->lastInsertId();

    // Notify Clinic
    if (!empty($data['clinic_id'])) {
        $cq = $db->prepare("SELECT user_id FROM clinics WHERE id = :cid");
        $cq->execute(['cid' => $data['clinic_id']]);
        $clinicUserId = $cq->fetchColumn();
        if ($clinicUserId) {
            Notification::send($clinicUserId, 'consultation_new', 'New Consultation Request', "You have a new consultation request for a " . $species, $newId);
        }
    }

    Response::created(['id' => $newId], "Consultation sent successfully");
}

function handlePut($db, $userId, $userType) {
    if ($userType !== 'clinic') {
        Response::forbidden("Only clinics can reply to consultations");
    }

    $data = json_decode(file_get_contents("php://input"), true);
    
    if (empty($data['consultation_id']) || empty($data['reply_text'])) {
        Response::badRequest("Missing consultation ID or reply text");
    }

    $cq = $db->prepare("SELECT id, name FROM clinics WHERE user_id = :uid");
    $cq->execute(['uid' => $userId]);
    $clinic = $cq->fetch();
    if (!$clinic) Response::notFound("Clinic not found");
    $clinicId = $clinic['id'];

    $rq = $db->prepare("INSERT INTO consultation_replies (consultation_id, clinic_id, reply_text) 
                       VALUES (:cid, :clid, :text)");
    $rq->execute([
        'cid' => $data['consultation_id'],
        'clid' => $clinicId,
        'text' => $data['reply_text']
    ]);

    $uq = $db->prepare("UPDATE consultations SET status = 'replied' WHERE id = :id");
    $uq->execute(['id' => $data['consultation_id']]);

    $uq = $db->prepare("SELECT user_id FROM consultations WHERE id = :id");
    $uq->execute(['id' => $data['consultation_id']]);
    $targetUserId = $uq->fetchColumn();
    
    if ($targetUserId) {
        Notification::send($targetUserId, 'consultation_reply', 'New Reply to your Consultation', "Clinic {$clinic['name']} has replied to your consultation.", $data['consultation_id']);
    }

    Response::success(null, "Reply sent successfully");
}

function handleDelete($db, $userId, $userType) {
    if ($userType !== 'petowner') {
        Response::forbidden("Only pet owners can delete consultations");
    }

    $id = $_GET['id'] ?? null;
    if (!$id) {
        Response::badRequest("Consultation ID required");
    }

    $check = $db->prepare("SELECT id FROM consultations WHERE id = :id AND user_id = :uid");
    $check->execute(['id' => $id, 'uid' => $userId]);
    
    if (!$check->fetch()) {
        Response::forbidden("Consultation not found or unauthorized");
    }

    $db->prepare("DELETE FROM consultations WHERE id = :id")->execute(['id' => $id]);
    Response::success(null, "Consultation deleted successfully");
}
?>
