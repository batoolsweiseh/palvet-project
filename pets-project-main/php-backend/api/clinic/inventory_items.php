<?php
/**
 * Inventory Items API (Clinic Specific)
 * Manages clinic inventory (separate from public products)
 * CRITICAL: Only returns items for authenticated clinic
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');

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
    
    // Get pagination parameters
    $page = max(1, (int)($_GET['page'] ?? 1));
    $per_page = min(200, max(1, (int)($_GET['per_page'] ?? 50)));
    $offset = ($page - 1) * $per_page;

    // SAFEGUARD: Automatically delete inventory items that reference non-existent products
    // This prevents the UI from breaking or showing 'ghost' items when a product is deleted manually
    $cleanupSql = "DELETE i FROM inventory_items i 
                   LEFT JOIN products p ON i.product_id = p.id 
                   WHERE i.clinic_id = :clinic_id 
                   AND i.product_id IS NOT NULL 
                   AND i.product_id != 0 
                   AND p.id IS NULL";
    $cleanupStmt = $db->prepare($cleanupSql);
    $cleanupStmt->execute(['clinic_id' => $clinicId]);

    // Get total count for pagination
    $countQuery = "SELECT COUNT(*) as total FROM inventory_items WHERE clinic_id = :clinic_id";
    $countStmt = $db->prepare($countQuery);
    $countStmt->execute(['clinic_id' => $clinicId]);
    $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'] ?? 0;

    // CRITICAL: Filter by clinic_id - each clinic sees ONLY their inventory
    // JOIN with products to get the image, extended details, and category name
    // Use p.tags as the source of truth for tags if available
    $query = "SELECT i.*, p.image, p.category_id as product_category_id, p.tags as product_tags, 
                     p.active_ingredients, p.contraindications, p.use_case, p.side_effects,
                     pc.name as cat_real_name
              FROM inventory_items i 
              LEFT JOIN products p ON i.product_id = p.id 
              LEFT JOIN product_categories pc ON p.category_id = pc.id
              WHERE i.clinic_id = :clinic_id 
              ORDER BY i.id DESC
              LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    $stmt->bindValue(':clinic_id', $clinicId, PDO::PARAM_INT);
    $stmt->bindValue(':limit', $per_page, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Transform to match frontend format
    $transformedItems = array_map(function($item) {
        // Fallback logic for category name
        $category = $item['cat_real_name'] ?? $item['category'];
        if (empty($category) || strpos($category, '?') !== false) {
            $category = 'منتجات عامة';
        }

        return [
            'id' => $item['id'],
            'product_id' => $item['product_id'],
            'name' => $item['name'], 
            'category' => $category,
            'category_id' => $item['product_category_id'] ?? 1, 
            'quantity' => (int)$item['quantity'],
            'price' => (float)$item['selling_price'], // Updated
            'cost' => (float)$item['cost_price'], // Updated
            'supplier' => $item['supplier'],
            'minStock' => (int)($item['min_threshold'] ?? 10), // Updated
            'unit' => $item['unit'] ?? 'وحدة',
            'sku' => $item['sku'] ?? ('INV-' . $item['id']),
            'description' => $item['description'] ?? '',
            'lastRestock' => $item['created_at'], // Fallback if last_restock_date missing
            'expiryDate' => $item['expiry_date'],
            'image' => $item['image'] ?? 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=150&h=150&fit=crop',
            'animal_type' => $item['animal_type'],
            // Use product_tags (from products table) if available, otherwise fallback to item tags
            'tags' => ($item['product_tags'] ?? $item['tags']) ? explode(', ', ($item['product_tags'] ?? $item['tags'])) : [], 
            'active_ingredients' => $item['active_ingredients'] ?? '',
            'contraindications' => $item['contraindications'] ?? '',
            'use_case' => $item['use_case'] ?? '',
            'side_effects' => $item['side_effects'] ?? ''
        ];
    }, $items);
    
    Response::success([
        'inventory_items' => $transformedItems,
        'pagination' => [
            'current_page' => $page,
            'per_page' => $per_page,
            'total_items' => (int)$total,
            'total_pages' => ceil($total / $per_page)
        ]
    ]);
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
    
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Validate required fields (Frontend might send 'item_name' or 'name')
    $required = ['name', 'quantity', 'selling_price'];
    if (!isset($data['name']) && isset($data['item_name'])) $data['name'] = $data['item_name'];
    if (!isset($data['selling_price']) && isset($data['price'])) $data['selling_price'] = $data['price'];
    
    $errors = Validator::validateRequired($data, $required);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    $insertQuery = "INSERT INTO inventory_items 
                   (clinic_id, product_id, name, category, quantity, unit, 
                    min_threshold, selling_price, cost_price, supplier, expiry_date, sku, description, animal_type, tags)
                   VALUES 
                   (:clinic_id, :product_id, :name, :category, :quantity, :unit,
                    :min_threshold, :selling_price, :cost_price, :supplier, :expiry_date, :sku, :description, :animal_type, :tags)";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'clinic_id' => $clinic['id'],
        'product_id' => $data['product_id'] ?? null,
        'name' => $data['name'],
        'category' => $data['category'] ?? 'عام',
        'quantity' => $data['quantity'],
        'unit' => $data['unit'] ?? 'وحدة',
        'min_threshold' => $data['min_threshold'] ?? $data['minStock'] ?? 10,
        'selling_price' => $data['selling_price'],
        'cost_price' => $data['cost_price'] ?? $data['cost'] ?? 0,
        'supplier' => $data['supplier'] ?? null,
        'expiry_date' => $data['expiry_date'] ?? null,
        'sku' => $data['sku'] ?? ('INV-' . time()),
        'description' => $data['description'] ?? null,
        'animal_type' => $data['animal_type'] ?? 'both',
        'tags' => $data['tags'] ?? null
    ]);
    
    Response::created(['id' => $db->lastInsertId(), 'message' => 'Added successfully']);
}

/**
 * PUT - Update inventory item
 */
function handlePut($db) {
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden();
    }
    
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $data = json_decode(file_get_contents("php://input"), true);
    if (!isset($data['id'])) Response::badRequest("ID required");
    
    // Verify ownership
    $check = $db->prepare("SELECT id FROM inventory_items WHERE id = :id AND clinic_id = :cid");
    $check->execute(['id' => $data['id'], 'cid' => $clinic['id']]);
    if (!$check->fetch()) Response::notFound("Not owned");
    
    $fieldMap = [
        'name' => 'name',
        'item_name' => 'name',
        'category' => 'category',
        'quantity' => 'quantity',
        'unit' => 'unit',
        'min_threshold' => 'min_threshold',
        'minStock' => 'min_threshold',
        'selling_price' => 'selling_price',
        'price' => 'selling_price',
        'cost_price' => 'cost_price',
        'cost' => 'cost_price',
        'supplier' => 'supplier',
        'expiry_date' => 'expiry_date',
        'sku' => 'sku',
        'description' => 'description',
        'animal_type' => 'animal_type',
        'tags' => 'tags'
    ];
    
    $updates = [];
    $params = ['id' => $data['id'], 'cid' => $clinic['id']];
    
    foreach ($data as $key => $val) {
        if (isset($fieldMap[$key])) {
            $col = $fieldMap[$key];
            if (!in_array("$col = :$col", $updates)) {
                $updates[] = "$col = :$col";
                $params[$col] = $val;
            }
        }
    }
    
    if (empty($updates)) Response::badRequest();
    
    $sql = "UPDATE inventory_items SET " . implode(", ", $updates) . " WHERE id = :id AND clinic_id = :cid";
    $db->prepare($sql)->execute($params);
    Response::success();
}

/**
 * DELETE
 */
function handleDelete($db) {
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $id = (int)($_GET['id'] ?? 0);
    $del = $db->prepare("DELETE FROM inventory_items WHERE id = :id AND clinic_id = :cid");
    $del->execute(['id' => $id, 'cid' => $clinic['id']]);
    
    if ($del->rowCount() > 0) Response::success();
    else Response::notFound();
}
