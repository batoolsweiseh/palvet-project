<?php
/**
 * Product Suggestions API
 * Intelligent search for products based on animal type, age stage, and health tags
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        Response::badRequest("Only GET requests are allowed");
    }

    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $query = isset($_GET['q']) ? trim($_GET['q']) : '';

    if (empty($query)) {
        Response::success(['products' => []]);
        exit();
    }

    // Check which columns exist in products table
    $columnsStmt = $db->query("DESCRIBE products");
    $columns = $columnsStmt->fetchAll(PDO::FETCH_COLUMN, 0);
    
    $hasAnimalType = in_array('animal_type', $columns);
    $hasMinAge = in_array('min_age', $columns);
    $hasMaxAge = in_array('max_age', $columns);
    $hasTags = in_array('tags', $columns);

    // Keyword extraction logic (Basic)
    $animalType = null;
    $ageStage = null;
    $matchedTags = [];

    // Detection Maps
    $animalMap = [
        'cats' => ['قط', 'قطة', 'قطتي', 'هر', 'هرة', 'هريرة', 'بسة'],
        'dogs' => ['كلب', 'كلبي', 'جرو', 'جروي']
    ];

    $ageMap = [
        'small' => ['صغير', 'جرو', 'هريرة', 'رضيع', 'سنين'],
        'adult' => ['بالغ', 'كبير', 'شاب'],
        'senior' => ['مسن', 'كبير جداً', 'عجوز']
    ];

    $tagMap = [
        'حكة' => ['حكة', 'يحك', 'حساسية'],
        'تساقط شعر' => ['تساقط', 'شعر', 'فرو', 'صلع'],
        'رائحة فم' => ['رائحة', 'فم', 'أسنان', 'سنان'],
        'خمول' => ['خمول', 'تعب', 'نايم', 'نشاط'],
        'ديدان وقاية' => ['ديدان', 'دودة'],
        'مفاصل وعظام' => ['مفاصل', 'عظام', 'مشي', 'عرج'],
        'هضم وحساسية' => ['هضم', 'معدة', 'بطن', 'إسهال', 'استفراغ'],
        'تنظيف وعناية' => ['تنظيف', 'استحمام', 'شامبو', 'عناية']
    ];

    // Detect Animal Type
    foreach ($animalMap as $type => $keywords) {
        foreach ($keywords as $kw) {
            if (mb_stripos($query, $kw) !== false) {
                $animalType = $type;
                break 2;
            }
        }
    }

    // Detect Age Stage
    foreach ($ageMap as $stage => $keywords) {
        foreach ($keywords as $kw) {
            if (mb_stripos($query, $kw) !== false) {
                $ageStage = $stage;
                break 2;
            }
        }
    }

    // Detect Tags
    foreach ($tagMap as $tag => $keywords) {
        foreach ($keywords as $kw) {
            if (mb_stripos($query, $kw) !== false) {
                $matchedTags[] = $tag;
                break;
            }
        }
    }

    // Build SQL Query
    $sql = "SELECT p.*, pc.name as category_name, cl.name as clinic_name 
            FROM products p
            LEFT JOIN product_categories pc ON p.category_id = pc.id
            LEFT JOIN clinics cl ON p.clinic_id = cl.id
            WHERE p.is_available = 1";
    
    $whereParts = [];
    $params = [];
    $paramIndex = 0;

    // Filter by Animal Type (only if column exists)
    if ($animalType && $hasAnimalType) {
        $whereParts[] = "(p.animal_type = :animal_type OR p.animal_type = 'both' OR p.animal_type IS NULL)";
        $params['animal_type'] = $animalType;
    }

    // Filter by Age (only if columns exist)
    if ($ageStage && $hasMinAge && $hasMaxAge) {
        if ($ageStage === 'small') {
            $whereParts[] = "(p.min_age <= 12 OR p.min_age IS NULL)";
        } elseif ($ageStage === 'adult') {
            $whereParts[] = "((p.min_age >= 12 AND p.max_age <= 84) OR p.min_age IS NULL)";
        } elseif ($ageStage === 'senior') {
            $whereParts[] = "(p.min_age >= 84 OR p.min_age IS NULL)";
        }
    }

    // Build search conditions - need separate parameters for each field
    $searchConditions = [];
    
    // Tag conditions
    if ($hasTags && !empty($matchedTags)) {
        foreach ($matchedTags as $tag) {
            $key = "search_" . $paramIndex++;
            $searchConditions[] = "p.tags LIKE :$key";
            $params[$key] = "%$tag%";
        }
    }

    // Keyword search in name, description, and tags
    $words = explode(' ', $query);
    foreach ($words as $word) {
        $word = trim($word);
        if (mb_strlen($word) < 2) continue;
        
        // For each word, create separate parameters for each field
        $nameKey = "search_" . $paramIndex++;
        $descKey = "search_" . $paramIndex++;
        
        $likeCondition = "(p.name LIKE :$nameKey OR p.description LIKE :$descKey";
        $params[$nameKey] = "%$word%";
        $params[$descKey] = "%$word%";
        
        if ($hasTags) {
            $tagKey = "search_" . $paramIndex++;
            $likeCondition .= " OR p.tags LIKE :$tagKey";
            $params[$tagKey] = "%$word%";
        }
        $likeCondition .= ")";
        $searchConditions[] = $likeCondition;
    }

    if (!empty($searchConditions)) {
        $whereParts[] = "(" . implode(" OR ", $searchConditions) . ")";
    }

    if (!empty($whereParts)) {
        $sql .= " AND " . implode(" AND ", $whereParts);
    }

    $sql .= " ORDER BY p.rating DESC, p.id DESC LIMIT 8";

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    Response::success([
        'products' => $products,
        'detected' => [
            'animal' => $animalType,
            'age' => $ageStage,
            'tags' => $matchedTags,
            'query' => $query
        ]
    ]);

} catch (Throwable $e) {
    // Log the error for debugging
    error_log("Product suggestions error: " . $e->getMessage() . " in " . $e->getFile() . ":" . $e->getLine());
    Response::serverError("حدث خطأ في معالجة طلب الاقتراحات: " . $e->getMessage());
}
