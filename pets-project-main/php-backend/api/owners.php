<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/database.php';
require_once 'controllers/OwnerController.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $controller = new OwnerController($db);

    $id = isset($_GET['id']) ? $_GET['id'] : null;
    $controller->processRequest($_SERVER['REQUEST_METHOD'], $id);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage()
    ]);
}
?>
