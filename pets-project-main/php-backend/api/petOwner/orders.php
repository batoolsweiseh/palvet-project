<?php
/**
 * Orders API
 * Shopping cart and order management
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
    $auth = new Auth();
    
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $userId);
            break;
        case 'POST':
            handlePost($db, $userId);
            break;
        case 'PUT':
            handlePut($db, $userId);
            break;
        case 'DELETE':
            handleDelete($db, $userId);
            break;
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}

/**
 * Get orders
 */
function handleGet($db, $userId) {
    // Get all orders or single order
    if (isset($_GET['id'])) {
        getSingleOrder($db, $userId, (int)$_GET['id']);
    } else {
        getAllOrders($db, $userId);
    }
}

function getAllOrders($db, $userId) {
    $query = "SELECT * FROM orders WHERE user_id = :user_id ORDER BY created_at DESC";
    
    // Pagination
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $perPage = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 10;
    $offset = ($page - 1) * $perPage;
    
    $query .= " LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
    $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success([
        'orders' => $orders,
        'pagination' => [
            'page' => $page,
            'per_page' => $perPage,
            'total' => count($orders)
        ]
    ]);
}

function getSingleOrder($db, $userId, $orderId) {
    // Get order
    $orderQuery = "SELECT * FROM orders WHERE id = :id AND user_id = :user_id";
    $stmt = $db->prepare($orderQuery);
    $stmt->execute(['id' => $orderId, 'user_id' => $userId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$order) {
        Response::notFound("Order not found");
    }
    
    // Get order items
    $itemsQuery = "SELECT * FROM order_items WHERE order_id = :order_id";
    $stmt = $db->prepare($itemsQuery);
    $stmt->execute(['order_id' => $orderId]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $order['items'] = $items;
    
    Response::success($order);
}

/**
 * Create order (checkout)
 */
function handlePost($db, $userId) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    $errors = Validator::validateRequired((array)$data, ['items', 'shipping_address']);
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    if (!is_array($data->items) || count($data->items) === 0) {
        Response::validationError(['items' => 'Order must contain at least one item']);
    }
    
    // Calculate totals
    $subtotal = 0;
    $validatedItems = [];
    
    foreach ($data->items as $item) {
        if (!isset($item->product_id) || !isset($item->quantity)) {
            Response::validationError(['items' => 'Each item must have product_id and quantity']);
        }
        
        // Get product details
        $productQuery = "SELECT id, name, price, discount_price, stock, image FROM products WHERE id = :id";
        $stmt = $db->prepare($productQuery);
        $stmt->execute(['id' => $item->product_id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$product) {
            Response::notFound("Product {$item->product_id} not found");
        }
        
        // Check stock
        if ($product['stock'] < $item->quantity) {
            Response::badRequest("Insufficient stock for {$product['name']}");
        }
        
        $unitPrice = $product['discount_price'] ?: $product['price'];
        $totalPrice = $unitPrice * $item->quantity;
        $subtotal += $totalPrice;
        
        $validatedItems[] = [
            'product_id' => $product['id'],
            'product_name' => $product['name'],
            'product_image' => $product['image'],
            'quantity' => $item->quantity,
            'unit_price' => $unitPrice,
            'total_price' => $totalPrice
        ];
    }
    
    // Calculate tax and shipping
    $tax = isset($data->tax) ? $data->tax : 0;
    $shippingFee = isset($data->shipping_fee) ? $data->shipping_fee : 10; // Default shipping
    $totalAmount = $subtotal + $tax + $shippingFee;
    
    // Generate order number
    $orderNumber = 'ORD-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid()), 0, 6));
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Create order
        $orderQuery = "INSERT INTO orders 
                      (user_id, order_number, status, subtotal, tax, shipping_fee, total_amount,
                       payment_method, payment_status, shipping_address, shipping_city, shipping_phone, notes)
                      VALUES 
                      (:user_id, :order_number, 'pending', :subtotal, :tax, :shipping_fee, :total_amount,
                       :payment_method, 'pending', :address, :city, :phone, :notes)";
        
        $stmt = $db->prepare($orderQuery);
        $stmt->execute([
            'user_id' => $userId,
            'order_number' => $orderNumber,
            'subtotal' => $subtotal,
            'tax' => $tax,
            'shipping_fee' => $shippingFee,
            'total_amount' => $totalAmount,
            'payment_method' => $data->payment_method ?? 'cash_on_delivery',
            'address' => $data->shipping_address,
            'city' => $data->shipping_city ?? null,
            'phone' => $data->shipping_phone ?? null,
            'notes' => $data->notes ?? null
        ]);
        
        $orderId = $db->lastInsertId();
        
        // Create order items and update stock
        $itemQuery = "INSERT INTO order_items 
                     (order_id, product_id, product_name, product_image, quantity, unit_price, total_price)
                     VALUES 
                     (:order_id, :product_id, :name, :image, :quantity, :unit_price, :total_price)";
        
        $updateStockQuery = "UPDATE products SET stock = stock - :quantity WHERE id = :product_id";
        
        foreach ($validatedItems as $item) {
            // Insert order item
            $stmt = $db->prepare($itemQuery);
            $stmt->execute([
                'order_id' => $orderId,
                'product_id' => $item['product_id'],
                'name' => $item['product_name'],
                'image' => $item['product_image'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'total_price' => $item['total_price']
            ]);
            
            // Update stock
            $stmt = $db->prepare($updateStockQuery);
            $stmt->execute([
                'quantity' => $item['quantity'],
                'product_id' => $item['product_id']
            ]);
        }
        
        $db->commit();
        
        Response::created([
            'order_id' => $orderId,
            'order_number' => $orderNumber,
            'total_amount' => $totalAmount
        ], "Order placed successfully");
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
}

/**
 * Update order (status, payment)
 */
function handlePut($db, $userId) {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->id)) {
        Response::badRequest("Order ID required");
    }
    
    // Get order and verify ownership
    $checkQuery = "SELECT * FROM orders WHERE id = :id AND user_id = :user_id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $data->id, 'user_id' => $userId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$order) {
        Response::notFound("Order not found");
    }
    
    // Users can only cancel orders
    if (isset($data->status) && $data->status === 'cancelled') {
        if ($order['status'] !== 'pending') {
            Response::badRequest("Only pending orders can be cancelled");
        }
        
        $updateQuery = "UPDATE orders SET status = 'cancelled' WHERE id = :id";
        $stmt = $db->prepare($updateQuery);
        $stmt->execute(['id' => $data->id]);
        
        Response::success(null, "Order cancelled successfully");
    }
    
    Response::forbidden("You can only cancel orders");
}

/**
 * Delete order (not typically allowed, use cancel instead)
 */
function handleDelete($db, $userId) {
    Response::forbidden("Orders cannot be deleted. Use cancel instead.");
}
?>
