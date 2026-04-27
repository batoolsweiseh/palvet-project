<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';
require_once '../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // --- GET: fetch clinics ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Get query parameters
        $city = $_GET['city'] ?? null;
        $is_emergency = $_GET['is_emergency'] ?? null;
        $is_24_hours = $_GET['is_24_hours'] ?? null;
        $min_rating = $_GET['min_rating'] ?? null;
        $clinic_id = $_GET['id'] ?? null;

        // If specific clinic ID is requested
        if ($clinic_id) {
            $query = "SELECT c.*, 
                      (SELECT COUNT(*) FROM clinic_services WHERE clinic_id = c.id) as services_count,
                      (SELECT COUNT(*) FROM veterinarians WHERE clinic_id = c.id) as vets_count
                      FROM clinics c 
                      WHERE c.id = :id";
            $stmt = $db->prepare($query);
            $stmt->execute(['id' => $clinic_id]);
            $clinic = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($clinic) {
                // Get services
                $servicesQuery = "SELECT id, service_name as name, service_name_en as name_en, description, price, image FROM clinic_services WHERE clinic_id = :clinic_id";
                $servicesStmt = $db->prepare($servicesQuery);
                $servicesStmt->execute(['clinic_id' => $clinic_id]);
                $clinic['services'] = $servicesStmt->fetchAll(PDO::FETCH_ASSOC);

                // Get veterinarians
                $vetsQuery = "SELECT id, clinic_id, name, specialization as role, specialization, specialization_en, experience_years, bio, image, phone, email FROM veterinarians WHERE clinic_id = :clinic_id";
                $vetsStmt = $db->prepare($vetsQuery);
                $vetsStmt->execute(['clinic_id' => $clinic_id]);
                $clinic['veterinarians'] = $vetsStmt->fetchAll(PDO::FETCH_ASSOC);

                // Get hours
                $hoursQuery = "SELECT day_of_week, open_time, close_time, (CASE WHEN is_closed = 1 THEN 0 ELSE 1 END) as is_open FROM clinic_hours WHERE clinic_id = :clinic_id ORDER BY day_of_week";
                $hoursStmt = $db->prepare($hoursQuery);
                $hoursStmt->execute(['clinic_id' => $clinic_id]);
                $clinic['hours'] = $hoursStmt->fetchAll(PDO::FETCH_ASSOC);

                // Get reviews
                $reviewsQuery = "SELECT * FROM clinic_reviews WHERE clinic_id = :clinic_id ORDER BY created_at DESC LIMIT 10";
                $reviewsStmt = $db->prepare($reviewsQuery);
                $reviewsStmt->execute(['clinic_id' => $clinic_id]);
                $clinic['reviews'] = $reviewsStmt->fetchAll(PDO::FETCH_ASSOC);

                echo json_encode([
                    'success' => true,
                    'data' => $clinic
                ]);
            } else {
                Response::notFound('Clinic not found');
            }
        } else {
            // Get and validate pagination params
            $page = max(1, (int)($_GET['page'] ?? 1));
            $per_page = min(100, max(1, (int)($_GET['per_page'] ?? 20)));
            $offset = ($page - 1) * $per_page;

            // Build query with filters
            $query = "SELECT c.*, 
                      (SELECT COUNT(*) FROM clinic_services WHERE clinic_id = c.id) as services_count,
                      (SELECT COUNT(*) FROM veterinarians WHERE clinic_id = c.id) as vets_count
                      FROM clinics c WHERE 1=1";
            $params = [];

            if ($city) {
                $query .= " AND c.city = :city";
                $params['city'] = $city;
            }

            if ($is_emergency !== null) {
                $query .= " AND c.is_emergency = :is_emergency";
                $params['is_emergency'] = $is_emergency == 'true' ? 1 : 0;
            }

            if ($is_24_hours !== null) {
                $query .= " AND c.is_24_hours = :is_24_hours";
                $params['is_24_hours'] = $is_24_hours == 'true' ? 1 : 0;
            }

            if ($min_rating) {
                $query .= " AND c.rating >= :min_rating";
                $params['min_rating'] = $min_rating;
            }

            // Get total count for pagination (before ORDER BY and LIMIT)
            $countQuery = preg_replace('/SELECT c\.\*,.*FROM/', 'SELECT COUNT(*) as total FROM', $query);
            $countStmt = $db->prepare($countQuery);
            $countStmt->execute($params);
            $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'] ?? 0;

            // Add sorting and pagination
            $query .= " ORDER BY c.rating DESC, c.total_reviews DESC";
            $query .= " LIMIT :limit OFFSET :offset";

            $stmt = $db->prepare($query);
            foreach ($params as $key => $value) {
                $stmt->bindValue(":$key", $value);
            }
            $stmt->bindValue(':limit', $per_page, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            
            $stmt->execute();
            $clinics = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Fetch services and hours for each clinic
            foreach ($clinics as &$clinic) {
                // Services
                $servicesQuery = "SELECT service_name as name, service_name_en as name_en, price, description FROM clinic_services WHERE clinic_id = :clinic_id";
                $servicesStmt = $db->prepare($servicesQuery);
                $servicesStmt->execute(['clinic_id' => $clinic['id']]);
                $clinic['services'] = $servicesStmt->fetchAll(PDO::FETCH_ASSOC);

                // Hours
                $hoursQuery = "SELECT day_of_week, open_time, close_time, (CASE WHEN is_closed = 1 THEN 0 ELSE 1 END) as is_open FROM clinic_hours WHERE clinic_id = :clinic_id";
                $hoursStmt = $db->prepare($hoursQuery);
                $hoursStmt->execute(['clinic_id' => $clinic['id']]);
                $clinic['hours'] = $hoursStmt->fetchAll(PDO::FETCH_ASSOC);
            }

            // Return with pagination metadata
            Response::success($clinics, null, [
                'page' => $page,
                'per_page' => $per_page,
                'total' => (int)$total,
                'total_pages' => ceil($total / $per_page)
            ]);
        }
    }

    // --- POST: create new clinic ---
    else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['name']) || !isset($input['address']) || !isset($input['phone'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: Name, Address, and Phone are required']);
            exit();
        }

        $query = "INSERT INTO clinics (
            id, name, name_en, address, city, phone, email, website, 
            latitude, longitude, description, image, specialty, is_emergency, is_24_hours
        ) VALUES (
            :id, :name, :name_en, :address, :city, :phone, :email, :website,
            :latitude, :longitude, :description, :image, :specialty, :is_emergency, :is_24_hours
        )";

        $stmt = $db->prepare($query);
        $id = number_format(microtime(true) * 1000, 0, '', '');

        $stmt->execute([
            'id' => $id,
            'name' => $input['name'],
            'name_en' => $input['name_en'] ?? null,
            'address' => $input['address'],
            'city' => $input['city'] ?? null,
            'phone' => $input['phone'],
            'email' => $input['email'] ?? null,
            'website' => $input['website'] ?? null,
            'latitude' => $input['latitude'] ?? null,
            'longitude' => $input['longitude'] ?? null,
            'description' => $input['description'] ?? null,
            'image' => $input['image'] ?? null,
            'specialty' => $input['specialty'] ?? 'عيادة عامة',
            'is_emergency' => $input['is_emergency'] ?? 0,
            'is_24_hours' => $input['is_24_hours'] ?? 0
        ]);

        // Return the created clinic
        $stmt = $db->prepare("SELECT * FROM clinics WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    // --- PUT: update clinic ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['id'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: ID is required']);
            exit();
        }

        $query = "UPDATE clinics SET 
            name = :name,
            name_en = :name_en,
            address = :address,
            city = :city,
            phone = :phone,
            email = :email,
            website = :website,
            latitude = :latitude,
            longitude = :longitude,
            description = :description,
            image = :image,
            specialty = :specialty,
            is_emergency = :is_emergency,
            is_24_hours = :is_24_hours
            WHERE id = :id";

        $stmt = $db->prepare($query);

        $stmt->execute([
            'id' => $input['id'],
            'name' => $input['name'] ?? null,
            'name_en' => $input['name_en'] ?? null,
            'address' => $input['address'] ?? null,
            'city' => $input['city'] ?? null,
            'phone' => $input['phone'] ?? null,
            'email' => $input['email'] ?? null,
            'website' => $input['website'] ?? null,
            'latitude' => $input['latitude'] ?? null,
            'longitude' => $input['longitude'] ?? null,
            'description' => $input['description'] ?? null,
            'image' => $input['image'] ?? null,
            'specialty' => $input['specialty'] ?? 'عيادة عامة',
            'is_emergency' => $input['is_emergency'] ?? 0,
            'is_24_hours' => $input['is_24_hours'] ?? 0
        ]);

        // Return the updated clinic
        $stmt = $db->prepare("SELECT * FROM clinics WHERE id = ?");
        $stmt->execute([$input['id']]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    // --- DELETE: remove a clinic ---
    else if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        parse_str(file_get_contents("php://input"), $deleteVars);
        $id = $deleteVars['id'] ?? $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(422);
            echo json_encode(['message' => 'ID is required']);
            exit();
        }

        // Delete related records (CASCADE should handle this, but being explicit)
        $db->prepare("DELETE FROM clinic_services WHERE clinic_id = :id")->execute(['id' => $id]);
        $db->prepare("DELETE FROM veterinarians WHERE clinic_id = :id")->execute(['id' => $id]);
        $db->prepare("DELETE FROM clinic_hours WHERE clinic_id = :id")->execute(['id' => $id]);
        $db->prepare("DELETE FROM clinic_reviews WHERE clinic_id = :id")->execute(['id' => $id]);

        $stmt = $db->prepare("DELETE FROM clinics WHERE id = :id");
        
        if ($stmt->execute(['id' => $id])) {
            echo json_encode(['message' => 'Clinic deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['message' => 'Failed to delete clinic']);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "message" => "Error processing request",
        "error" => $e->getMessage(),
        "file" => $e->getFile(),
        "line" => $e->getLine()
    ]);
}
