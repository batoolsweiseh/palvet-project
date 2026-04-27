<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-User-Id');
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();
    $user = $auth->requireAuth();
    $userId = $user['id'];

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Fetch Notifications
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 20;
        $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
        $unreadOnly = isset($_GET['unread']) && $_GET['unread'] === 'true';

        $query = "SELECT * FROM notifications WHERE user_id = :uid";
        if ($unreadOnly) {
            $query .= " AND is_read = 0";
        }
        $query .= " ORDER BY created_at DESC LIMIT :limit OFFSET :offset";

        $stmt = $db->prepare($query);
        $stmt->bindParam(':uid', $userId);
        $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Count unread
        $countQuery = "SELECT COUNT(*) FROM notifications WHERE user_id = :uid AND is_read = 0";
        $stmtCount = $db->prepare($countQuery);
        $stmtCount->execute(['uid' => $userId]);
        $unreadCount = $stmtCount->fetchColumn();

        Response::success([
            'notifications' => $notifications,
            'unread_count' => $unreadCount
        ]);

    } elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Mark as Read
        $data = json_decode(file_get_contents("php://input"));
        
        if (isset($data->id)) {
            // Mark single
            $query = "UPDATE notifications SET is_read = 1 WHERE id = :id AND user_id = :uid";
            $stmt = $db->prepare($query);
            $stmt->execute(['id' => $data->id, 'uid' => $userId]);
        } elseif (isset($data->mark_all_read) && $data->mark_all_read === true) {
            // Mark all
            $query = "UPDATE notifications SET is_read = 1 WHERE user_id = :uid";
            $stmt = $db->prepare($query);
            $stmt->execute(['uid' => $userId]);
        } else {
            Response::badRequest("Notification ID or mark_all_read required");
        }

        Response::success(null, "Notifications updated");
    }

} catch (Exception $e) {
    Response::serverError("Error processing notifications", $e);
}
?>
