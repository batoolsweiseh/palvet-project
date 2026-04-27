<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';
require_once '../utils/auth.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    
    // Security Check: Verify User
    $auth = new Auth();
    $user = $auth->requireAuth();
    $user_id = $user['id'];

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['clinic_id']) || !isset($input['pet_type']) || !isset($input['services'])) {
            http_response_code(400);
            echo json_encode(['message' => 'Missing required fields']);
            exit();
        }

        $db->beginTransaction();

        try {
            // Insert booking
            $query = "INSERT INTO bookings (clinic_id, user_id, pet_type, services, total_price, booking_date, booking_time, animal_case, is_urgent) 
                      VALUES (:clinic_id, :user_id, :pet_type, :services, :total_price, :booking_date, :booking_time, :animal_case, :is_urgent)";
            
            $stmt = $db->prepare($query);
            $stmt->execute([
                'clinic_id' => $input['clinic_id'],
                'user_id' => $user_id,
                'pet_type' => $input['pet_type'],
                'services' => is_array($input['services']) ? implode(', ', $input['services']) : $input['services'],
                'total_price' => $input['total_price'],
                'booking_date' => $input['booking_date'],
                'booking_time' => $input['booking_time'],
                'animal_case' => $input['animal_case'],
                'is_urgent' => $input['is_urgent'] ? 1 : 0
            ]);
            
            $bookingId = $db->lastInsertId();

            // Send notification to clinic
            try {
                // Get clinic's user_id
                $clinicQuery = "SELECT user_id, name FROM clinics WHERE id = :clinic_id";
                $clinicStmt = $db->prepare($clinicQuery);
                $clinicStmt->execute(['clinic_id' => $input['clinic_id']]);
                $clinic = $clinicStmt->fetch(PDO::FETCH_ASSOC);

                if ($clinic && $clinic['user_id']) {
                    $notifQuery = "INSERT INTO notifications (user_id, title, message, type, related_id) VALUES (:user_id, :title, :message, :type, :related_id)";
                    $notifStmt = $db->prepare($notifQuery);

                    $services = is_array($input['services']) ? implode(', ', $input['services']) : $input['services'];
                    $notifTitle = "🗓️ حجز موعد جديد!";
                    $notifMessage = "حجز جديد لـ {$input['pet_type']} في {$input['booking_date']} الساعة {$input['booking_time']}. الخدمات: {$services}";

                    $notifStmt->execute([
                        'user_id' => $clinic['user_id'],
                        'title' => $notifTitle,
                        'message' => $notifMessage,
                        'type' => 'appointment',
                        'related_id' => $bookingId
                    ]);
                }
            } catch (Exception $notifError) {
                error_log("Notification error: " . $notifError->getMessage());
            }

            $db->commit();
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Booking created successfully',
                'booking_id' => $bookingId
            ]);

        } catch (Exception $e) {
            $db->rollBack();
            throw $e;
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
