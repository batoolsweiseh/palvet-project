<?php
/**
 * Appointments Advanced Features API
 * Availability Calendar, Time Slots, Recurring Appointments, Waitlist
 * 
 * Add these functions to appointments.php or create separate endpoint
 */

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/auth.php';
require_once __DIR__ . '/utils/response.php';

/**
 * GET AVAILABLE SLOTS - Availability Calendar
 * GET /api/appointments/available-slots?clinic_id=X&date=YYYY-MM-DD
 */
function getAvailableSlots($db, $clinicId, $date = null) {
    if (!$date) {
        $date = date('Y-m-d');
    }
    
    // Get working hours for this day
    $dayOfWeek = date('l', strtotime($date));
    $hoursQuery = "SELECT * FROM working_hours 
                   WHERE clinic_id = :clinic_id AND day_of_week = :day AND is_closed = FALSE";
    $stmt = $db->prepare($hoursQuery);
    $stmt->execute(['clinic_id' => $clinicId, 'day' => $dayOfWeek]);
    $workingHours = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$workingHours) {
        Response::success(['slots' => [], 'message' => 'Clinic closed on this day']);
    }
    
    // Check for blocked dates
    $blockedQuery = "SELECT * FROM blocked_dates 
                     WHERE clinic_id = :clinic_id AND blocked_date = :date";
    $stmt = $db->prepare($blockedQuery);
    $stmt->execute(['clinic_id' => $clinicId, 'date' => $date]);
    if ($stmt->fetch()) {
        Response::success(['slots' => [], 'message' => 'Clinic closed on this date']);
    }
    
    // Generate time slots
    $slots = [];
    $startTime = strtotime($workingHours['opening_time']);
    $endTime = strtotime($workingHours['closing_time']);
    $slotDuration = 30 * 60; // 30 minutes in seconds
    
    for ($time = $startTime; $time < $endTime; $time += $slotDuration) {
        $slotTime = date('H:i:s', $time);
        
        // Skip break time if exists
        if ($workingHours['break_start'] && $workingHours['break_end']) {
            $breakStart = strtotime($workingHours['break_start']);
            $breakEnd = strtotime($workingHours['break_end']);
            if ($time >= $breakStart && $time < $breakEnd) {
                continue;
            }
        }
        
        // Check if slot is already booked
        $checkQuery = "SELECT COUNT(*) as count FROM bookings 
                       WHERE clinic_id = :clinic_id 
                       AND booking_date = :date 
                       AND booking_time = :time 
                       AND status NOT IN ('cancelled', 'completed')";
        $stmt = $db->prepare($checkQuery);
        $stmt->execute([
            'clinic_id' => $clinicId,
            'date' => $date,
            'time' => $slotTime
        ]);
        $booked = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
        
        $slots[] = [
            'time' => $slotTime,
            'display_time' => date('g:i A', $time),
            'available' => $booked == 0,
            'booked_count' => $booked
        ];
    }
    
    Response::success([
        'date' => $date,
        'clinic_id' => $clinicId,
        'slots' => $slots,
        'working_hours' => [
            'opening' => $workingHours['opening_time'],
            'closing' => $workingHours['closing_time']
        ]
    ]);
}

/**
 * CREATE RECURRING APPOINTMENT
 * POST /api/appointments/recurring
 */
function createRecurringAppointment($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate
    $required = ['clinic_id', 'start_date', 'booking_time', 'recurrence_pattern', 'services'];
    foreach ($required as $field) {
        if (!isset($data->$field)) {
            Response::badRequest("$field is required");
        }
    }
    
    // Create first appointment
    $firstBooking = [
        'clinic_id' => $data->clinic_id,
        'user_id' => $userId,
        'pet_id' => $data->pet_id ?? null,
        'booking_date' => $data->start_date,
        'booking_time' => $data->booking_time,
        'services' => $data->services,
        'animal_case' => $data->animal_case ?? null,
        'status' => 'pending'
    ];
    
    $insertQuery = "INSERT INTO bookings 
                   (clinic_id, user_id, pet_id, booking_date, booking_time, services, animal_case, status)
                   VALUES (:clinic_id, :user_id, :pet_id, :booking_date, :booking_time, :services, :animal_case, :status)";
    $stmt = $db->prepare($insertQuery);
    $stmt->execute($firstBooking);
    $parentBookingId = $db->lastInsertId();
    
    // Create recurring pattern
    $recurringQuery = "INSERT INTO recurring_appointments 
                      (parent_booking_id, clinic_id, user_id, pet_id, recurrence_pattern,
                       start_date, end_date, occurrences_limit, booking_time, services)
                      VALUES (:parent_id, :clinic_id, :user_id, :pet_id, :pattern,
                       :start_date, :end_date, :occurrences, :time, :services)";
    $stmt = $db->prepare($recurringQuery);
    $stmt->execute([
        'parent_id' => $parentBookingId,
        'clinic_id' => $data->clinic_id,
        'user_id' => $userId,
        'pet_id' => $data->pet_id ?? null,
        'pattern' => $data->recurrence_pattern,
        'start_date' => $data->start_date,
        'end_date' => $data->end_date ?? null,
        'occurrences' => $data->occurrences_limit ?? null,
        'time' => $data->booking_time,
        'services' => $data->services
    ]);
    $recurringId = $db->lastInsertId();
    
    // Update first booking with recurring ID
    $updateQuery = "UPDATE bookings SET recurring_appointment_id = :recurring_id WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['recurring_id' => $recurringId, 'id' => $parentBookingId]);
    
    // Generate future appointments (limit to next 3 months)
    generateRecurringAppointments($db, $recurringId, 3);
    
    Response::created([
        'parent_booking_id' => $parentBookingId,
        'recurring_id' => $recurringId,
        'message' => 'Recurring appointment created successfully'
    ]);
}

/**
 * Helper: Generate future appointments from recurring pattern
 */
function generateRecurringAppointments($db, $recurringId, $monthsAhead = 3) {
    $query = "SELECT * FROM recurring_appointments WHERE id = :id AND is_active = TRUE";
    $stmt = $db->prepare($query);
    $stmt->execute(['id' => $recurringId]);
    $recurring = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$recurring) return;
    
    $currentDate = new DateTime($recurring['start_date']);
    $endDate = $recurring['end_date'] ? new DateTime($recurring['end_date']) : 
               (new DateTime())->modify("+$monthsAhead months");
    
    $interval = null;
    switch ($recurring['recurrence_pattern']) {
        case 'daily':
            $interval = new DateInterval('P1D');
            break;
        case 'weekly':
            $interval = new DateInterval('P1W');
            break;
        case 'biweekly':
            $interval = new DateInterval('P2W');
            break;
        case 'monthly':
            $interval = new DateInterval('P1M');
            break;
    }
    
    $created = $recurring['occurrences_created'];
    $limit = $recurring['occurrences_limit'];
    
    while ($currentDate <= $endDate && (!$limit || $created < $limit)) {
        $currentDate->add($interval);
        if ($currentDate <= $endDate) {
            // Check if appointment already exists
            $checkQuery = "SELECT id FROM bookings 
                          WHERE clinic_id = :clinic_id 
                          AND user_id = :user_id 
                          AND booking_date = :date 
                          AND booking_time = :time
                          AND recurring_appointment_id = :recurring_id";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->execute([
                'clinic_id' => $recurring['clinic_id'],
                'user_id' => $recurring['user_id'],
                'date' => $currentDate->format('Y-m-d'),
                'time' => $recurring['booking_time'],
                'recurring_id' => $recurringId
            ]);
            
            if (!$checkStmt->fetch()) {
                // Create appointment
                $insertQuery = "INSERT INTO bookings 
                               (clinic_id, user_id, pet_id, booking_date, booking_time, 
                                services, status, recurring_appointment_id)
                               VALUES (:clinic_id, :user_id, :pet_id, :date, :time, 
                                :services, 'pending', :recurring_id)";
                $insertStmt = $db->prepare($insertQuery);
                $insertStmt->execute([
                    'clinic_id' => $recurring['clinic_id'],
                    'user_id' => $recurring['user_id'],
                    'pet_id' => $recurring['pet_id'],
                    'date' => $currentDate->format('Y-m-d'),
                    'time' => $recurring['booking_time'],
                    'services' => $recurring['services'],
                    'recurring_id' => $recurringId
                ]);
                $created++;
            }
        }
    }
    
    // Update occurrences count
    $updateQuery = "UPDATE recurring_appointments SET occurrences_created = :count WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['count' => $created, 'id' => $recurringId]);
}

/**
 * ADD TO WAITLIST
 * POST /api/appointments/waitlist
 */
function addToWaitlist($db, $userId, $user) {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate
    if (!isset($data->clinic_id) || !isset($data->preferred_date)) {
        Response::badRequest("clinic_id and preferred_date are required");
    }
    
    // Get user contact info
    $contactQuery = "SELECT u.phone, u.email FROM users u 
                     WHERE u.id = :user_id";
    $stmt = $db->prepare($contactQuery);
    $stmt->execute(['user_id' => $userId]);
    $contact = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $insertQuery = "INSERT INTO appointment_waitlist 
                   (clinic_id, user_id, pet_id, preferred_date, preferred_time_start, 
                    preferred_time_end, services, animal_case, priority, contact_phone, 
                    contact_email, notes, expires_at)
                   VALUES (:clinic_id, :user_id, :pet_id, :date, :time_start, 
                    :time_end, :services, :case, :priority, :phone, :email, :notes, 
                    DATE_ADD(NOW(), INTERVAL 7 DAY))";
    
    $stmt = $db->prepare($insertQuery);
    $stmt->execute([
        'clinic_id' => $data->clinic_id,
        'user_id' => $userId,
        'pet_id' => $data->pet_id ?? null,
        'date' => $data->preferred_date,
        'time_start' => $data->preferred_time_start ?? null,
        'time_end' => $data->preferred_time_end ?? null,
        'services' => $data->services ?? null,
        'case' => $data->animal_case ?? null,
        'priority' => $data->priority ?? 'normal',
        'phone' => $contact['phone'] ?? $data->contact_phone ?? null,
        'email' => $contact['email'] ?? $data->contact_email ?? null,
        'notes' => $data->notes ?? null
    ]);
    
    Response::created([
        'id' => $db->lastInsertId(),
        'message' => 'Added to waitlist successfully. You will be notified when a slot becomes available.'
    ]);
}

/**
 * SEND CONFIRMATION EMAIL
 * Called after booking creation
 */
function sendAppointmentConfirmation($db, $bookingId) {
    $query = "SELECT b.*, u.email, u.full_name, c.name as clinic_name, c.phone as clinic_phone
              FROM bookings b
              JOIN users u ON b.user_id = u.id
              JOIN clinics c ON b.clinic_id = c.id
              WHERE b.id = :id";
    $stmt = $db->prepare($query);
    $stmt->execute(['id' => $bookingId]);
    $booking = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$booking) return false;
    
    // TODO: Integrate with email service
    $subject = "تأكيد موعدك - " . $booking['clinic_name'];
    $message = "عزيزي/عزيزتي " . $booking['full_name'] . ",\n\n";
    $message .= "تم تأكيد موعدك:\n";
    $message .= "التاريخ: " . $booking['booking_date'] . "\n";
    $message .= "الوقت: " . $booking['booking_time'] . "\n";
    $message .= "العيادة: " . $booking['clinic_name'] . "\n";
    $message .= "الخدمات: " . $booking['services'] . "\n\n";
    $message .= "للاستفسارات: " . $booking['clinic_phone'];
    
    // Log reminder
    $logQuery = "INSERT INTO appointment_reminders 
                 (booking_id, reminder_type, sent_via, sent_to)
                 VALUES (:booking_id, 'confirmation', 'email', :email)";
    $stmt = $db->prepare($logQuery);
    $stmt->execute(['booking_id' => $bookingId, 'email' => $booking['email']]);
    
    // Update booking
    $updateQuery = "UPDATE bookings SET confirmation_sent = TRUE WHERE id = :id";
    $stmt = $db->prepare($updateQuery);
    $stmt->execute(['id' => $bookingId]);
    
    return true;
}

/**
 * SEND REMINDER - Can be called by cron job
 * GET /api/appointments/send-reminders
 */
function sendAppointmentReminders($db) {
    $query = "SELECT * FROM appointments_needing_reminders LIMIT 50";
    $stmt = $db->query($query);
    $appointments = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $sent = 0;
    foreach ($appointments as $appointment) {
        // TODO: Integrate with email/SMS service
        $subject = "تذكير بموعدك غداً";
        $message = "لديك موعد غداً في " . $appointment['booking_time'];
        
        // Log reminder
        $logQuery = "INSERT INTO appointment_reminders 
                     (booking_id, reminder_type, sent_via, sent_to)
                     VALUES (:booking_id, '24h_before', 'email', :email)";
        $stmt = $db->prepare($logQuery);
        $stmt->execute(['booking_id' => $appointment['id'], 'email' => $appointment['email']]);
        
        // Update booking
        $updateQuery = "UPDATE bookings SET reminder_sent = TRUE WHERE id = :id";
        $stmt = $db->prepare($updateQuery);
        $stmt->execute(['id' => $appointment['id']]);
        
        $sent++;
    }
    
    Response::success(['reminders_sent' => $sent]);
}
?>
