<?php
/**
 * Clinic Individual Services API
 * Manage specific service records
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
    
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Clinics only");
    }

    // Identify the clinic
    $stmt = $db->prepare("SELECT id FROM clinics WHERE user_id = :uid");
    $stmt->execute(['uid' => $userId]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic profile not found");
    }
    $clinicId = $clinic['id'];

    $method = $_SERVER['REQUEST_METHOD'];
    $data = json_decode(file_get_contents("php://input"));

    switch ($method) {
        case 'PUT':
            handleUpdate($db, $clinicId, $data);
            break;
        case 'POST':
            handleCreate($db, $clinicId, $data);
            break;
        case 'DELETE':
            handleDelete($db, $clinicId, $_GET['id'] ?? null);
            break;
        default:
            Response::badRequest("Method not allowed");
    }

} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

function handleUpdate($db, $clinicId, $data) {
    if (!isset($data->id)) {
        Response::badRequest("Missing service ID");
    }

    // Verify ownership
    $stmt = $db->prepare("SELECT id FROM clinic_services WHERE id = :id AND clinic_id = :cid");
    $stmt->execute(['id' => $data->id, 'cid' => $clinicId]);
    if (!$stmt->fetch()) {
        Response::forbidden("Service not found or access denied");
    }

    $name = $data->name ?? $data->service_name ?? null;
    if (!$name) {
        Response::badRequest("Service name is required");
    }

    $price = isset($data->price) ? floatval($data->price) : 0;
    
    $query = "UPDATE clinic_services SET 
              service_name = :name,
              service_name_en = :name_en,
              description = :desc,
              price = :price,
              image = :img
              WHERE id = :id AND clinic_id = :cid";
    
    $stmt = $db->prepare($query);
    $result = $stmt->execute([
        'name' => $name,
        'name_en' => $name, // For now keeping same
        'desc' => $data->description ?? '',
        'price' => $price,
        'img' => $data->image ?? null,
        'id' => $data->id,
        'cid' => $clinicId
    ]);

    if ($result) {
        Response::success(null, "Service updated successfully");
    } else {
        Response::serverError("Failed to update service");
    }
}

function handleCreate($db, $clinicId, $data) {
    $name = $data->name ?? $data->service_name ?? null;
    if (!$name) {
        Response::badRequest("Service name is required");
    }

    $price = isset($data->price) ? floatval($data->price) : 0;

    $query = "INSERT INTO clinic_services (clinic_id, service_name, service_name_en, description, price, image) 
              VALUES (:cid, :name, :name_en, :desc, :price, :img)";
    
    $stmt = $db->prepare($query);
    $result = $stmt->execute([
        'cid' => $clinicId,
        'name' => $name,
        'name_en' => $name,
        'desc' => $data->description ?? '',
        'price' => $price,
        'img' => $data->image ?? null
    ]);

    if ($result) {
        Response::success(['id' => $db->lastInsertId()], "Service created successfully");
    } else {
        Response::serverError("Failed to create service");
    }
}

function handleDelete($db, $clinicId, $id) {
    if (!$id) {
        Response::badRequest("Missing ID");
    }

    $stmt = $db->prepare("DELETE FROM clinic_services WHERE id = :id AND clinic_id = :cid");
    $result = $stmt->execute(['id' => $id, 'cid' => $clinicId]);

    if ($result) {
        Response::success(null, "Service deleted successfully");
    } else {
        Response::serverError("Failed to delete service");
    }
}
?>
