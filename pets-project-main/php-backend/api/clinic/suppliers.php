<?php
/**
 * Suppliers Management API
 * CRUD operations for clinic suppliers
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
    
    // Require clinic authentication
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Only clinics can manage suppliers");
    }
    
    // Get clinic ID
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    $clinicId = $clinic['id'];
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $clinicId);
            break;
        case 'POST':
            handlePost($db, $clinicId);
            break;
        case 'PUT':
            handlePut($db, $clinicId);
            break;
        case 'DELETE':
            handleDelete($db, $clinicId);
            break;
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

function handleGet($db, $clinicId) {
    $query = "SELECT * FROM suppliers 
              WHERE clinic_id = :clinic_id 
              ORDER BY is_active DESC, name ASC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['clinic_id' => $clinicId]);
    $suppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success(['suppliers' => $suppliers]);
}

function handlePost($db, $clinicId) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    $errors = Validator::validateRequired((array)$data, ['name']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $insertQuery = "INSERT INTO suppliers 
                   (clinic_id, name, contact_person, email, phone, address, 
                    city, country, tax_id, payment_terms, notes)
                   VALUES 
                   (:clinic_id, :name, :contact_person, :email, :phone, :address,
                    :city, :country, :tax_id, :payment_terms, :notes)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'clinic_id' => $clinicId,
        'name' => $data->name,
        'contact_person' => $data->contact_person ?? null,
        'email' => $data->email ?? null,
        'phone' => $data->phone ?? null,
        'address' => $data->address ?? null,
        'city' => $data->city ?? null,
        'country' => $data->country ?? 'مصر',
        'tax_id' => $data->tax_id ?? null,
        'payment_terms' => $data->payment_terms ?? null,
        'notes' => $data->notes ?? null
    ]);
    
    Response::created([
        'id' => $db->lastInsertId(),
        'message' => 'Supplier added successfully'
    ]);
}

function handlePut($db, $clinicId) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Supplier ID required");
    }
    
    // Verify ownership
    $checkQuery = "SELECT id FROM suppliers WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id, 'clinic_id' => $clinicId]);
    
    if (!$stmt->fetch()) {
        Response::forbidden("Supplier not found or not owned by your clinic");
    }
    
    // Build update query
    $updates = [];
    $params = ['id' => $data->id, 'clinic_id' => $clinicId];
    
    $allowedFields = ['name', 'contact_person', 'email', 'phone', 'address', 
                      'city', 'country', 'tax_id', 'payment_terms', 'notes', 'is_active'];
    
    foreach ($allowedFields as $field) {
        if (isset($data->$field)) {
            $updates[] = "$field = :$field";
            $params[$field] = $data->$field;
        }
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE suppliers SET " . implode(', ', $updates) . 
                   " WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Supplier updated successfully");
}

function handleDelete($db, $clinicId) {
    if (!isset($_GET['id'])) {
        Response::badRequest("Supplier ID required");
    }
    
    $supplierId = (int)$_GET['id'];
    
    // Verify ownership
    $checkQuery = "SELECT id FROM suppliers WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $supplierId, 'clinic_id' => $clinicId]);
    
    if (!$stmt->fetch()) {
        Response::forbidden("Supplier not found or not owned by your clinic");
    }
    
    // Soft delete - mark as inactive instead
    $updateQuery = "UPDATE suppliers SET is_active = FALSE WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['id' => $supplierId, 'clinic_id' => $clinicId]);
    
    Response::success(null, "Supplier deactivated successfully");
}
