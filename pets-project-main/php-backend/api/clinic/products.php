<?php
/**
 * Clinic Products Management API
 * CLINIC-ONLY: Full CRUD for product/inventory management
 * CRITICAL: Enforces strict clinic isolation
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if (!defined('DEVELOPMENT_MODE')) {
    define('DEVELOPMENT_MODE', true);
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("This endpoint is for clinics only");
    }
    
    // Get clinic ID from authenticated user
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $user['id']]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic profile not found. Please create your profile first.");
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
        default:
            Response::badRequest("Method $method not allowed");
    }
    
} catch (Throwable $e) {
    error_log("Products API Fatal Error: " . $e->getMessage() . " in " . $e->getFile() . ":" . $e->getLine());
    Response::serverError("An error occurred: " . $e->getMessage(), $e);
}

/**
 * List products for this clinic
 */
function handleGet($db, $clinicId) {
    $query = "SELECT p.*, c.name as category_name 
             FROM products p
             LEFT JOIN product_categories c ON p.category_id = c.id
             WHERE p.clinic_id = :clinic_id
             ORDER BY p.created_at DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['clinic_id' => $clinicId]);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success($products);
}

/**
 * Add new product
 */
/**
 * POST - Add new product with Strict Atomic Insert
 */
function handlePost($db, $clinicId) {
    // Enable utf8mb4 for this connection just to be sure
    $db->exec("set names utf8mb4");

    $input = file_get_contents("php://input");
    $data = json_decode($input);
    if (!$data) Response::badRequest("Invalid JSON input");
    
    // Validate Basic Fields
    $errors = Validator::validateRequired((array)$data, ['name', 'price', 'stock', 'category_id']);
    if (!empty($errors)) Response::validationError($errors);
    
    // Start Transaction
    $db->beginTransaction();
    
    try {
        // 1. INSERT INTO products (Master Table)
        $insertProduct = "INSERT INTO products 
            (clinic_id, name, description, category_id, brand, price, stock, image, tags, animal_type, min_age, max_age, active_ingredients, contraindications, use_case, side_effects, is_available)
            VALUES 
            (:clinic_id, :name, :description, :category_id, :brand, :price, :stock, :image, :tags, :animal_type, :min_age, :max_age, :active_ingredients, :contraindications, :use_case, :side_effects, 1)";
        
        $stmt = $db->prepare($insertProduct);
        
        // Prepare tags as string
        $tags = '';
        if (isset($data->tags)) {
            if (is_array($data->tags)) {
                $tags = implode(", ", $data->tags);
            } else {
                $tags = (string)$data->tags;
            }
        }
        
        // Prepare Brand/Supplier
        $brand = $data->brand ?? $data->supplier ?? '';
        $cost = $data->cost ?? 0;
        $sku = $data->sku ?? ('SKU-' . time());

        // Execute Product Insert
        $success = $stmt->execute([
            'clinic_id' => $clinicId,
            'name' => $data->name,
            'description' => $data->description ?? '',
            'category_id' => $data->category_id,
            'brand' => $brand,
            'price' => $data->price,
            'stock' => $data->stock,
            'image' => $data->image ?? null,
            'tags' => $tags,
            'animal_type' => $data->animal_type ?? 'both',
            'min_age' => $data->min_age ?? 0,
            'max_age' => $data->max_age ?? 240,
            'active_ingredients' => $data->active_ingredients ?? '',
            'contraindications' => $data->contraindications ?? '',
            'use_case' => $data->use_case ?? '',
            'side_effects' => $data->side_effects ?? ''
        ]);
        
        if (!$success) {
            $errorInfo = $stmt->errorInfo();
            throw new Exception("SQL Product Insert Error: " . $errorInfo[2]);
        }
        
        // 2. Get the new Product ID
        $productId = $db->lastInsertId();
        if (!$productId) {
            throw new Exception("Product ID not returned after insert");
        }
        
        // 3. Get Category Name for Inventory Table (Legacy support)
        $categoryName = 'عام';
        $catStmt = $db->prepare("SELECT name FROM product_categories WHERE id = :cat_id");
        $catStmt->execute(['cat_id' => $data->category_id]);
        if ($cat = $catStmt->fetch(PDO::FETCH_ASSOC)) {
            $categoryName = $cat['name'];
        }

        // 4. INSERT INTO inventory_items (Linked Record) - Including SKU and COST_PRICE
        $insertInventory = "INSERT INTO inventory_items 
            (clinic_id, product_id, name, category, quantity, selling_price, cost_price, sku, supplier, min_threshold, description, animal_type, tags)
            VALUES 
            (:clinic_id, :product_id, :name, :category, :quantity, :price, :cost_price, :sku, :supplier, :min_threshold, :description, :animal_type, :tags)";
        
        $invStmt = $db->prepare($insertInventory);
        $invSuccess = $invStmt->execute([
            'clinic_id' => $clinicId,
            'product_id' => $productId,
            'name' => $data->name,
            'category' => $categoryName,
            'quantity' => $data->stock,
            'price' => $data->price,
            'cost_price' => $cost,
            'sku' => $sku,
            'supplier' => $brand,
            'min_threshold' => 10,
            'description' => $data->description ?? '',
            'animal_type' => $data->animal_type ?? 'both',
            'tags' => $tags
        ]);

        if (!$invSuccess) {
            $invError = $invStmt->errorInfo();
            throw new Exception("SQL Inventory Insert Error: " . $invError[2]);
        }
        
        $db->commit();
        Response::created(['id' => $productId, 'message' => 'Product and Inventory Item created successfully']);
        
    } catch (Exception $e) {
        if ($db->inTransaction()) $db->rollBack();
        // Return explicit error for debugging
        http_response_code(500);
        echo json_encode([
            "success" => false, 
            "message" => "Transaction Failed: " . $e->getMessage(),
            "debug_error" => $e->getMessage()
        ]);
        exit();
    }
}

/**
 * Update product
 */
function handlePut($db, $clinicId) {
    // 1. Get ID from query string or body
    $id = $_GET['id'] ?? null;
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    if (!$id && isset($data->id)) {
        $id = $data->id;
    }

    if (!$id) {
        Response::badRequest("Product ID is required");
    }

    if (!$data) {
        Response::badRequest("Invalid JSON data");
    }

    // 2. Prepare Data (Sanitize & Normalize)
    $tags = '';
    if (isset($data->tags)) {
        if (is_array($data->tags)) {
            $tags = implode(", ", $data->tags);
        } else {
            $tags = (string)$data->tags;
        }
    }

    // Map Category ID to Name (for Inventory Items)
    $categoryName = 'عام'; 
    if (isset($data->category_id)) {
        $catStmt = $db->prepare("SELECT name FROM product_categories WHERE id = :cat_id");
        $catStmt->execute(['cat_id' => $data->category_id]);
        if ($cat = $catStmt->fetch(PDO::FETCH_ASSOC)) {
            $categoryName = $cat['name'];
        }
    }

    // Verify ownership and existence BEFORE update
    $checkStmt = $db->prepare("SELECT id FROM products WHERE id = :id AND clinic_id = :cid");
    $checkStmt->execute(['id' => $id, 'cid' => $clinicId]);
    if (!$checkStmt->fetch()) {
        Response::notFound("Product not found or access denied (ID: $id, CID: $clinicId)");
    }

    $db->beginTransaction();
    try {
        // 3. Update PRODUCTS Table (Master)
        // Explicitly list ALL fields to ensure nothing is missed
        $updateProductSql = "UPDATE products SET 
            name = :name,
            description = :description,
            category_id = :category_id,
            brand = :brand,
            price = :price,
            stock = :stock,
            image = :image,
            tags = :tags,
            animal_type = :animal_type,
            min_age = :min_age,
            max_age = :max_age,
            active_ingredients = :active_ingredients,
            contraindications = :contraindications,
            use_case = :use_case,
            side_effects = :side_effects
            WHERE id = :id AND clinic_id = :clinic_id";

        $stmt = $db->prepare($updateProductSql);
        
        $brand = $data->brand ?? $data->supplier ?? '';

        $params = [
            'name' => $data->name,
            'description' => $data->description ?? '',
            'category_id' => $data->category_id,
            'brand' => $brand,
            'price' => $data->price,
            'stock' => $data->stock ?? $data->quantity ?? 0,
            'image' => $data->image ?? null,
            'tags' => $tags,
            'animal_type' => $data->animal_type ?? 'both',
            'min_age' => $data->min_age ?? 0,
            'max_age' => $data->max_age ?? 240,
            'active_ingredients' => $data->active_ingredients ?? '',
            'contraindications' => $data->contraindications ?? '',
            'use_case' => $data->use_case ?? '',
            'side_effects' => $data->side_effects ?? '',
            'id' => $id,
            'clinic_id' => $clinicId
        ];

        $stmt->execute($params);

        // 4. Update INVENTORY_ITEMS Table (Linked)
        // Sync critical fields: name, category, price, stock, supplier, tags, sku
        $updateInventorySql = "UPDATE inventory_items SET 
            name = :name,
            category = :category,
            quantity = :quantity,
            selling_price = :price,
            cost_price = :cost_price,
            sku = :sku,
            supplier = :supplier,
            tags = :tags,
            animal_type = :animal_type
            WHERE product_id = :product_id AND clinic_id = :clinic_id";

        $invStmt = $db->prepare($updateInventorySql);
        $costPrice = isset($data->cost) ? $data->cost : (isset($data->cost_price) ? $data->cost_price : 0);
        $sku = $data->sku ?? '';

        $invParams = [
            'name' => $data->name,
            'category' => $categoryName,
            'quantity' => $data->stock ?? $data->quantity ?? 0,
            'price' => $data->price,
            'cost_price' => $costPrice,
            'sku' => $sku,
            'supplier' => $brand,
            'tags' => $tags,
            'animal_type' => $data->animal_type ?? 'both',
            'product_id' => $id,
            'clinic_id' => $clinicId
        ];
        
        $invStmt->execute($invParams);

        $db->commit();

        // Return rich response for debugging
        Response::success([
            'message' => 'Product updated successfully',
            'id' => $id,
            'updated_fields' => $params,
            'inventory_sync' => true
        ]);

    } catch (Exception $e) {
        if ($db->inTransaction()) $db->rollBack();
        Response::serverError("Update failed: " . $e->getMessage(), $data); // Send back received data for debug
    }
}

/**
 * Delete product
 */
function handleDelete($db, $clinicId) {
    $id = $_GET['id'] ?? null;
    if (!$id) Response::badRequest("Missing ID");
    
    try {
        $db->beginTransaction();
        
        $stmt = $db->prepare("DELETE FROM products WHERE id = :id AND clinic_id = :cid");
        $stmt->execute(['id' => $id, 'cid' => $clinicId]);
        
        if ($stmt->rowCount() === 0) {
            Response::notFound("Product not found or access denied");
        }
        
        // Delete from inventory
        $db->prepare("DELETE FROM inventory_items WHERE product_id = :id AND clinic_id = :clinic_id")->execute(['id' => $id, 'clinic_id' => $clinicId]);
        
        $db->commit();
        Response::success(null, "تم حذف المنتج بنجاح");
        
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        Response::serverError("Failed to delete product", $e);
    }
}
?>
