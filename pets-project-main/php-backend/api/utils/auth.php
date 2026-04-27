<?php
/**
 * Authentication Middleware
 * Handles user authentication and authorization
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/../config/jwt_config.php';
require_once __DIR__ . '/JWT.php';

class Auth {
    private $db;
    
    public function __construct() {
        $database = new Database("veterinary_clinics");
        $this->db = $database->getConnection();
    }
    
    /**
     * Require authentication - checks X-User-Id header and validates user
     * @return array User data
     * @throws Exception if authentication fails
     */
    public function requireAuth() {
        $userId = $this->getAuthenticatedUserId();
        
        // Debug logging
        $headers = function_exists('getallheaders') ? getallheaders() : [];
        $logData = [
            'timestamp' => date('Y-m-d H:i:s'),
            'userId' => $userId,
            'headers' => $headers,
            'server' => [
                'REQUEST_METHOD' => $_SERVER['REQUEST_METHOD'] ?? 'N/A',
                'REQUEST_URI' => $_SERVER['REQUEST_URI'] ?? 'N/A',
                'REMOTE_ADDR' => $_SERVER['REMOTE_ADDR'] ?? 'N/A'
            ]
        ];
        file_put_contents(__DIR__ . '/../../debug_auth.log', json_encode($logData, JSON_PRETTY_PRINT) . "\n", FILE_APPEND);
        
        if (!$userId) {
            Response::unauthorized("Authentication required. Please provide X-User-Id or Authorization header.");
        }
        
        // Verify user exists
        $query = "SELECT id, email, user_type, full_name FROM users WHERE id = :user_id";
        $stmt = $this->db->prepare($query);
        $stmt->execute(['user_id' => $userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            Response::unauthorized("Invalid user credentials. User ID $userId not found.");
        }
        
        return $user;
    }
    
    /**
     * Get authenticated user ID from valid JWT or X-User-Id header
     * @return int|null User ID or null if invalid
     */
    public function getAuthenticatedUserId() {
        // 1. Try Authorization Header (JWT)
        $authHeader = null;
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
        } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
        } elseif (function_exists('getallheaders')) {
            $headers = getallheaders();
            $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? null;
        }

        if ($authHeader && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            try {
                $payload = JWT::decode($matches[1], JWT_SECRET);
                if ($payload && isset($payload['sub'])) {
                    return $payload['sub'];
                }
            } catch (Exception $e) {
                // Token invalid - fall through to X-User-Id
            }
        }

        // 2. Fallback to X-User-Id Header (for compatibility)
        $userId = $_SERVER['HTTP_X_USER_ID'] ?? null;
        if (!$userId && function_exists('getallheaders')) {
            $headers = getallheaders();
            $userId = $headers['X-User-Id'] ?? $headers['x-user-id'] ?? null;
        }

        return $userId;
    }
    
    /**
     * Get pet owner record for authenticated user
     * @return array Pet owner data
     * @throws Exception if pet owner record not found
     */
    public function getUserOwnerRecord() {
        $userId = $this->getAuthenticatedUserId();
        
        if (!$userId) {
            Response::unauthorized("Authentication required.");
        }
        
        // Since we merged tables, the user record IS the owner record.
        // We verify it exists and is a petowner.
        $query = "SELECT * FROM users WHERE id = :user_id";
        $stmt = $this->db->prepare($query);
        $stmt->execute(['user_id' => $userId]);
        $owner = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$owner) {
            Response::notFound("User record not found.");
        }
        
        // Optional: Ensure it's a petowner?
        // if ($owner['user_type'] !== 'petowner') { Response::forbidden("User is not a pet owner"); }
        // The previous code verified this implicitly by querying pet_owners table which only had pet owners.
        
        return $owner;
    }
    
    /**
     * Check if authenticated user is a clinic
     * @return bool True if user is clinic type
     */
    public function isClinicUser() {
        $user = $this->requireAuth();
        return $user['user_type'] === 'clinic';
    }
    
    /**
     * Check if authenticated user is a pet owner
     * @return bool True if user is petowner type
     */
    public function isPetOwner() {
        $user = $this->requireAuth();
        return $user['user_type'] === 'petowner';
    }
    
    /**
     * Verify that authenticated user owns the specified pet
     * @param int $petId Pet ID to verify ownership
     * @return bool True if user owns the pet
     */
    public function verifyPetOwnership($petId) {
        // Owner ID is User ID now
        $userId = $this->getAuthenticatedUserId();
        
        $query = "SELECT id FROM pets WHERE id = :pet_id AND owner_id = :owner_id";
        $stmt = $this->db->prepare($query);
        $stmt->execute([
            'pet_id' => $petId,
            'owner_id' => $userId
        ]);
        
        return $stmt->fetch() !== false;
    }
    
    /**
     * Verify that authenticated user owns the specified clinic
     * @param int $clinicId Clinic ID to verify ownership
     * @return bool True if user owns the clinic
     */
    public function verifyClinicOwnership($clinicId) {
        $userId = $this->getAuthenticatedUserId();
        
        $query = "SELECT id FROM clinics WHERE id = :clinic_id AND user_id = :user_id";
        $stmt = $this->db->prepare($query);
        $stmt->execute([
            'clinic_id' => $clinicId,
            'user_id' => $userId
        ]);
        
        return $stmt->fetch() !== false;
    }
    
    /**
     * Optional auth - returns user if authenticated, null otherwise
     * @return array|null User data or null
     */
    public function optionalAuth() {
        $userId = $this->getAuthenticatedUserId();
        
        if (!$userId) {
            return null;
        }
        
        try {
            return $this->requireAuth();
        } catch (Exception $e) {
            return null;
        }
    }
}
?>
