<?php
/**
 * Medical Reports API
 * Manage medical records for pets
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

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    // Ensure table exists (Lazy Init)
    $db->exec("CREATE TABLE IF NOT EXISTS medical_reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clinic_id INT NOT NULL,
        pet_id INT NOT NULL,
        doctor_name VARCHAR(255) NOT NULL,
        visit_date DATE NOT NULL,
        reason VARCHAR(255),
        diagnosis TEXT,
        treatment TEXT,
        medications TEXT,
        follow_up_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
        FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    )");

    $user = $auth->requireAuth();
    
    // Authorization
    $clinicId = null;
    $isPetOwner = false;

    if ($user['user_type'] === 'clinic') {
        $stmt = $db->prepare("SELECT id FROM clinics WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$clinic) Response::forbidden("Clinic not found");
        $clinicId = $clinic['id'];
    } elseif ($user['user_type'] === 'petowner') {
        $isPetOwner = true;
    } else {
        Response::forbidden("Access denied"); 
    }

    $method = $_SERVER['REQUEST_METHOD'];

    switch ($method) {
        case 'GET':
            if (isset($_GET['pet_id'])) {
                $petId = $_GET['pet_id'];

                // If Pet Owner, verify ownership
                if ($isPetOwner) {
                     // Check if pet belongs to user (Assuming 'pets' table has user_id or owner_id)
                     // In pets.php we saw 'owner_id' is used. And `owner_id` is related to `users.id` (simplified schema).
                     // Actually let's check pets table schema in pets.php: `owner_id` comes from `users` table via `getUserOwnerRecord`.
                     // Let's assume user authenticated ID matches owner_id in pets table.
                     $checkStmt = $db->prepare("SELECT id FROM pets WHERE id = ? AND owner_id = ?"); // owner_id in pets table usually matches user_id in simplified schema or linked via another table.
                     // In pets.php: $owner_id = $auth->getUserOwnerRecord()['id']; (which comes from unique ID logic, but let's check if we can rely on user_id)
                     // Wait, in pets.php: "owner_id" in pets table seems to be the ID from "users" table? Or "pet_owners" table?
                     // In pets.php: $request_user_id = $auth->getAuthenticatedUserId(); $owner = $auth->getUserOwnerRecord(); $owner_id = $owner['id'];
                     // This implies pets.owner_id refers to the id in pet_owners table (if it exists) or users table.
                     // Let's check Auth::getUserOwnerRecord.
                     
                     // Safer way: Join with pets table to check ownership.
                     // We need to know what "owner_id" in "pets" table refers to.
                     // In `pets.php`: $owner_id is used.
                     
                     // Let's assume standard check:
                     // We will rely on simple user_id check if possible, but let's just query pets table with user_id if we can.
                     // If we are unsure, let's look at `pets.php` again.
                     // `pets.php`:
                     // $owner = $auth->getUserOwnerRecord();
                     // $owner_id = $owner['id'];
                     // `SELECT * FROM pets WHERE owner_id = :owner_id`
                     
                     // So we need to do the same here to get the correct owner_id.
                     $ownerInfo = $auth->getUserOwnerRecord();
                     if (!$ownerInfo) Response::forbidden("Owner profile not found");
                     $ownerId = $ownerInfo['id'];
                     
                     $checkStmt = $db->prepare("SELECT id FROM pets WHERE id = ? AND owner_id = ?");
                     $checkStmt->execute([$petId, $ownerId]);
                     if (!$checkStmt->fetch()) Response::forbidden("You do not own this pet");
                }

                // Get reports for specific pet
                // Added JOIN with clinics to get clinic name
                $stmt = $db->prepare("SELECT m.*, p.name as pet_name, c.name as clinic_name, c.phone as clinic_phone
                                      FROM medical_reports m 
                                      JOIN pets p ON m.pet_id = p.id
                                      JOIN clinics c ON m.clinic_id = c.id
                                      WHERE m.pet_id = ?
                                      ORDER BY m.visit_date DESC");
                $stmt->execute([$petId]);
            } else {
                if ($isPetOwner) {
                    // Fetch all reports for all pets of this owner
                    // First get all pet IDs
                     $ownerInfo = $auth->getUserOwnerRecord();
                     $ownerId = $ownerInfo['id'];
                     
                     $stmt = $db->prepare("SELECT m.*, p.name as pet_name, c.name as clinic_name
                                          FROM medical_reports m
                                          JOIN pets p ON m.pet_id = p.id
                                          JOIN clinics c ON m.clinic_id = c.id
                                          WHERE p.owner_id = ?
                                          ORDER BY m.visit_date DESC");
                     $stmt->execute([$ownerId]);
                } else {
                    // Clinic: Get all reports for this clinic
                    $stmt = $db->prepare("SELECT m.*, p.name as pet_name, p.species, u.full_name as owner_name 
                                        FROM medical_reports m 
                                        JOIN pets p ON m.pet_id = p.id
                                        JOIN users u ON p.owner_id = u.id
                                        WHERE m.clinic_id = ?
                                        ORDER BY m.visit_date DESC");
                    $stmt->execute([$clinicId]);
                }
            }
            $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Format arrays
            foreach ($reports as &$report) {
                if (isset($report['medications'])) {
                    // Try to decode if JSON, otherwise explode comma
                    $decoded = json_decode($report['medications']);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $report['medications_list'] = $decoded;
                    } else {
                        $report['medications_list'] = $report['medications'] ? array_map('trim', explode(',', $report['medications'])) : [];
                    }
                }
            }
            
            Response::success($reports);
            break;

        case 'POST':
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (empty($data['pet_id']) || empty($data['visit_date']) || empty($data['doctor_name'])) {
                Response::badRequest("Missing required fields");
            }

            $query = "INSERT INTO medical_reports 
                     (clinic_id, pet_id, doctor_name, visit_date, reason, diagnosis, treatment, medications, follow_up_date)
                     VALUES (:clinic_id, :pet_id, :doctor_name, :visit_date, :reason, :diagnosis, :treatment, :medications, :follow_up_date)";
            
            $stmt = $db->prepare($query);
            $stmt->execute([
                'clinic_id' => $clinicId,
                'pet_id' => $data['pet_id'],
                'doctor_name' => $data['doctor_name'],
                'visit_date' => $data['visit_date'],
                'reason' => $data['reason'] ?? '',
                'diagnosis' => $data['diagnosis'] ?? '',
                'treatment' => $data['treatment'] ?? '',
                'medications' => $data['medications'] ?? '', // Expecting string or JSON string from frontend
                'follow_up_date' => !empty($data['follow_up_date']) ? $data['follow_up_date'] : null
            ]);

            Response::created(['id' => $db->lastInsertId(), 'message' => 'Report created']);
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) Response::badRequest("ID required");

            $stmt = $db->prepare("DELETE FROM medical_reports WHERE id = ? AND clinic_id = ?");
            $stmt->execute([$id, $clinicId]);
            
            if ($stmt->rowCount() > 0) {
                Response::success(null, "Report deleted");
            } else {
                Response::notFound("Report not found or access denied");
            }
            break;
    }

} catch (Exception $e) {
    Response::serverError("Error", $e);
}
?>
