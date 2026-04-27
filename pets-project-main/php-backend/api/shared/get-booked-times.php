<?php
/**
 * Get Booked Times API
 * Returns list of booked times for a specific clinic and date
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id, Authorization');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    
    // Validate parameters
    if (!isset($_GET['clinic_id']) || !isset($_GET['date'])) {
        Response::badRequest("Clinic ID and Date are required");
    }
    
    $clinicId = $_GET['clinic_id'];
    $date = $_GET['date'];
    
    // Validate date format
    if (!Validator::validateDate($date)) {
        Response::validationError(['date' => 'Invalid date format (YYYY-MM-DD)']);
    }
    
    // Query to get booked times
    // We exclude 'cancelled' and 'rejected' statuses
    // We include 'pending' to prevent double booking (safer), or only 'confirmed' if requested.
    // User said: "if it's approved the appointment time should be removed". 
    // This implies pending might be visible? 
    // SAFEST APPROACH: Block both Pending and Confirmed. 
    // If we enable double-booking on pending, the specific slot becomes a race condition.
    // I will block Confirmed, Pending, and Completed.
    
    $query = "SELECT booking_time FROM bookings 
              WHERE clinic_id = :clinic_id 
              AND booking_date = :date 
              AND status IN ('pending', 'confirmed', 'completed')";
              
    $stmt = $db->prepare($query);
    $stmt->execute([
        'clinic_id' => $clinicId,
        'date' => $date
    ]);
    
    $times = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    // Format times to HH:MM (remove seconds if present)
    $formattedTimes = array_map(function($time) {
        return substr($time, 0, 5);
    }, $times);
    
    Response::success($formattedTimes);

} catch (Exception $e) {
    Response::serverError("Error fetching booked times", $e);
}
?>
