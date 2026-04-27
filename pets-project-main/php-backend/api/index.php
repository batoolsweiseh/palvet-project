<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

// Enable Error Logging
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../php_errors.log');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once 'config/database.php';
include_once 'controllers/PetController.php';
include_once 'controllers/MedicalController.php';
include_once 'controllers/OwnerController.php';

$database = new Database("veterinary_clinics");
$db = $database->getConnection();

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = explode('/', $uri);

// Assuming URL structure: /pets-project-backend/api/resource/id
// Adjust based on actual folder depth. 
// If placed in htdocs/pets-project-backend/api/index.php
// $uri[0] = empty
// $uri[1] = pets-project-backend
// $uri[2] = api
// $uri[3] = resource (pets, owners, medical-records)
// $uri[4] = id (optional)

// Let's find 'api' and take the next segment
$apiIndex = array_search('api', $uri);
if ($apiIndex === false || !isset($uri[$apiIndex + 1])) {
    http_response_code(404);
    echo json_encode(array("message" => "Resource not found."));
    exit();
}

$resource = $uri[$apiIndex + 1];
$id = isset($uri[$apiIndex + 2]) ? $uri[$apiIndex + 2] : null;

$requestMethod = $_SERVER["REQUEST_METHOD"];

switch ($resource) {
    case 'pets':
        $controller = new PetController($db);
        $controller->processRequest($requestMethod, $id);
        break;
    case 'medical-records':
        $controller = new MedicalController($db);
        $controller->processRequest($requestMethod, $id);
        break;
    case 'owners':
        $controller = new OwnerController($db);
        $controller->processRequest($requestMethod, $id);
        break;
    default:
        http_response_code(404);
        echo json_encode(array("message" => "Resource not found."));
        break;
}
?>
