<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // --- GET: Fetch notifications for a user ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $userId = $_GET['user_id'] ?? null;

        if (!$userId) {
            http_response_code(400);
            echo json_encode(['message' => 'User ID is required']);
            exit();
        }

        $query = "SELECT * FROM notifications WHERE user_id = :user_id ORDER BY created_at DESC LIMIT 50";
        $stmt = $db->prepare($query);
        $stmt->execute(['user_id' => $userId]);
        $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Count unread
        $countQuery = "SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = :user_id AND is_read = 0";
        $countStmt = $db->prepare($countQuery);
        $countStmt->execute(['user_id' => $userId]);
        $unreadCount = $countStmt->fetch(PDO::FETCH_ASSOC)['unread_count'];

        echo json_encode([
            'notifications' => $notifications,
            'unread_count' => $unreadCount
        ]);
    }

    // --- PUT: Mark notification as read ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $input = json_decode(file_get_contents('php://input'), true);
        $notifId = $input['id'] ?? null;
        $markAllRead = $input['mark_all_read'] ?? false;
        $userId = $input['user_id'] ?? null;

        if ($markAllRead && $userId) {
            $query = "UPDATE notifications SET is_read = 1 WHERE user_id = :user_id";
            $stmt = $db->prepare($query);
            $stmt->execute(['user_id' => $userId]);
            echo json_encode(['success' => true, 'message' => 'All notifications marked as read']);
        } else if ($notifId) {
            $query = "UPDATE notifications SET is_read = 1 WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->execute(['id' => $notifId]);
            echo json_encode(['success' => true, 'message' => 'Notification marked as read']);
        } else {
            http_response_code(400);
            echo json_encode(['message' => 'Invalid input']);
        }
    }

    // --- DELETE: Remove notification ---
    else if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $notifId = $_GET['id'] ?? null;
        $userId = $_GET['user_id'] ?? null;
        $deleteAll = isset($_GET['all']) && $_GET['all'] === 'true';

        if ($deleteAll && $userId) {
            $query = "DELETE FROM notifications WHERE user_id = :user_id";
            $stmt = $db->prepare($query);
            $stmt->execute(['user_id' => $userId]);
            echo json_encode(['success' => true, 'message' => 'All notifications deleted']);
        } else if ($notifId) {
            $query = "DELETE FROM notifications WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->execute(['id' => $notifId]);
            echo json_encode(['success' => true, 'message' => 'Notification deleted']);
        } else {
            http_response_code(400);
            echo json_encode(['message' => 'Invalid input for deletion']);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
