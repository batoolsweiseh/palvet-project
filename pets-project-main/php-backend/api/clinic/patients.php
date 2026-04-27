<?php
/**
 * Clinic Patients API
 * List all pets that have visited the clinic
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Access denied");
    }

    // Get Clinic ID
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$clinic) {
        Response::notFound("Clinic profile not found");
    }

    $clinicId = $clinic['id'];

    // Fetch Patients (Distinct pets from bookings or medical reports)
    // We include pets that have medical reports at this clinic too
    $query = "SELECT DISTINCT
                p.id, p.name, p.species, p.breed, p.age, p.gender, p.image, 
                p.microchip_id, p.weight, p.distinguishing_marks as notes,
                u.full_name as owner_name, u.phone as owner_phone, u.email as owner_email, 
                u.address as owner_address, u.id as user_id
              FROM pets p
              JOIN users u ON p.owner_id = u.id
              WHERE p.id IN (
                  SELECT pet_id FROM bookings WHERE clinic_id = :clinic_id1
                  UNION
                  SELECT pet_id FROM medical_reports WHERE clinic_id = :clinic_id2
              )
              ORDER BY p.name ASC";

    $stmt = $db->prepare($query);
    $stmt->execute(['clinic_id1' => $clinicId, 'clinic_id2' => $clinicId]);
    $patients = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Format response to match frontend expectations
    $formattedPatients = [];
    foreach ($patients as $pet) {
        // Fetch consultations from both medical_reports and medical_records
        // 1. Reports from medical_reports (entered by clinic)
        $reportStmt = $db->prepare("SELECT id, reason as reason, visit_date, doctor_name, diagnosis, treatment FROM medical_reports WHERE pet_id = :pet_id AND clinic_id = :clinic_id");
        $reportStmt->execute(['pet_id' => $pet['id'], 'clinic_id' => $clinicId]);
        $reports = $reportStmt->fetchAll(PDO::FETCH_ASSOC);

        // 2. Records from medical_records (health records assigned to this clinic)
        $recordStmt = $db->prepare("SELECT id, reason_for_visit as reason, visit_date, 'دكتور العيادة' as doctor_name, diagnosis, treatment FROM medical_records WHERE pet_id = :pet_id AND clinic_id = :clinic_id");
        $recordStmt->execute(['pet_id' => $pet['id'], 'clinic_id' => $clinicId]);
        $records = $recordStmt->fetchAll(PDO::FETCH_ASSOC);

        // Combine and sort
        $allConsultations = array_merge($reports, $records);
        usort($allConsultations, function($a, $b) {
            return strcmp($b['visit_date'], $a['visit_date']);
        });

        $consultations = array_map(function($r) {
            return [
                'id' => $r['id'],
                'reason' => $r['reason'] ?: 'زيارة عامة',
                'date' => $r['visit_date'],
                'doctor' => $r['doctor_name'] ?: 'طبيب العيادة',
                'diagnosis' => $r['diagnosis'] ?: 'غير محدد',
                'treatment' => $r['treatment'] ?: 'غير محدد'
            ];
        }, $allConsultations);

        $medicalFiles = array_map(function($r) {
            return [
                'id' => $r['id'],
                'type' => $r['reason'] ?: 'تقرير طبي',
                'date' => $r['visit_date'],
                'doctor' => $r['doctor_name'] ?: 'طبيب العيادة',
                'notes' => $r['treatment'] ?: ''
            ];
        }, $allConsultations);

        // Fetch vaccinations for this pet
        $vaccineStmt = $db->prepare("SELECT * FROM vaccinations WHERE pet_id = :pet_id ORDER BY date DESC");
        $vaccineStmt->execute(['pet_id' => $pet['id']]);
        $vaccines = $vaccineStmt->fetchAll(PDO::FETCH_ASSOC);

        $formattedVaccines = array_map(function($v) {
            $today = new DateTime();
            $dueDate = !empty($v['next_due']) ? new DateTime($v['next_due']) : null;
            $status = ($dueDate && $dueDate < (clone $today)->modify('+30 days')) ? 'due-soon' : 'healthy';
            
            return [
                'id' => $v['id'],
                'name' => $v['name'],
                'date' => $v['date'],
                'nextDue' => $v['next_due'] ?: 'غير محدد',
                'status' => $status
            ];
        }, $vaccines);

        // Fetch allergies for this pet
        $allergyStmt = $db->prepare("SELECT name FROM allergies WHERE pet_id = :pet_id");
        $allergyStmt->execute(['pet_id' => $pet['id']]);
        $allergies = $allergyStmt->fetchAll(PDO::FETCH_COLUMN);

        $formattedPatients[] = [
            'id' => $pet['id'],
            'medicalId' => 'MR-' . str_pad($pet['id'], 5, '0', STR_PAD_LEFT),
            'name' => $pet['name'],
            'species' => $pet['species'],
            'breed' => $pet['breed'] ?: 'غير محدد',
            'age' => $pet['age'] ?: 0,
            'gender' => $pet['gender'],
            'weight' => $pet['weight'] ?: 'غير محدد',
            'microchip' => $pet['microchip_id'] ?: 'غير متوفر',
            'image' => $pet['image'] ?: 'https://via.placeholder.com/150',
            'notes' => $pet['notes'],
            'owner' => [
                'name' => $pet['owner_name'],
                'phone' => $pet['owner_phone'],
                'email' => $pet['owner_email'],
                'address' => $pet['owner_address'] ?: 'غير محدد'
            ],
            'allergies' => $allergies,
            'medicalFiles' => $medicalFiles,
            'vaccinations' => $formattedVaccines,
            'consultations' => $consultations,
            'images' => $pet['image'] ? [$pet['image']] : []
        ];
    }

    Response::success($formattedPatients);

} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}
?>
