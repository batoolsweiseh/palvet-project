<?php
require_once __DIR__ . '/../utils/cors.php';
handleCors();

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    
    // Require authentication
    $user = $auth->requireAuth();
    $userId = $user['id'];
    
    // Get request data
    $data = json_decode(file_get_contents("php://input"));
    
    // Validate required fields
    if (!isset($data->current_password) || !isset($data->new_password) || !isset($data->confirm_password)) {
        Response::badRequest("جميع الحقول مطلوبة");
    }
    
    // Validate new password matches confirmation
    if ($data->new_password !== $data->confirm_password) {
        Response::validationError(['confirm_password' => 'كلمات المرور الجديدة غير متطابقة']);
    }
    
    // Validate password strength (minimum 8 characters)
    if (strlen($data->new_password) < 8) {
        Response::validationError(['new_password' => 'كلمة المرور يجب أن تكون 8 أحرف على الأقل']);
    }
    
    // Validate new password is different from current
    if ($data->current_password === $data->new_password) {
        Response::validationError(['new_password' => 'كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية']);
    }
    
    // Get current password hash from database
    $query = "SELECT password_hash FROM users WHERE id = :user_id";
    $stmt = $db->prepare($query);
    $stmt->execute(['user_id' => $userId]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$result) {
        Response::error("المستخدم غير موجود", 404);
    }
    
    // Verify current password
    if (!password_verify($data->current_password, $result['password_hash'])) {
        Response::validationError(['current_password' => 'كلمة المرور الحالية غير صحيحة']);
    }
    
    // Hash new password
    $newPasswordHash = password_hash($data->new_password, PASSWORD_BCRYPT);
    
    // Update password in database
    $updateQuery = "UPDATE users SET password_hash = :password_hash WHERE id = :user_id";
    $updateStmt = $db->prepare($updateQuery);
    $updateStmt->execute([
        'password_hash' => $newPasswordHash,
        'user_id' => $userId
    ]);
    
    Response::success(null, "تم تغيير كلمة المرور بنجاح");
    
} catch (Exception $e) {
    Response::error("حدث خطأ أثناء تغيير كلمة المرور: " . $e->getMessage(), 500);
}
?>
