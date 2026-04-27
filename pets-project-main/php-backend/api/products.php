<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/database.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // --- GET: fetch products with pagination ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Pagination parameters
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 12;
        $offset = ($page - 1) * $limit;

        // Filter parameters
        $category = $_GET['category'] ?? null;
        $clinic_id = $_GET['clinic_id'] ?? null;
        $search = $_GET['search'] ?? null;
        $sort = $_GET['sort'] ?? 'default';
        $min_price = $_GET['min_price'] ?? null;
        $max_price = $_GET['max_price'] ?? null;
        $is_featured = $_GET['is_featured'] ?? null;

        // Build WHERE clause
        $where = ["p.is_available = 1"];
        $params = [];

        if ($category && $category !== 'all') {
            $where[] = "p.category_id = :category";
            $params['category'] = $category;
        }

        if ($clinic_id && $clinic_id !== 'all') {
            $where[] = "p.clinic_id = :clinic_id";
            $params['clinic_id'] = $clinic_id;
        }

        if ($search) {
            $where[] = "(p.name LIKE :search OR p.description LIKE :search OR p.brand LIKE :search)";
            $params['search'] = "%$search%";
        }

        if ($min_price) {
            $where[] = "p.price >= :min_price";
            $params['min_price'] = $min_price;
        }

        if ($max_price) {
            $where[] = "p.price <= :max_price";
            $params['max_price'] = $max_price;
        }

        if ($is_featured) {
            $where[] = "p.is_featured = 1";
        }

        $whereClause = implode(" AND ", $where);

        // Build ORDER BY clause
        $orderBy = "p.created_at DESC";
        switch ($sort) {
            case 'price-low':
                $orderBy = "p.price ASC";
                break;
            case 'price-high':
                $orderBy = "p.price DESC";
                break;
            case 'rating':
                $orderBy = "p.rating DESC";
                break;
            case 'name':
                $orderBy = "p.name ASC";
                break;
        }

        // Get total count
        $countQuery = "SELECT COUNT(*) as total FROM products p WHERE $whereClause";
        $countStmt = $db->prepare($countQuery);
        $countStmt->execute($params);
        $totalProducts = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];
        $totalPages = ceil($totalProducts / $limit);

        // Get products
        $query = "SELECT p.*, 
                  c.name as clinic_name
                  FROM products p
                  LEFT JOIN clinics c ON p.clinic_id = c.id
                  WHERE $whereClause
                  ORDER BY $orderBy
                  LIMIT :limit OFFSET :offset";

        $stmt = $db->prepare($query);
        foreach ($params as $key => $value) {
            $stmt->bindValue(":$key", $value);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'products' => $products,
            'pagination' => [
                'current_page' => $page,
                'total_pages' => $totalPages,
                'total_products' => (int)$totalProducts,
                'per_page' => $limit,
                'has_next' => $page < $totalPages,
                'has_prev' => $page > 1
            ]
        ]);
    }

    // --- POST: create new product ---
    else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['name']) || !isset($input['price']) || !isset($input['category_id'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: Name, price and category are required']);
            exit();
        }

        $query = "INSERT INTO products (
            clinic_id, name, description, category_id, brand, price, discount_price, 
            stock, image, is_featured
        ) VALUES (
            :clinic_id, :name, :description, :category_id, :brand, :price, :discount_price,
            :stock, :image, :is_featured
        )";

        $stmt = $db->prepare($query);
        $stmt->execute([
            'clinic_id' => $input['clinic_id'] ?? null,
            'name' => $input['name'],
            'description' => $input['description'] ?? null,
            'category_id' => $input['category_id'],
            'brand' => $input['brand'] ?? null,
            'price' => $input['price'],
            'discount_price' => $input['discount_price'] ?? null,
            'stock' => $input['stock'] ?? 0,
            'image' => $input['image'] ?? null,
            'is_featured' => $input['is_featured'] ?? 0
        ]);

        $productId = $db->lastInsertId();
        
        $stmt = $db->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->execute([$productId]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    // --- PUT: update product ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['id'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: ID is required']);
            exit();
        }

        $query = "UPDATE products SET 
            name = :name,
            description = :description,
            category_id = :category_id,
            brand = :brand,
            price = :price,
            discount_price = :discount_price,
            stock = :stock,
            image = :image,
            is_featured = :is_featured,
            is_available = :is_available
            WHERE id = :id";

        $stmt = $db->prepare($query);
        $stmt->execute([
            'id' => $input['id'],
            'name' => $input['name'] ?? null,
            'description' => $input['description'] ?? null,
            'category_id' => $input['category_id'] ?? null,
            'brand' => $input['brand'] ?? null,
            'price' => $input['price'] ?? null,
            'discount_price' => $input['discount_price'] ?? null,
            'stock' => $input['stock'] ?? null,
            'image' => $input['image'] ?? null,
            'is_featured' => $input['is_featured'] ?? 0,
            'is_available' => $input['is_available'] ?? 1
        ]);

        $stmt = $db->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    // --- DELETE: remove product ---
    else if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        parse_str(file_get_contents("php://input"), $deleteVars);
        $id = $deleteVars['id'] ?? $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(422);
            echo json_encode(['message' => 'ID is required']);
            exit();
        }

        $stmt = $db->prepare("DELETE FROM products WHERE id = :id");
        
        if ($stmt->execute(['id' => $id])) {
            echo json_encode(['message' => 'Product deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['message' => 'Failed to delete product']);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}

