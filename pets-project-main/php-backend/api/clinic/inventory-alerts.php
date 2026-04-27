<?php
/**
 * Inventory Alerts API
 * Get low stock and expiry alerts for authenticated clinic
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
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
    
    // Require authentication
    $auth = new Auth();
    $user = $auth->requireAuth();
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("Only clinics can access inventory alerts");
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
    
    // Get all alerts
    $alerts = [
        'low_stock' => [],
        'out_of_stock' => [],
        'expiring_soon' => [],
        'expired' => []
    ];
    
    // Query for items needing attention
    // Updated columns: item_name -> name, min_quantity -> min_threshold
    $query = "SELECT * FROM inventory_items 
              WHERE clinic_id = :clinic_id 
              AND (quantity <= min_threshold OR expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY))
              ORDER BY quantity ASC, expiry_date ASC";
    
    $stmt = $db->prepare($query);
    $stmt->execute(['clinic_id' => $clinicId]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($items as $item) {
        $itemData = [
            'id' => $item['id'],
            'name' => $item['name'] ?? $item['item_name'], // Fallback if needed
            'quantity' => (int)$item['quantity'],
            'min_quantity' => (int)($item['min_threshold'] ?? 10),
            'expiry_date' => $item['expiry_date']
        ];
        
        // Check stock levels
        if ($item['quantity'] == 0) {
            $alerts['out_of_stock'][] = $itemData;
        } else if ($item['quantity'] <= ($item['min_threshold'] ?? 10)) {
            $alerts['low_stock'][] = $itemData;
        }
        
        // Check expiry dates
        if ($item['expiry_date']) {
            $daysUntilExpiry = floor((strtotime($item['expiry_date']) - time()) / (60 * 60 * 24));
            
            if ($daysUntilExpiry < 0) {
                $itemData['days_expired'] = abs($daysUntilExpiry);
                $alerts['expired'][] = $itemData;
            } else if ($daysUntilExpiry <= 30) {
                $itemData['days_until_expiry'] = $daysUntilExpiry;
                $alerts['expiring_soon'][] = $itemData;
            }
        }
    }
    
    // Calculate summary
    $summary = [
        'total_alerts' => count($alerts['low_stock']) + count($alerts['out_of_stock']) + 
                         count($alerts['expiring_soon']) + count($alerts['expired']),
        'critical' => count($alerts['out_of_stock']) + count($alerts['expired']),
        'warnings' => count($alerts['low_stock']) + count($alerts['expiring_soon'])
    ];
    
    Response::success([
        'alerts' => $alerts,
        'summary' => $summary
    ]);
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}
