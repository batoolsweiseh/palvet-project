<?php
/**
 * Clinic Statistics API
 * Dashboard statistics for clinics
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
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    if ($user['user_type'] !== 'clinic') {
        Response::forbidden("This endpoint is for clinics only");
    }
    
    // Get clinic ID
    $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
    $stmt = $db->prepare($clinicQuery);
    $stmt->execute(['user_id' => $userId]);
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$clinic) {
        Response::notFound("Clinic not found");
    }
    
    $clinicId = $clinic['id'];
    
    // Gather statistics
    $stats = [];
    
    // Appointments statistics
    $apptQuery = "SELECT 
                  COUNT(*) as total,
                  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                  SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
                  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                  SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
                  SUM(CASE WHEN booking_date = CURDATE() THEN 1 ELSE 0 END) as today,
                  SUM(CASE WHEN booking_date >= CURDATE() AND status != 'cancelled' THEN 1 ELSE 0 END) as upcoming
                  FROM bookings WHERE clinic_id = :clinic_id";
    $stmt = $db->prepare($apptQuery);
    $stmt->execute(['clinic_id' => $clinicId]);
    $stats['appointments'] = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Products statistics
    $productsQuery = "SELECT 
                      COUNT(*) as total,
                      SUM(stock) as total_stock,
                      AVG(rating) as avg_rating,
                      SUM(CASE WHEN stock < 10 THEN 1 ELSE 0 END) as low_stock_count
                      FROM products WHERE clinic_id = :clinic_id";
    $stmt = $db->prepare($productsQuery);
    $stmt->execute(['clinic_id' => $clinicId]);
    $stats['products'] = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Consultations statistics
    $consQuery = "SELECT 
                  COUNT(*) as total,
                  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                  SUM(CASE WHEN status = 'replied' THEN 1 ELSE 0 END) as replied
                  FROM consultations WHERE clinic_id = :clinic_id OR clinic_id IS NULL";
    $stmt = $db->prepare($consQuery);
    $stmt->execute(['clinic_id' => $clinicId]);
    $stats['consultations'] = $stmt->fetch(PDO::FETCH_ASSOC);

    // Reviews statistics
    $reviewsQuery = "SELECT 
                     COUNT(*) as total,
                     AVG(rating) as avg_rating
                     FROM clinic_reviews WHERE clinic_id = :clinic_id";
    $stmt = $db->prepare($reviewsQuery);
    $stmt->execute(['clinic_id' => $clinicId]);
    $stats['reviews'] = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Recent appointments (upcoming)
    $upcomingQuery = "SELECT b.*, u.full_name as customer_name, p.name as pet_name
                      FROM bookings b
                      LEFT JOIN users u ON b.user_id = u.id
                      LEFT JOIN pets p ON b.pet_id = p.id
                      WHERE b.clinic_id = :clinic_id 
                      AND b.booking_date >= CURDATE()
                      AND b.status != 'cancelled'
                      ORDER BY b.booking_date ASC, b.booking_time ASC
                      LIMIT 5";
    $stmt = $db->prepare($upcomingQuery);
    $stmt->execute(['clinic_id' => $clinicId]);
    $stats['upcoming_appointments'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Low stock products
    $lowStockQuery = "SELECT id, name, stock, price 
                      FROM products 
                      WHERE clinic_id = :clinic_id AND stock < 10
                      ORDER BY stock ASC
                      LIMIT 5";
    $stmt = $db->prepare($lowStockQuery);
    $stmt->execute(['clinic_id' => $clinicId]);
    $stats['low_stock_products'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success($stats);
    
} catch (Exception $e) {
    Response::serverError("An error occurred", $e);
}
?>
