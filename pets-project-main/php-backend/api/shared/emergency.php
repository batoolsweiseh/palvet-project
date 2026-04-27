<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';
require_once '../utils/auth.php';
require_once '../utils/response.php';

function handleDeletion($db, $reportId, $userId, $userType) {
    // Check report
    $query = "SELECT id, image, user_id FROM emergency_reports WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->execute(['id' => $reportId]);
    $report = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$report) {
        http_response_code(404);
        echo json_encode(['message' => 'Report not found']);
        return;
    }

    // Authorization: Owner or Clinic
    if ($report['user_id'] != $userId && $userType !== 'clinic') {
        http_response_code(403);
        echo json_encode(['message' => 'Not authorized to delete this report']);
        return;
    }

    // Delete image file if exists
    if ($report['image']) {
        $filePath = str_replace('/pets-project/php-backend/', '../../', $report['image']);
        if (file_exists($filePath)) {
            unlink($filePath);
        }
    }

    // Delete record
    $deleteQuery = "DELETE FROM emergency_reports WHERE id = :id";
    $delStmt = $db->prepare($deleteQuery);
    $delStmt->execute(['id' => $reportId]);

    echo json_encode(['success' => true, 'message' => 'Report deleted successfully']);
}

function handleUpdate($db, $reportId, $userId, $userType, $data, $files = []) {
    // Check report
    $query = "SELECT id, image, user_id FROM emergency_reports WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->execute(['id' => $reportId]);
    $report = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$report) {
        http_response_code(404);
        echo json_encode(['message' => 'Report not found']);
        return;
    }

    // Authorization: Owner or Clinic
    if ($report['user_id'] != $userId && $userType !== 'clinic') {
        http_response_code(403);
        echo json_encode(['message' => 'Not authorized to update this report']);
        return;
    }

    // Prepare updates
    $updates = [];
    $params = ['id' => $reportId];
    $allowedFields = ['description', 'status', 'location', 'phone_number', 'emergency_type'];

    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = :$field";
            $params[$field] = $data[$field];
        }
    }

    // Handle Image Update
    if (isset($files['image']) && $files['image']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../../uploads/emergency/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $file = $files['image'];
        $tmpName = $file['tmp_name'];
        $name = basename($file['name']);
        $ext = pathinfo($name, PATHINFO_EXTENSION);
        $filename = uniqid() . '.' . $ext;
        $targetPath = $uploadDir . $filename;

        if (move_uploaded_file($tmpName, $targetPath)) {
            $newImageUrl = '/pets-project/php-backend/uploads/emergency/' . $filename;
            $updates[] = "image = :image";
            $params['image'] = $newImageUrl;

            // Delete old image if exists
            if ($report['image']) {
                $oldFilePath = str_replace('/pets-project/php-backend/', '../../', $report['image']);
                if (file_exists($oldFilePath)) {
                    unlink($oldFilePath);
                }
            }
        }
    }

    if (empty($updates)) {
        echo json_encode(['success' => true, 'message' => 'No changes provided']);
        return;
    }

    $updateQuery = "UPDATE emergency_reports SET " . implode(', ', $updates) . " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);

    echo json_encode(['success' => true, 'message' => 'Report updated successfully']);
}

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();

    // --- GET: fetch emergency reports ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $status = $_GET['status'] ?? null;
        $query = "SELECT r.* FROM emergency_reports r WHERE 1=1";
        $params = [];
        
        if ($status) {
            $query .= " AND r.status = :status";
            $params['status'] = $status;
        }
        
        $query .= " ORDER BY r.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute($params);
        $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($reports);
    }

    // --- POST: handles Creation AND Overrides (PUT/DELETE) ---
    else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Detect Method Override (Checking POST, GET, and JSON body)
        $methodOverride = $_POST['_method'] ?? ($_GET['_method'] ?? null);
        
        if (!$methodOverride) {
            $jsonInput = json_decode(file_get_contents("php://input"), true);
            if (isset($jsonInput['_method'])) {
                $methodOverride = $jsonInput['_method'];
                $_POST = array_merge($_POST, $jsonInput); 
            }
        }
        
        $methodOverride = strtoupper($methodOverride ?? '');

        // 1. Handle Overrides
        if ($methodOverride === 'DELETE') {
            $user = $auth->requireAuth();
            $reportId = $_POST['id'] ?? ($_GET['id'] ?? null);
            handleDeletion($db, $reportId, $user['id'], $user['user_type']);
            exit();
        }

        if ($methodOverride === 'PUT') {
            $user = $auth->requireAuth();
            $reportId = $_POST['id'] ?? null;
            handleUpdate($db, $reportId, $user['id'], $user['user_type'], $_POST, $_FILES);
            exit();
        }

        // 2. Handle Creation
        $user = $auth->requireAuth();
        $reporterName = $_POST['reporter_name'] ?? 'غير محدد';
        $phoneNumber = $_POST['phone_number'] ?? null;
        $location = $_POST['location'] ?? null;
        $emergencyType = $_POST['emergency_type'] ?? null;
        $description = $_POST['description'] ?? null;

        if (!$phoneNumber || !$location || !$emergencyType) {
            http_response_code(400);
            echo json_encode(['message' => 'Incomplete data. Phone, location, and type are required.']);
            exit();
        }

        // Image upload for new report
        $imageUrl = null;
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = '../../uploads/emergency/';
            if (!file_exists($uploadDir)) mkdir($uploadDir, 0777, true);
            
            $filename = uniqid() . '.' . pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            if (move_uploaded_file($_FILES['image']['tmp_name'], $uploadDir . $filename)) {
                $imageUrl = '/pets-project/php-backend/uploads/emergency/' . $filename;
            }
        }

        $query = "INSERT INTO emergency_reports (user_id, reporter_name, phone_number, location, emergency_type, description, image) 
                  VALUES (:user_id, :reporter_name, :phone_number, :location, :emergency_type, :description, :image)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            'user_id' => $user['id'],
            'reporter_name' => $reporterName,
            'phone_number' => $phoneNumber,
            'location' => $location,
            'emergency_type' => $emergencyType,
            'description' => $description,
            'image' => $imageUrl
        ]);
        
        $reportId = $db->lastInsertId();

        // Notify Clinics
        try {
            $clinicStmt = $db->prepare("SELECT id FROM users WHERE user_type = 'clinic'");
            $clinicStmt->execute();
            $clinics = $clinicStmt->fetchAll(PDO::FETCH_ASSOC);

            $notifStmt = $db->prepare("INSERT INTO notifications (user_id, title, message, type, related_id) VALUES (:user_id, :title, :message, :type, :related_id)");
            foreach ($clinics as $clinic) {
                $notifStmt->execute([
                    'user_id' => $clinic['id'],
                    'title' => "🚨 حالة طارئة جديدة!",
                    'message' => "نوع: ($emergencyType) في $location",
                    'type' => 'emergency',
                    'related_id' => $reportId
                ]);
            }
        } catch (Exception $e) {}

        http_response_code(201);
        echo json_encode(['success' => true, 'message' => 'Report submitted', 'report_id' => $reportId]);
    }

    // --- DELETE: direct method ---
    else if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $user = $auth->requireAuth();
        $reportId = $_GET['id'] ?? null;
        handleDeletion($db, $reportId, $user['id'], $user['user_type']);
    }

    // --- PUT: direct method ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $data = json_decode(file_get_contents("php://input"), true);
        $user = $auth->requireAuth();
        handleUpdate($db, $data['id'] ?? null, $user['id'], $user['user_type'], $data);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["message" => "Error processing request", "error" => $e->getMessage()]);
}
?>
