<?php
/**
 * Enhanced Validators Utility
 * Comprehensive validation rules with specific error messages
 */

class Validator {
    
    /**
     * Validate required fields
     */
    public static function validateRequired($data, $fields) {
        $errors = [];
        foreach ($fields as $field) {
            // Allow 0 as valid value (for price/stock)
            if (!isset($data[$field]) || (string)$data[$field] === '') {
                $errors[$field] = ucfirst(str_replace('_', ' ', $field)) . " is required";
            }
        }
        return $errors;
    }
    
    /**
     * Validate email format
     */
    public static function validateEmail($email) {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return "Invalid email format. Please enter a valid email address.";
        }
        return null;
    }
    
    /**
     * Validate phone number
     */
    public static function validatePhone($phone) {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        if (strlen($cleaned) < 10 || strlen($cleaned) > 15) {
            return "Phone number must be between 10-15 digits";
        }
        return null;
    }
    
    /**
     * Validate pet species
     */
    public static function validatePetSpecies($species) {
        $validSpecies = ['قط', 'كلب', 'عصفور', 'أرنب', 'سلحفاة', 'سمك', 'حيوان آخر'];
        if (!in_array($species, $validSpecies)) {
            return "Invalid species. Must be one of: " . implode(', ', $validSpecies);
        }
        return null;
    }
    
    /**
     * Validate pet age
     */
    public static function validatePetAge($age) {
        if (!is_numeric($age)) {
            return "Age must be a number";
        }
        if ($age < 0) {
            return "Age cannot be negative";
        }
        if ($age > 30) {
            return "Age cannot exceed 30 years. Please verify the age.";
        }
        return null;
    }
    
    /**
     * Validate pet weight
     */
    public static function validatePetWeight($weight) {
        if (!is_numeric($weight)) {
            return "Weight must be a number";
        }
        if ($weight <= 0) {
            return "Weight must be greater than 0";
        }
        if ($weight > 500) {
            return "Weight exceeds maximum (500kg). Please verify the weight.";
        }
        return null;
    }
    
    /**
     * Validate image file upload
     */
    public static function validateImageFile($file) {
        $errors = [];
        
        // Check if file was uploaded
        if (!isset($file['tmp_name']) || empty($file['tmp_name'])) {
            return ['file' => 'No file uploaded'];
        }
        
        // Check file size (max 5MB)
        $maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if ($file['size'] > $maxSize) {
            $errors['file_size'] = "File size exceeds maximum (5MB). Current size: " . 
                                   round($file['size'] / 1024 / 1024, 2) . "MB";
        }
        
        // Check file type
        $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);
        
        if (!in_array($mimeType, $allowedTypes)) {
            $errors['file_type'] = "Invalid file type. Allowed: JPEG, PNG, GIF, WEBP. Detected: " . $mimeType;
        }
        
        // Check file extension
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, $allowedExtensions)) {
            $errors['file_extension'] = "Invalid file extension. Allowed: " . implode(', ', $allowedExtensions);
        }
        
        return $errors;
    }
    
    /**
     * Validate price
     */
    public static function validatePrice($price, $fieldName = 'price') {
        if (!is_numeric($price)) {
            return [$fieldName => "Price must be a number"];
        }
        if ($price < 0) {
            return [$fieldName => "Price cannot be negative"];
        }
        if ($price > 999999.99) {
            return [$fieldName => "Price exceeds maximum (999,999.99)"];
        }
        return [];
    }
    
    /**
     * Validate stock quantity
     */
    public static function validateStock($quantity) {
        if (!is_numeric($quantity)) {
            return "Quantity must be a number";
        }
        if ($quantity < 0) {
            return "Quantity cannot be negative. Use 0 for out of stock.";
        }
        if ($quantity > 999999) {
            return "Quantity exceeds maximum (999,999)";
        }
        return null;
    }
    
    /**
     * Validate category ID exists
     */
    public static function validateCategoryExists($db, $categoryId) {
        if (!is_numeric($categoryId)) {
            return "Invalid category ID";
        }
        
        $query = "SELECT id FROM categories WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->execute(['id' => $categoryId]);
        
        if (!$stmt->fetch()) {
            return "Category does not exist. Please select a valid category.";
        }
        return null;
    }
    
    /**
     * Validate date is not in the past
     */
    public static function validateFutureDate($date, $fieldName = 'date') {
        $inputDate = strtotime($date);
        $today = strtotime(date('Y-m-d'));
        
        if ($inputDate < $today) {
            return "$fieldName cannot be in the past. Please select a future date.";
        }
        return null;
    }
    
    /**
     * Validate time format
     */
    public static function validateTimeFormat($time) {
        if (!preg_match('/^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/', $time)) {
            return "Invalid time format. Use HH:MM format (e.g., 14:30)";
        }
        return null;
    }
    
    /**
     * Validate appointment is within business hours
     */
    public static function validateBusinessHours($db, $clinicId, $date, $time) {
        $dayOfWeek = date('l', strtotime($date));
        
        $query = "SELECT opening_time, closing_time, is_closed, break_start, break_end
                  FROM working_hours 
                  WHERE clinic_id = :clinic_id AND day_of_week = :day";
        $stmt = $db->prepare($query);
        $stmt->execute(['clinic_id' => $clinicId, 'day' => $dayOfWeek]);
        $hours = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$hours) {
            return "Clinic working hours not configured for $dayOfWeek";
        }
        
        if ($hours['is_closed']) {
            return "Clinic is closed on $dayOfWeek. Please choose another day.";
        }
        
        $appointmentTime = strtotime($time);
        $openingTime = strtotime($hours['opening_time']);
        $closingTime = strtotime($hours['closing_time']);
        
        if ($appointmentTime < $openingTime || $appointmentTime >= $closingTime) {
            return "Appointment time must be between " . 
                   date('g:i A', $openingTime) . " and " . 
                   date('g:i A', $closingTime);
        }
        
        // Check if within break time
        if ($hours['break_start'] && $hours['break_end']) {
            $breakStart = strtotime($hours['break_start']);
            $breakEnd = strtotime($hours['break_end']);
            if ($appointmentTime >= $breakStart && $appointmentTime < $breakEnd) {
                return "Time falls within clinic break period (" . 
                       date('g:i A', $breakStart) . " - " . 
                       date('g:i A', $breakEnd) . ")";
            }
        }
        
        return null;
    }
    
    /**
     * Validate minimum notice period for appointments
     */
    public static function validateMinimumNotice($date, $time, $minHours = 2) {
        $appointmentDateTime = strtotime("$date $time");
        $now = time();
        $hoursAhead = ($appointmentDateTime - $now) / 3600;
        
        if ($hoursAhead < $minHours) {
            return "Appointments must be booked at least $minHours hours in advance. " .
                   "Please choose a later time.";
        }
        return null;
    }
    
    /**
     * Validate blocked date
     */
    public static function validateNotBlocked($db, $clinicId, $date, $time = null) {
        $query = "SELECT * FROM blocked_dates 
                  WHERE clinic_id = :clinic_id AND blocked_date = :date";
        $stmt = $db->prepare($query);
        $stmt->execute(['clinic_id' => $clinicId, 'date' => $date]);
        $blocked = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$blocked) {
            return null;
        }
        
        // If full day blocked
        if ($blocked['is_full_day']) {
            $reason = $blocked['reason'] ? " (" . $blocked['reason'] . ")" : "";
            return "Clinic is closed on this date$reason. Please choose another day.";
        }
        
        // If specific time slot blocked
        if ($time && $blocked['blocked_time_start'] && $blocked['blocked_time_end']) {
            $requestedTime = strtotime($time);
            $blockStart = strtotime($blocked['blocked_time_start']);
            $blockEnd = strtotime($blocked['blocked_time_end']);
            
            if ($requestedTime >= $blockStart && $requestedTime < $blockEnd) {
                return "This time slot is unavailable. Blocked: " . 
                       date('g:i A', $blockStart) . " - " . 
                       date('g:i A', $blockEnd);
            }
        }
        
        return null;
    }
    
    /**
     * Validate URL format
     */
    public static function validateUrl($url) {
        if (!filter_var($url, FILTER_VALIDATE_URL)) {
            return "Invalid URL format";
        }
        return null;
    }
    
    /**
     * Validate string length
     */
    public static function validateLength($string, $min, $max, $fieldName = 'field') {
        $length = strlen($string);
        if ($length < $min) {
            return "$fieldName must be at least $min characters (current: $length)";
        }
        if ($length > $max) {
            return "$fieldName cannot exceed $max characters (current: $length)";
        }
        return null;
    }
    
    /**
     * Validate enum value
     */
    public static function validateEnum($value, $allowedValues, $fieldName = 'field') {
        if (!in_array($value, $allowedValues)) {
            return "Invalid $fieldName. Allowed values: " . implode(', ', $allowedValues);
        }
        return null;
    }
    
    /**
     * Sanitize input
     */
    public static function sanitize($input) {
        if (is_array($input)) {
            return array_map([self::class, 'sanitize'], $input);
        }
        return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
    }

    /**
     * Convert value to boolean
     */
    public static function toBoolean($value) {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    /**
     * Validate date format (YYYY-MM-DD)
     */
    public static function validateDate($date) {
        $d = DateTime::createFromFormat('Y-m-d', $date);
        return $d && $d->format('Y-m-d') === $date;
    }

    /**
     * Validate integer value
     */
    public static function validateInt($value, $min = null, $max = null, $fieldName = 'ID') {
        if (!is_numeric($value)) {
            return "$fieldName must be a number";
        }
        
        $intVal = intval($value);
        if ($value != $intVal) {
            return "$fieldName must be an integer";
        }

        if ($min !== null && $intVal < $min) {
            return "$fieldName must be at least $min";
        }
        
        if ($max !== null && $intVal > $max) {
            return "$fieldName cannot exceed $max";
        }
        
        return null;
    }
}
?>
