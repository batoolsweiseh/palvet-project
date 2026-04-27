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
    
    // Begin transaction for safe deletion
    $db->beginTransaction();
    
    try {
        // Delete in order to respect foreign key constraints
        
        // 1. Delete dependent records (transactions, requests, reviews, etc.)
        $db->prepare("DELETE FROM adoption_requests WHERE requester_id = ?")->execute([$userId]);
        $db->prepare("DELETE FROM bookings WHERE user_id = ?")->execute([$userId]);
        // Appointments table does not exist, bookings is used instead
        $db->prepare("DELETE FROM cart_items WHERE user_id = ?")->execute([$userId]);
        $db->prepare("DELETE FROM product_reviews WHERE user_id = ?")->execute([$userId]);
        $db->prepare("DELETE FROM inventory_transactions WHERE performed_by = ?")->execute([$userId]);
        
        // Handle orders (cascade delete order items first usually, but check constraints)
        // If order_items has FK to orders, deleting orders might fail without cascade.
        // Let's assume standard cascade or delete items first if we knew the structure.
        // For now, try deleting orders directly (often set to cascade)
        $db->prepare("DELETE FROM orders WHERE user_id = ?")->execute([$userId]);
        
        // 2. Delete favorites & notifications
        $db->prepare("DELETE FROM favorites WHERE user_id = ?")->execute([$userId]);
        
        // 3. Get all pets owned by this user
        $petsStmt = $db->prepare("SELECT id FROM pets WHERE owner_id = ?");
        $petsStmt->execute([$userId]);
        $petIds = $petsStmt->fetchAll(PDO::FETCH_COLUMN);
        
        if (!empty($petIds)) {
            $placeholders = str_repeat('?,', count($petIds) - 1) . '?';
            
            // 4. Delete medical records for these pets - Table does not exist
            // $db->prepare("DELETE FROM medical_records WHERE pet_id IN ($placeholders)")->execute($petIds);
            
            // 5. Delete adoption entries for these pets
            $db->prepare("DELETE FROM adoption_pets WHERE pet_id IN ($placeholders)")->execute($petIds);
        }

        // Also delete from adoption_pets where this user is the owner (listing creator)
        $db->prepare("DELETE FROM adoption_pets WHERE owner_id = ?")->execute([$userId]);
        
        // Delete clinic profile if exists
        $db->prepare("DELETE FROM clinics WHERE user_id = ?")->execute([$userId]);
        
        // Delete notifications
        $db->prepare("DELETE FROM notifications WHERE user_id = ?")->execute([$userId]);

        // 6. Delete pets
        $db->prepare("DELETE FROM pets WHERE owner_id = ?")->execute([$userId]);
        
        // 7. Finally, delete user account
        $db->prepare("DELETE FROM users WHERE id = ?")->execute([$userId]);
        
        // Commit transaction
        $db->commit();
        
        Response::success(null, "تم حذف الحساب بنجاح");
        
    } catch (Exception $e) {
        // Rollback on error
        $db->rollBack();
        throw $e;
    }
    
} catch (Exception $e) {
    // Log the error for debugging
    error_log("Delete Account Error: " . $e->getMessage());
    Response::error("حدث خطأ أثناء حذف الحساب: " . $e->getMessage(), 500);
}
?>
