<?php
/**
 * Appointment Notification & Calendar Helper Functions
 * To be integrated into appointments.php
 */

/**
 * Send appointment confirmation notification
 * 
 * @param PDO $db Database connection
 * @param int $appointmentId Appointment ID
 * @param array $userData User data
 * @param array $clinicData Clinic data
 */
function sendAppointmentNotification($db, $appointmentId, $userData, $clinicData) {
    // TODO: Implement email notification
    // - Send to pet owner email
    // - Include appointment details
    // - Add calendar attachment (.ics file)
    
    // TODO: Implement SMS reminder
    // - 24 hours before appointment
    // - Include clinic contact info
    
    // TODO: Push notification to clinic dashboard
    // - Real-time notification
    // - Update pending appointments count
}

/**
 * Generate iCal calendar event
 * 
 * @param array $appointment Appointment data
 * @return string iCal formatted string
 */
function generateCalendarEvent($appointment) {
    $startTime = strtotime($appointment['booking_date'] . ' ' . $appointment['booking_time']);
    $endTime = $startTime + (60 * 60); // 1 hour default duration
    
    $ical = "BEGIN:VCALENDAR\r\n";
    $ical .= "VERSION:2.0\r\n";
    $ical .= "PRODID:-//Veterinary Clinic//Appointment//EN\r\n";
    $ical .= "BEGIN:VEVENT\r\n";
    $ical .= "UID:" . $appointment['id'] . "@veterinary-clinic.com\r\n";
    $ical .= "DTSTAMP:" . gmdate('Ymd\THis\Z') . "\r\n";
    $ical .= "DTSTART:" . gmdate('Ymd\THis\Z', $startTime) . "\r\n";
    $ical .= "DTEND:" . gmdate('Ymd\THis\Z', $endTime) . "\r\n";
    $ical .= "SUMMARY:Veterinary Appointment - " . $appointment['animal_case'] . "\r\n";
    $ical .= "DESCRIPTION:Services: " . $appointment['services'] . "\r\n";
    $ical .= "LOCATION:" . $appointment['clinic_address'] . "\r\n";
    $ical .= "STATUS:CONFIRMED\r\n";
    $ical .= "END:VEVENT\r\n";
    $ical .= "END:VCALENDAR\r\n";
    
    return $ical;
}

/**
 * Check clinic working hours
 * 
 * @param PDO $db Database connection
 * @param int $clinicId Clinic ID
 * @param string $bookingDate Booking date (YYYY-MM-DD)
 * @param string $bookingTime Booking time (HH:MM)
 * @return bool True if within working hours
 */
function isWithinWorkingHours($db, $clinicId, $bookingDate, $bookingTime) {
    // TODO: Implement working hours check
    // Query clinic's working_hours table
    // Check if requested time falls within operating hours
    // Check for holidays/closures
    
    $dayOfWeek = date('l', strtotime($bookingDate));
    
    // Example query (requires working_hours table)
    /*
    $query = "SELECT start_time, end_time FROM working_hours 
              WHERE clinic_id = :clinic_id AND day_of_week = :day";
    $stmt = $db->prepare($query);
    $stmt->execute(['clinic_id' => $clinicId, 'day' => $dayOfWeek]);
    $hours = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$hours) return false;
    
    return ($bookingTime >= $hours['start_time'] && $bookingTime <= $hours['end_time']);
    */
    
    return true; // Default to always open for now
}

/**
 * Get available time slots for a clinic on a specific date
 * 
 * @param PDO $db Database connection
 * @param int $clinicId Clinic ID
 * @param string $date Date (YYYY-MM-DD)
 * @return array Available time slots
 */
function getAvailableTimeSlots($db, $clinicId, $date) {
    // TODO: Implement slot generation
    // 1. Get clinic working hours for that day
    // 2. Generate 30-minute slots
    // 3. Remove already booked slots
    // 4. Return available slots
    
    $bookedQuery = "SELECT booking_time FROM bookings 
                    WHERE clinic_id = :clinic_id 
                    AND booking_date = :date 
                    AND status NOT IN ('cancelled', 'completed')";
    $stmt = $db->prepare($bookedQuery);
    $stmt->execute(['clinic_id' => $clinicId, 'date' => $date]);
    $bookedSlots = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    // Generate all possible slots (9 AM to 5 PM as example)
    $allSlots = [];
    for ($hour = 9; $hour < 17; $hour++) {
        $allSlots[] = sprintf('%02d:00', $hour);
        $allSlots[] = sprintf('%02d:30', $hour);
    }
    
    // Filter out booked slots
    $availableSlots = array_diff($allSlots, $bookedSlots);
    
    return array_values($availableSlots);
}
