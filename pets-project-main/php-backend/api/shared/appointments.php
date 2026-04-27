<?php
/**
 * Appointments API (Enhanced Bookings)
 * Manage appointment bookings for clinics
 */

// Disable error display to prevent HTML injections in JSON responses
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validators.php';
require_once __DIR__ . '/../utils/validators.php';
require_once __DIR__ . '/../utils/Notification.php';

// Debug logging helper
function logDebug($msg) {
    file_put_contents(__DIR__ . '/../../debug_appt.log', date('[Y-m-d H:i:s] ') . $msg . "\n", FILE_APPEND);
}

logDebug("Starting request processing");


try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    // Require authentication
    $user = $auth->requireAuth();
    $userId = $user['id'];
    $userType = $user['user_type'];
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($db, $userId, $userType);
            break;
            
        case 'POST':
            handlePost($db, $userId, $userType);
            break;
            
        case 'PUT':
            handlePut($db, $userId, $userType);
            break;
            
        case 'DELETE':
            handleDelete($db, $userId, $userType);
            break;
            
        default:
            Response::badRequest("Method not allowed");
    }
    
} catch (Throwable $e) {
    Response::serverError("An error occurred: " . $e->getMessage(), $e);
}

/**
 * Get appointments
 */
function handleGet($db, $userId, $userType) {
    // Check for ID parameter first
    if (isset($_GET['id'])) {
        $bookingId = $_GET['id'];
        logDebug("Fetching single appointment ID: " . $bookingId);
        
        $query = "SELECT b.*, u.full_name as owner_name, u.phone as owner_phone, 
                         p.name as pet_name, p.image as pet_image,
                         c.name as clinic_name
                  FROM bookings b
                  LEFT JOIN users u ON b.user_id = u.id
                  LEFT JOIN pets p ON b.pet_id = p.id
                  LEFT JOIN clinics c ON b.clinic_id = c.id
                  WHERE b.id = :id";
        
        $stmt = $db->prepare($query);
        $stmt->bindValue(':id', $bookingId);
        $stmt->execute();
        
        $appointment = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($appointment) {
             logDebug("Appointment found. Checking authorization for user $userId (Type: $userType)");
             $canView = false;
             if ($userType === 'clinic') {
                 $cq = $db->prepare("SELECT id FROM clinics WHERE user_id = :uid");
                 $cq->execute(['uid' => $userId]);
                 $cid = $cq->fetchColumn();
                 logDebug("User clinic ID: " . ($cid ?: 'NONE') . " | Appointment clinic ID: " . $appointment['clinic_id']);
                 if ($cid && strval($cid) == strval($appointment['clinic_id'])) $canView = true;
             } elseif ($userType === 'petowner') {
                 logDebug("User ID: $userId | Appointment user ID: " . $appointment['user_id']);
                 if (strval($appointment['user_id']) == strval($userId)) $canView = true;
             }
             
             if (!$canView) {
                 logDebug("Access denied for user $userId to appointment $bookingId");
                 Response::forbidden("Access denied");
             }
             
             logDebug("Access granted. Returning appointment data.");
             Response::success(['appointments' => [$appointment]]);
        } else {
             logDebug("Appointment NOT found for ID: " . $bookingId);
             Response::success(['appointments' => []]);
        }
        return;
    }

    $query = "SELECT b.*, c.name as clinic_name, c.address as clinic_address, 
              c.phone as clinic_phone, p.name as pet_name, p.species as pet_species
              FROM bookings b
              LEFT JOIN clinics c ON b.clinic_id = c.id
              LEFT JOIN pets p ON b.pet_id = p.id
              WHERE ";
    
    // Filter based on user type
    if ($userType === 'petowner') {
        $query .= "b.user_id = :user_id";
    } elseif ($userType === 'clinic') {
        // Get clinic ID for this user
        $clinicQuery = "SELECT id FROM clinics WHERE user_id = :user_id";
        $stmt = $db->prepare($clinicQuery);
        $stmt->execute(['user_id' => $userId]);
        $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$clinic) {
            Response::notFound("Clinic not found for this user");
        }
        
        $query .= "b.clinic_id = :clinic_id";
        $params = ['clinic_id' => $clinic['id']];
    } else {
        Response::forbidden("Admin access not implemented");
    }
    
    // Add filters
    if (isset($_GET['status'])) {
        $query .= " AND b.status = :status";
        $params['status'] = $_GET['status'];
    }
    
    if (isset($_GET['date'])) {
        $query .= " AND b.booking_date = :date";
        $params['date'] = $_GET['date'];
    }
    
    // Filter by date range
    if (isset($_GET['from_date'])) {
        $query .= " AND b.booking_date >= :from_date";
        $params['from_date'] = $_GET['from_date'];
    }
    
    if (isset($_GET['to_date'])) {
        $query .= " AND b.booking_date <= :to_date";
        $params['to_date'] = $_GET['to_date'];
    }
    
    // Filter by pet_id
    if (isset($_GET['pet_id'])) {
        $query .= " AND b.pet_id = :pet_id";
        $params['pet_id'] = $_GET['pet_id'];
    }

    $query .= " ORDER BY b.booking_date ASC, b.booking_time ASC";
    
    // Pagination
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $perPage = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 20;
    $offset = ($page - 1) * $perPage;
    
    $query .= " LIMIT :limit OFFSET :offset";
    
    $stmt = $db->prepare($query);
    
    if ($userType === 'petowner') {
        $stmt->bindParam(':user_id', $userId, PDO::PARAM_INT);
    }
    
    if (isset($params)) {
        foreach ($params as $key => $value) {
            $stmt->bindValue(":$key", $value);
        }
    }
    
    $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    
    $stmt->execute();
    $appointments = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success([
        'appointments' => $appointments,
        'pagination' => [
            'page' => $page,
            'per_page' => $perPage,
            'total' => count($appointments)
        ]
    ]);
}

/**
 * Create appointment
 */
function handlePost($db, $userId, $userType) {
    if ($userType !== 'petowner') {
        Response::forbidden("Only pet owners can create appointments");
    }
    
    $data = json_decode(file_get_contents("php://input"));
    logDebug("Data received: " . print_r($data, true));

    
    // Validate required fields
    $errors = Validator::validateRequired((array)$data, [
        'clinic_id', 'booking_date', 'booking_time', 'services', 'animal_case'
    ]);
    
    if (!empty($errors)) {
        Response::validationError($errors);
    }
    
    // Validate date format
    if (!Validator::validateDate($data->booking_date)) {
        Response::validationError(['booking_date' => 'Invalid date format (YYYY-MM-DD)']);
    }
    
    // Get pet owner record
    // Get pet owner record
    $auth = new Auth();
    // Use fallback if owner record fetch fails or is not found
    $owner = null;
    try {
        $owner = $auth->getUserOwnerRecord();
    } catch (Exception $e) {
        // Fallback: user data from requireAuth is already checked. 
        // We'll trust client provided data or use defaults if owner record is missing custom fields.
        error_log("Owner record fetch failed: " . $e->getMessage());
    }

    // Prepare data
    $petId = isset($data->pet_id) ? $data->pet_id : null;
    $petType = isset($data->pet_type) ? $data->pet_type : 'غير محدد';
    $totalPrice = isset($data->total_price) ? $data->total_price : 0;
    $isUrgent = isset($data->is_urgent) ? Validator::toBoolean($data->is_urgent) : false;
    
    // Safely access owner data
    $ownerName = isset($data->owner_name) ? $data->owner_name : ($owner ? $owner['full_name'] : 'Unknown User'); // Changed from owner_name to full_name as per Users table
    $ownerPhone = isset($data->owner_phone) ? $data->owner_phone : ($owner ? ($owner['phone'] ?? '') : '');
    $notes = isset($data->notes) ? $data->notes : null;
    
    // Insert appointment
    $insertQuery = "INSERT INTO bookings 
                   (clinic_id, user_id, pet_id, pet_type, services, total_price, 
                    booking_date, booking_time, animal_case, is_urgent, status, 
                    owner_name, owner_phone, notes, created_at)
                   VALUES 
                   (:clinic_id, :user_id, :pet_id, :pet_type, :services, :total_price,
                    :booking_date, :booking_time, :animal_case, :is_urgent, 'pending',
                    :owner_name, :owner_phone, :notes, NOW())";
    
    $stmt = $db->prepare($insertQuery);
    logDebug("Executing Insert...");
    
    try {
        $stmt->execute([
            'clinic_id' => $data->clinic_id,
            'user_id' => $userId,
            'pet_id' => $petId,
            'pet_type' => $petType,
            'services' => json_encode($data->services, JSON_UNESCAPED_UNICODE),
            'total_price' => $totalPrice,
            'booking_date' => $data->booking_date,
            'booking_time' => $data->booking_time,
            'animal_case' => $data->animal_case,
            'is_urgent' => $isUrgent,
            'owner_name' => $ownerName,
            'owner_phone' => $ownerPhone,
            'notes' => $notes
        ]);
        logDebug("Insert executed. ID: " . $db->lastInsertId());
    } catch (Throwable $sqlError) {
        logDebug("SQL Error: " . $sqlError->getMessage());
        throw $sqlError; 
    }


    $newBookingId = $db->lastInsertId();

    // Notify Clinic
    // Get Clinic User ID
    $clinicUserQuery = "SELECT user_id FROM clinics WHERE id = :cid";
    $cq = $db->prepare($clinicUserQuery);
    $cq->execute(['cid' => $data->clinic_id]);
    $clinicUserId = $cq->fetchColumn();

    if ($clinicUserId) {
        logDebug("Sending notification to clinic user: $clinicUserId");
        try {
            Notification::send(
                $clinicUserId, 
                'appointment_new', 
                'New Appointment Request', 
                "New appointment from $ownerName for $data->booking_date at $data->booking_time",
                $newBookingId
            );
            logDebug("Notification sent.");
        } catch (Throwable $notifError) {
            logDebug("Notification failed: " . $notifError->getMessage());
            // Do not throw, finding is non-critical
        }
    }

    
    Response::created([
        'id' => $newBookingId,
        'message' => 'Appointment created successfully'
    ]);
}

/**
 * Update appointment (status, reschedule, etc.)
 */
function handlePut($db, $userId, $userType) {
    $data = json_decode(file_get_contents("php://input"));
    logDebug("HandlePut Data: " . print_r($data, true));
    
    if (!isset($data->id)) {
        Response::badRequest("Appointment ID required");
    }
    
    $appointmentId = $data->id;
    
    // Get appointment
    $checkQuery = "SELECT b.*, c.name as clinic_name FROM bookings b JOIN clinics c ON b.clinic_id = c.id WHERE b.id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $appointmentId]);
    $appointment = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$appointment) {
        Response::notFound("Appointment not found");
    }
    
    // Authorization check
    if ($userType === 'petowner' && $appointment['user_id'] != $userId) {
        Response::forbidden("You can only update your own appointments");
    }
    
    if ($userType === 'clinic') {
        // Verify clinic ownership
        $auth = new Auth();
        if (!$auth->verifyClinicOwnership($appointment['clinic_id'])) {
            Response::forbidden("You can only update appointments for your clinic");
        }
    }
    
    // Build update query based on what's being updated
    $updates = [];
    $params = ['id' => $appointmentId];
    
    if (isset($data->status)) {
        $statusError = Validator::validateEnum($data->status, ['pending', 'confirmed', 'cancelled', 'completed']);
        if ($statusError) {
            Response::validationError(['status' => $statusError]);
        }
        $updates[] = "status = :status";
        $params['status'] = $data->status;
        
        // Notification Logic
        if ($data->status !== $appointment['status']) {
            if ($userType === 'clinic') {
                // Notify Pet Owner
                $statusAr = $data->status === 'confirmed' ? 'مؤكد' : ($data->status === 'cancelled' ? 'مرفوض' : $data->status);
                Notification::send(
                    $appointment['user_id'],
                    'appointment_update',
                    $data->status === 'confirmed' ? 'تم تأكيد موعدك ✅' : 'تحديث حالة الموعد',
                    "تم تغيير حالة موعدك لدى {$appointment['clinic_name']} إلى: $statusAr",
                    $appointmentId
                );
            } elseif ($userType === 'petowner' && $data->status === 'cancelled') {
                 // Notify Clinic
                 $clinicUserQuery = "SELECT user_id FROM clinics WHERE id = :cid";
                 $cq = $db->prepare($clinicUserQuery);
                 $cq->execute(['cid' => $appointment['clinic_id']]);
                 $clinicUserId = $cq->fetchColumn();
                 if ($clinicUserId) {
                     Notification::send(
                        $clinicUserId,
                        'appointment_cancelled',
                        'Appointment Cancelled',
                        "Appointment #$appointmentId has been cancelled by the user.",
                        $appointmentId
                     );
                 }
            }
        }

        // Set confirmed_at or cancelled_at
        if ($data->status === 'confirmed') {
            $updates[] = "confirmed_at = NOW()";
        } elseif ($data->status === 'cancelled') {
            $updates[] = "cancelled_at = NOW()";
            if (isset($data->cancellation_reason)) {
                $updates[] = "cancellation_reason = :cancellation_reason";
                $params['cancellation_reason'] = $data->cancellation_reason;
            }
        }
    }
    
    if (isset($data->booking_date)) {
        if (!Validator::validateDate($data->booking_date)) {
            Response::validationError(['booking_date' => 'Invalid date format']);
        }
        $updates[] = "booking_date = :booking_date";
        $params['booking_date'] = $data->booking_date;
    }
    
    if (isset($data->booking_time)) {
        $updates[] = "booking_time = :booking_time";
        $params['booking_time'] = $data->booking_time;
    }
    
    if (isset($data->notes)) {
        $updates[] = "notes = :notes";
        $params['notes'] = $data->notes;
    }
    
    if (empty($updates)) {
        Response::badRequest("No fields to update");
    }
    
    $updateQuery = "UPDATE bookings SET " . implode(', ', $updates) . " WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute($params);
    
    Response::success(null, "Appointment updated successfully");
}

/**
 * Delete/Cancel appointment
 */
function handleDelete($db, $userId, $userType) {
    if (!isset($_GET['id'])) {
        Response::badRequest("Appointment ID required");
    }
    
    $appointmentId = $_GET['id'];
    
    // Get appointment
    $checkQuery = "SELECT * FROM bookings WHERE id = :id";
    $stmt = $db->prepare($checkQuery);
    $stmt->execute(['id' => $appointmentId]);
    $appointment = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$appointment) {
        Response::notFound("Appointment not found");
    }
    
    // Authorization
    if ($userType === 'petowner') {
        if ($appointment['user_id'] != $userId) {
            Response::forbidden("You can only delete your own appointments");
        }
    } elseif ($userType === 'clinic') {
        $auth = new Auth();
        if (!$auth->verifyClinicOwnership($appointment['clinic_id'])) {
            Response::forbidden("You can only delete appointments for your clinic");
        }
    } else {
        Response::forbidden("Action not allowed");
    }
    
    // Soft delete - update status to cancelled instead of actually deleting
    $updateQuery = "UPDATE bookings 
                   SET status = 'cancelled', cancelled_at = NOW() 
                   WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['id' => $appointmentId]);
    
    Response::success(null, "Appointment cancelled successfully");
}
?>
