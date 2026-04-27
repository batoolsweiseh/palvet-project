<?php
/**
 * Notification Helper Class
 */
require_once __DIR__ . '/../config/database.php';

class Notification {

    /**
     * Send a notification to a user
     * @param int $userId The recipient user ID
     * @param string $type The type of notification (e.g., 'appointment', 'system', 'offer')
     * @param string $title The notification title
     * @param string $message The notification message
     * @param int|null $relatedId Optional ID of related entity (e.g., appointment_id)
     * @return bool True on success
     */
    public static function send($userId, $type, $title, $message, $relatedId = null) {
        try {
            $database = new Database("veterinary_clinics");
            $db = $database->getConnection();

            $query = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at)
                      VALUES (:user_id, :type, :title, :message, :related_id, 0, NOW())";
            
            $stmt = $db->prepare($query);
            return $stmt->execute([
                'user_id' => $userId,
                'type' => $type,
                'title' => $title,
                'message' => $message,
                'related_id' => $relatedId
            ]);
        } catch (Exception $e) {
            // Log error but don't stop execution
            error_log("Failed to send notification: " . $e->getMessage());
            return false;
        }
    }
}
?>
