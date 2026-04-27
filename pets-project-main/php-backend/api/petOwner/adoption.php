<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/auth.php';

if (!function_exists('getallheaders')) {
    function getallheaders() {
        $headers = [];
        foreach ($_SERVER as $name => $value) {
            if (substr($name, 0, 5) == 'HTTP_') {
                $headers[str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))))] = $value;
            }
        }
        return $headers;
    }
}

// Helper function to get X-User-Id from various sources
function getUserId() {
    // Try getallheaders first
    $headers = getallheaders();
    if (isset($headers['X-User-Id'])) {
        return $headers['X-User-Id'];
    }
    
    // Try $_SERVER directly (Apache/nginx variations)
    if (isset($_SERVER['HTTP_X_USER_ID'])) {
        return $_SERVER['HTTP_X_USER_ID'];
    }
    
    // Try query parameter as fallback
    if (isset($_GET['user_id'])) {
        return $_GET['user_id'];
    }
    
    return null;
}

// Helper to format image URLs
function formatAdoptionImage($path) {
    if (!$path) return $path;
    if (strpos($path, 'http') === 0 || strpos($path, '//') === 0) return $path;
    if (strpos($path, '/pets-project/') === 0) return $path;
    
    $filename = basename($path);
    return '/pets-project/php-backend/uploads/pets/' . $filename;
}

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();
    $auth = new Auth();

    $action = $_GET['action'] ?? null;

    if ($action === 'submit_request' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['pet_id']) || !isset($input['requester_name']) || !isset($input['requester_phone'])) {
            http_response_code(400);
            echo json_encode(['message' => 'Missing required fields']);
            exit();
        }
        
        if (isset($input['user_id'])) {
             $checkStmt = $db->prepare("SELECT id FROM adoption_requests WHERE pet_id = :pet_id AND requester_id = :user_id AND status = 'pending'");
             $checkStmt->execute(['pet_id' => $input['pet_id'], 'user_id' => $input['user_id']]);
             if ($checkStmt->fetch()) {
                 http_response_code(409);
                 echo json_encode(['message' => 'You already have a pending request for this pet']);
                 exit();
             }
        }

        $db->beginTransaction();
        try {
            $query = "INSERT INTO adoption_requests (pet_id, requester_id, requester_name, requester_phone, requester_email, message, created_at)
                      VALUES (:pet_id, :requester_id, :requester_name, :requester_phone, :requester_email, :message, NOW())";
            $stmt = $db->prepare($query);
            $stmt->execute([
                'pet_id' => $input['pet_id'],
                'requester_id' => $input['user_id'] ?? null,
                'requester_name' => $input['requester_name'],
                'requester_phone' => $input['requester_phone'],
                'requester_email' => $input['requester_email'] ?? null,
                'message' => $input['message'] ?? null
            ]);
            
            $lastRequestId = $db->lastInsertId();

            $petQuery = "SELECT ap.owner_id, p.name FROM adoption_pets ap JOIN pets p ON ap.pet_id = p.id WHERE ap.id = :pet_id";
            $petStmt = $db->prepare($petQuery);
            $petStmt->execute(['pet_id' => $input['pet_id']]);
            $pet = $petStmt->fetch(PDO::FETCH_ASSOC);

            if ($pet && $pet['owner_id']) {
                $notifQuery = "INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at)
                               VALUES (:user_id, 'adoption_request', 'طلب تبني جديد', :message, :related_id, 0, NOW())";
                $db->prepare($notifQuery)->execute([
                    'user_id' => $pet['owner_id'],
                    'message' => "هناك طلب تبني جديد للحيوان: {$pet['name']} من {$input['requester_name']}",
                    'related_id' => $lastRequestId
                ]);
            }

            $db->commit();
            echo json_encode(['message' => 'Adoption request submitted successfully']);
        } catch (Exception $e) {
            $db->rollBack();
            throw $e;
        }
    }
    else if ($action === 'list_requests' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $userId = $auth->getAuthenticatedUserId();
        if (!$userId) { http_response_code(401); exit(); }

        $query = "SELECT ar.*, p.name as pet_name, p.species, p.image 
                  FROM adoption_requests ar
                  JOIN adoption_pets ap ON ar.pet_id = ap.id
                  JOIN pets p ON ap.pet_id = p.id
                  WHERE ap.owner_id = :owner_id
                  ORDER BY ar.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute(['owner_id' => $userId]);
        $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($requests as &$req) {
            if (isset($req['image'])) $req['image'] = formatAdoptionImage($req['image']);
        }
        
        echo json_encode($requests);
    }
    else if ($action === 'respond' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        if (!isset($input['request_id'], $input['status'], $input['owner_id'])) {
            http_response_code(400); exit();
        }

        $db->beginTransaction();
        try {
            $checkStmt = $db->prepare("SELECT ar.id, ar.requester_id, ap.owner_id, p.name as pet_name FROM adoption_requests ar JOIN adoption_pets ap ON ar.pet_id = ap.id JOIN pets p ON ap.pet_id = p.id WHERE ar.id = :id");
            $checkStmt->execute(['id' => $input['request_id']]);
            $request = $checkStmt->fetch(PDO::FETCH_ASSOC);

            if (!$request || $request['owner_id'] != $input['owner_id']) {
                http_response_code(403); exit();
            }

            $dbStatus = ($input['status'] === 'accepted') ? 'approved' : 'rejected';
            $db->prepare("UPDATE adoption_requests SET status = :status, owner_response = :response WHERE id = :id")->execute([
                'status' => $dbStatus,
                'response' => $input['response_message'] ?? null,
                'id' => $input['request_id']
            ]);

            if ($input['status'] === 'accepted') {
                $pidStmt = $db->prepare("SELECT pet_id, requester_id FROM adoption_requests WHERE id = :id");
                $pidStmt->execute(['id' => $input['request_id']]);
                $reqData = $pidStmt->fetch(PDO::FETCH_ASSOC);
                $petId = $reqData['pet_id'];
                $newOwnerId = $reqData['requester_id'];

                // 1. Mark adoption listing as adopted
                $db->prepare("UPDATE adoption_pets SET status = 'adopted' WHERE id = :pid")->execute(['pid' => $petId]);
                
                // 2. Transfer ownership in pets table
                // This moves the pet from the current owner's list to the new owner's (requester's) list
                // And marks it as adopted (no longer available for adoption)
                $transferQuery = "UPDATE pets 
                                  SET owner_id = :new_owner_id, 
                                      adoption_status = 'adopted', 
                                      is_for_adoption = 0 
                                  WHERE id = (SELECT pet_id FROM adoption_pets WHERE id = :pid)";
                $db->prepare($transferQuery)->execute([
                    'new_owner_id' => $newOwnerId,
                    'pid' => $petId
                ]);

                // 3. Reject all other pending requests for this pet
                $db->prepare("UPDATE adoption_requests SET status = 'rejected', owner_response = 'The pet was adopted by another family.' WHERE pet_id = :pid AND id != :rid AND status = 'pending'")->execute(['pid' => $petId, 'rid' => $input['request_id']]);
            }

            if ($request['requester_id']) {
                $statusText = ($input['status'] === 'accepted') ? 'قبول' : 'رفض';
                $message = "قام المالك بالرد على طلب التبني لـ {$request['pet_name']}. \nالرسالة: " . ($input['response_message'] ?? 'لا توجد رسالة');
                $db->prepare("INSERT INTO notifications (user_id, type, title, message, related_id, is_read, created_at) VALUES (:uid, 'adoption_response', :title, :msg, :rid, 0, NOW())")->execute([
                    'uid' => $request['requester_id'],
                    'title' => "تم $statusText طلب التبني",
                    'msg' => $message,
                    'rid' => $input['request_id']
                ]);
            }
            $db->commit();
            echo json_encode(['message' => 'Response submitted successfully']);
        } catch (Exception $e) { $db->rollBack(); throw $e; }
    }
    else if ($action === 'delete_request' && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $userId = $auth->getAuthenticatedUserId();
        if (!$userId) { http_response_code(401); exit(); }
        
        $requestId = $_GET['id'] ?? null;
        if (!$requestId) {
            http_response_code(400); echo json_encode(['message' => 'Request ID required']); exit();
        }

        // Verify request belongs to the user (requester)
        // Only DELETE if pending? Or allow deleting history? 
        // User asked to "Activate delete button", which implies it should work.
        // Assuming deletion is fine if user is the requester.
        $stmt = $db->prepare("DELETE FROM adoption_requests WHERE id = :id AND requester_id = :uid");
        $stmt->execute(['id' => $requestId, 'uid' => $userId]);

        if ($stmt->rowCount() > 0) {
            echo json_encode(['message' => 'Request deleted successfully']);
        } else {
            // Either not found, or not owned by user
            http_response_code(404);
            echo json_encode(['message' => 'Request not found or unauthorized']);
        }
    }
    else if ($action === 'list_my_applications' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $userId = $auth->getAuthenticatedUserId();
        if (!$userId) { http_response_code(401); exit(); }

        $query = "SELECT ar.*, p.name as pet_name, p.species, p.image FROM adoption_requests ar JOIN adoption_pets ap ON ar.pet_id = ap.id JOIN pets p ON ap.pet_id = p.id WHERE ar.requester_id = :uid ORDER BY ar.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute(['uid' => $userId]);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
    else if (!$action && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $page = max(1, (int)($_GET['page'] ?? 1));
        $per_page = min(100, max(1, (int)($_GET['per_page'] ?? 20)));
        $offset = ($page - 1) * $per_page;

        $type = $_GET['type'] ?? null;
        $location = $_GET['location'] ?? null;
        $gender = $_GET['gender'] ?? null;
        $vaccinated = isset($_GET['vaccinated']) && $_GET['vaccinated'] === 'true';

        $auth = new Auth();
        $currentUserId = $auth->getAuthenticatedUserId();
        
        $baseQuery = " FROM adoption_pets ap JOIN pets p ON ap.pet_id = p.id LEFT JOIN users u ON p.owner_id = u.id WHERE p.adoption_status = 'available' AND p.is_for_adoption = 1 AND ap.status = 'available'";
        $params = [];

        if ($currentUserId) {
            $baseQuery .= " AND p.owner_id != :current_user_id";
            $params['current_user_id'] = $currentUserId;
        }

        if ($type && $type !== 'all') { 
            $baseQuery .= " AND p.species = :pet_type"; 
            $params['pet_type'] = $type; 
        }
        
        if ($location && $location !== 'all') {
            $cityMap = ['nablus' => ['nablus', 'نابلس'], 'ramallah' => ['ramallah', 'رام الله'], 'hebron' => ['hebron', 'الخليل']];
            $searchTerms = $cityMap[strtolower($location)] ?? [$location];
            $locClauses = [];
            $li = 0;
            foreach ($searchTerms as $term) { 
                $pName = "l_" . $li++;
                // Use separate placeholders for city and address to be safe with some PDO versions
                $pName1 = $pName . "c";
                $pName2 = $pName . "a";
                $locClauses[] = "(u.city LIKE :$pName1 OR u.address LIKE :$pName2)"; 
                $params[$pName1] = "%$term%"; 
                $params[$pName2] = "%$term%"; 
            }
            $baseQuery .= " AND (" . implode(' OR ', $locClauses) . ")";
        }
        
        if ($gender && $gender !== 'all') {
            $terms = ($gender === 'male') ? ['male', 'ذكر'] : ['female', 'أنثى'];
            $gClauses = [];
            $gi = 0;
            foreach ($terms as $term) { 
                $pName = "g_" . $gi++;
                $gClauses[] = "p.gender = :$pName"; 
                $params[$pName] = $term; 
            }
            $baseQuery .= " AND (" . implode(' OR ', $gClauses) . ")";
        }
        
        if ($vaccinated) { $baseQuery .= " AND p.vaccinated = 1"; }

        // Count
        $countStmt = $db->prepare("SELECT COUNT(*) as total $baseQuery");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Fetch
        $stmt = $db->prepare("SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at, u.city, u.address, u.full_name as owner_name $baseQuery ORDER BY ap.created_at DESC LIMIT :limit OFFSET :offset");
        foreach ($params as $k => $v) { $stmt->bindValue(":$k", $v); }
        $stmt->bindValue(':limit', $per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $pets = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $mapped = array_map(function($pet) {
            return [
                'id' => $pet['id'],
                'adoption_id' => $pet['adoption_id'],
                'name' => $pet['name'],
                'type' => $pet['species'],
                'breed' => $pet['breed'],
                'age' => $pet['age'],
                'gender' => ($pet['gender'] === 'male' || $pet['gender'] === 'ذكر') ? 'ذكر' : 'أنثى',
                'image' => formatAdoptionImage($pet['image']),
                'description' => $pet['distinguishing_marks'],
                'location' => $pet['city'] ?? $pet['address'] ?? 'غير محدد',
                'contact_phone' => $pet['contact_phone'] ?? '',
                'vaccinated' => $pet['vaccinated'] ?? 0,
                'owner_name' => $pet['owner_name'] ?? 'غير معروف'
            ];
        }, $pets);

        echo json_encode(['data' => $mapped, 'meta' => ['total' => $total, 'page' => $page, 'per_page' => $per_page]]);
    }
    else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        if (!isset($input['name'], $input['type'], $input['contact_phone'])) { http_response_code(400); exit(); }

        $db->beginTransaction();
        try {
            $ownerId = $input['user_id'] ?? null;
            $petQuery = "INSERT INTO pets (owner_id, name, species, breed, age, gender, distinguishing_marks, image, contact_phone, adoption_status, is_for_adoption) VALUES (:oid, :name, :spec, :breed, :age, :gen, :desc, :img, :phone, 'available', 1)";
            $stmt = $db->prepare($petQuery);
            $stmt->execute(['oid' => $ownerId, 'name' => $input['name'], 'spec' => $input['type'], 'breed' => $input['breed'] ?? null, 'age' => $input['age'] ?? null, 'gen' => $input['gender'], 'desc' => $input['description'] ?? null, 'img' => $input['image'] ?? null, 'phone' => $input['contact_phone']]);
            $petId = $db->lastInsertId();
            $db->prepare("INSERT INTO adoption_pets (owner_id, pet_id, location, created_at) VALUES (:oid, :pid, :loc, NOW())")->execute(['oid' => $ownerId, 'pid' => $petId, 'loc' => $input['location'] ?? null]);
            $db->commit();
            echo json_encode(['message' => 'Pet listed successfully', 'id' => $petId]);
        } catch (Exception $e) { $db->rollBack(); throw $e; }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["message" => "Error processing request", "error" => $e->getMessage()]);
}
