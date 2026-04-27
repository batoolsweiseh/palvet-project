<?php
/**
 * Inventory Items API
 * Manages clinic inventory (separate from public products)
 * CRITICAL: Only returns items for authenticated clinic
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/auth.php';
require_once __DIR__ . '/utils/response.php';
require_once __DIR__ . '/utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db);
            break;
        case 'POST':
            handlePost($db);
            break;
        case 'PUT':
            handlePut($db);
            break;
        case 'DELETE':
            handleDelete($db);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * GET - Get inventory items for authenticated clinic ONLY
 */
function handleGet($db) {
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Only clinics can access inventory");
    }
    
    // Get clinic ID from authenticated user
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    $clinicId = (int)$clinic['id'];
    
    if ($clinicId <= 0) {
        // Invalid clinic ID, return empty inventory safely
        Response::success(['inventory_items' => []]);
    }

    // CRITICAL: Filter by clinic_id - each clinic sees ONLY their inventory
    // JOIN with products to get the image
    $query = "SELECT i.*, p.image 
              FROM inventory_items i 
              LEFT JOIN products p ON i.product_id = p.id 
              WHERE i.clinic_id = :clinic_id 
              ORDER BY i.id DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['clinic_id' => $clinicId]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Transform to match frontend format
    $transformedItems = array_map(function($item) {
        return [
            'id' => $item['id'],
            'name' => $item['name'],
            'category' => $item['category'],
            'quantity' => (int)$item['quantity'],
            'price' => (float)$item['selling_price'], // selling_price from DB
            'cost' => (float)$item['cost_price'] ?? 0,
            'supplier' => $item['supplier'],
            'minStock' => (int)($item['min_threshold'] ?? 10),
            'unit' => $item['unit'] ?? 'وحدة',
            'sku' => $item['sku'] ?? ('INV-' . $item['id']),
            'description' => '', // No notes column in new schema normally, or add if needed
            'lastRestock' => null, // No last_restock_date in new schema
            'expiryDate' => $item['expiry_date']
        ];
    }, $items);
    
    Response::success(['inventory_items' => $transformedItems]);
}

/**
 * POST - Add inventory item (clinic only)
 */
function handlePost($db) {
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Only clinics can add inventory");
    }
    
    // Get clinic ID
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    $errors = Validator::validateRequired((array)$data, ['item_name', 'quantity', 'price']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Insert with clinic_id from authenticated session (NOT from request)
    // Insert with clinic_id from authenticated session (NOT from request)
    // Updated columns to match fix_and_install_clinic.php schema
    
    // Validate product ownership if product_id is provided
    if (isset($data->product_id) && !empty($data->product_id)) {
        $checkProduct = "SELECT id FROM products WHERE id = :pid AND clinic_id = :cid";
        $checkStmt = $db->prepare($checkProduct);
        $checkStmt->execute(['pid' => $data->product_id, 'cid' => $clinic['id']]);
        
        if ($checkStmt->rowCount() === 0) {
            Response::badRequest("Invalid product ID or product belongs to another clinic");
        }
    }

    $insertQuery = "INSERT INTO inventory_items 
                   (clinic_id, product_id, name, category, quantity, unit, 
                    min_threshold, selling_price, supplier, expiry_date, sku)
                   VALUES 
                   (:clinic_id, :product_id, :item_name, :category, :quantity, :unit,
                    :min_quantity, :price, :supplier, :expiry_date, :sku)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'clinic_id' => $clinic['id'],
        'product_id' => $data->product_id ?? null,
        'item_name' => $data->item_name ?? $data->name,
        'category' => $data->category ?? 'عام',
        'quantity' => $data->quantity,
        'unit' => $data->unit ?? 'وحدة',
        'min_quantity' => $data->min_quantity ?? $data->minStock ?? 10,
        'price' => $data->price, // Stored as selling_price
        'supplier' => $data->supplier ?? null,
        'expiry_date' => $data->expiry_date ?? null,
        'sku' => $data->sku ?? 'INV-' . time()
    ]);
    
    $itemId = $db->lastInsertId();
    
    Response::created([
        'id' => $itemId,
        'message' => 'Inventory item added successfully'
    ]);
}

/**
 * PUT - Update inventory item (clinic only, own items)
 */
function handlePut($db) {
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Only clinics can update inventory");
    }
    
    // Get clinic ID
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Item ID required");
    }
    
    // Check ownership
    $checkQuery = "SELECT * FROM inventory_items WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id, 'clinic_id' => $clinic['id']]);
    
    if (!$stmt->fetch()) {
        Response::notFound("Item not found or you don't own it");
    }
    
    // Prepare updates mapping (Frontend Field -> DB Column)
    $updates = [];
    $params = ['id' => $data->id, 'clinic_id' => $clinic['id']];
    
    // Mappings: API Field => DB Column
    $fieldMap = [
        'name' => 'name',
        'item_name' => 'name',
        'category' => 'category',
        'quantity' => 'quantity',
        'unit' => 'unit',
        'min_quantity' => 'min_threshold',
        'minStock' => 'min_threshold',
        'price' => 'selling_price',
        'supplier' => 'supplier',
        'expiry_date' => 'expiry_date',
        'sku' => 'sku'
    ];

    foreach ($data as $key => $value) {
        if (isset($fieldMap[$key])) {
            $column = $fieldMap[$key];
            // Avoid duplicate columns in update set
            $isAlreadySet = false;
            foreach($updates as $u) {
                if(strpos($u, "$column =") === 0) $isAlreadySet = true;
            }
            
            if (!$isAlreadySet && $key !== 'id') {
                $updates[] = "$column = :$key";
                $params[$key] = $value;
            }
        }
    }
    
    if (empty($updates)) {
        Response::success(null, "No changes made");
        return;
    }
    
    $updateQuery = "UPDATE inventory_items SET " . implode(', ', $updates) . 
                   " WHERE id = :id AND clinic_id = :clinic_id";
    
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Inventory item updated successfully");
}

/**
 * DELETE - Delete inventory item (clinic only, own items)
 */
function handleDelete($db) {
    // ... existing delete logic is fine as it only uses ID ...
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Only clinics can delete inventory");
    }
    
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    if (!isset($_GET['id'])) {
        Response::badRequest("Item ID required");
    }
    
    $itemId = (int)$_GET['id'];
    
    $checkQuery = "SELECT id FROM inventory_items WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $itemId, 'clinic_id' => $clinic['id']]);
    
    if (!$stmt->fetch()) {
        Response::notFound("Item not found or you don't own it");
    }
    
    $deleteQuery = "DELETE FROM inventory_items WHERE id = :id AND clinic_id = :clinic_id";
    $stmt = $db->prepare($deleteQuery);
    $stmt->execute(['id' => $itemId, 'clinic_id' => $clinic['id']]);
    
    Response::success(null, "Inventory item deleted successfully");
}
