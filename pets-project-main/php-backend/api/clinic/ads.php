<?php
header("Access-Control-Allow-Origin: *");
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS, PUT');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-User-Id');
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
    
    // For GET (Public Store View)
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && !isset($_GET['manage'])) {
        $query = "SELECT sa.*, c.name as clinic_name 
                  FROM store_ads sa 
                  LEFT JOIN clinics c ON sa.clinic_id = c.id
                  WHERE sa.status = 'active'
                  ORDER BY sa.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        Response::success($stmt->fetchAll(PDO::FETCH_ASSOC));
        exit;
    }

    // Auth for management
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden('Clinics only');
    }

    $userId = $user['id'];
    
    // Get Clinic ID
    $stmt = $db->prepare("SELECT id FROM clinics WHERE user_id = ?");
    $stmt->execute([$userId]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::badRequest('Clinic profile not found');
    }
    
    $clinicId = $clinic['id'];

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // List Own Ads
        $stmt = $db->prepare("SELECT * FROM store_ads WHERE clinic_id = ? ORDER BY created_at DESC");
        $stmt->execute([$clinicId]);
        Response::success($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
    
    elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Create Ad
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->image) || !isset($data->title)) {
            Response::badRequest('Image and Title are required');
        }

        $stmt = $db->prepare("INSERT INTO store_ads (clinic_id, title, image_url, link, status) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([
            $clinicId,
            $data->title,
            $data->image,
            $data->link ?? '',
            $data->status ?? 'active'
        ]);
        
        Response::success(['id' => $db->lastInsertId()], 'Ad created successfully');
    }
    
    elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Update Ad Status
        $data = json_decode(file_get_contents("php://input"));
        $id = $_GET['id'] ?? null;
        
        if (!$id) Response::badRequest('ID required');
        
        // Verify Ownership
        $check = $db->prepare("SELECT id FROM store_ads WHERE id = ? AND clinic_id = ?");
        $check->execute([$id, $clinicId]);
        if (!$check->fetch()) Response::forbidden('Ad not found or ownership mismatch');

        $updates = [];
        $params = [];
        
        if (isset($data->status)) {
            $updates[] = "status = ?";
            $params[] = $data->status;
        }
        if (isset($data->title)) {
            $updates[] = "title = ?";
            $params[] = $data->title;
        }
        if (isset($data->link)) {
            $updates[] = "link = ?";
            $params[] = $data->link;
        }

        if (!empty($updates)) {
            $params[] = $id;
            $sql = "UPDATE store_ads SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
        }
        
        Response::success(null, 'Ad updated');
    }

    elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Delete Ad
        $id = $_GET['id'] ?? null;
        if (!$id) Response::badRequest('ID required');

        $stmt = $db->prepare("DELETE FROM store_ads WHERE id = ? AND clinic_id = ?");
        $stmt->execute([$id, $clinicId]);
        
        if ($stmt->rowCount() > 0) {
            Response::success(null, 'Ad deleted');
        } else {
            Response::notFound('Ad not found');
        }
    }

} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
