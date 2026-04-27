<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With, X-User-Id");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../utils/auth.php';
require_once __DIR__ . '/../utils/response.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    // Authenticate user and get their pet owner profile
    $auth = new Auth();
    $request_user_id = $auth->getAuthenticatedUserId();
    $owner = $auth->getUserOwnerRecord(); // This handles 401/404 errors automatically
    $owner_id = $owner['id'];
    
    // Helper function to get owner's location for adoption listings
    function getOwnerLocation($db, $owner_id, $user_id) {
        // Priority: city field > address > fallback
        // Note: owner_id is now same as user_id in our simplified schema
        $query = "SELECT city, address FROM users WHERE id = :owner_id";
        $stmt = $db->prepare($query);
        $stmt->execute(['owner_id' => $owner_id]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($result) {
            // Prefer city field (cleaner, shorter)
            if (!empty($result['city'])) {
                return substr(trim($result['city']), 0, 100);
            }
            
            // Fallback to address if city is empty
            if (!empty($result['address'])) {
                $address = trim($result['address']);
                return substr($address, 0, 100);
            }
        }
        
        // Final fallback: return generic location
        return 'غير محدد';
    }

    
    // Helper function to format image URL
    function formatPetImage($pet) {
        if (isset($pet['image']) && !empty($pet['image'])) {
            // If it's already a full URL, return as is
            if (strpos($pet['image'], 'http') === 0 || strpos($pet['image'], '//') === 0) {
                return $pet;
            }
            // If it starts with /pets-project/, return as is
            if (strpos($pet['image'], '/pets-project/') === 0) {
                return $pet;
            }
            // Ensure path starts with /uploads/pets/ then prepend project root
            $filename = basename($pet['image']);
            $pet['image'] = '/pets-project/php-backend/uploads/pets/' . $filename;
        }
        return $pet;
    }

    // --- GET: fetch pets ---
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $pet_id = $_GET['id'] ?? null;

        // If specific pet ID is requested
        if ($pet_id) {
            $query = "SELECT * FROM pets WHERE id = :id AND owner_id = :owner_id";
            $stmt = $db->prepare($query);
            $stmt->execute([
                'id' => $pet_id,
                'owner_id' => $owner_id
            ]);
            $pet = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($pet) {
                echo json_encode(formatPetImage($pet));
            } else {
                http_response_code(404);
                echo json_encode(['message' => 'Pet not found']);
            }
        } else {
            // Get and validate pagination params
            $page = max(1, (int)($_GET['page'] ?? 1));
            $per_page = min(100, max(1, (int)($_GET['per_page'] ?? 20)));
            $offset = ($page - 1) * $per_page;

            // Get total count for pagination
            $countQuery = "SELECT COUNT(*) as total FROM pets WHERE owner_id = :owner_id";
            $countStmt = $db->prepare($countQuery);
            $countStmt->execute(['owner_id' => $owner_id]);
            $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'] ?? 0;

            // Fetch pets with pagination
            $query = "SELECT * FROM pets WHERE owner_id = :owner_id ORDER BY id DESC LIMIT :limit OFFSET :offset";
            $stmt = $db->prepare($query);
            $stmt->bindValue(':owner_id', $owner_id, PDO::PARAM_INT);
            $stmt->bindValue(':limit', $per_page, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
            $pets = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Format image URLs for all pets
            $pets = array_map('formatPetImage', $pets);

            // Return with pagination metadata
            echo json_encode([
                'data' => $pets,
                'meta' => [
                    'page' => $page,
                    'per_page' => $per_page,
                    'total' => (int)$total,
                    'total_pages' => ceil($total / $per_page)
                ]
            ]);
        }
    }

    // --- POST: create new pet ---
    else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['name']) || !isset($input['species'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: Name and Species are required']);
            exit();
        }

        // Generate unique ID using timestamp
        $newId = number_format(microtime(true) * 1000, 0, '', '');

        // Calculate age_years and age_months from age decimal
        $age = $input['age'] ?? 0;
        $age_years = floor($age);
        $age_months = round(($age - $age_years) * 12);

        $query = "INSERT INTO pets (
            id, owner_id, name, species, breed, age, gender, weight, 
            image, color, microchip_id, blood_type, distinguishing_marks, added_date,
            is_for_adoption, adoption_status, contact_phone, vaccinated, last_checkup_date
        ) VALUES (
            :id, :owner_id, :name, :species, :breed, :age, :gender, :weight,
            :image, :color, :microchip_id, :blood_type, :distinguishing_marks, :added_date,
            :is_for_adoption, :adoption_status, :contact_phone, :vaccinated, :last_checkup_date
        )";

        $stmt = $db->prepare($query);

        $stmt->execute([
            'id' => $newId,
            'owner_id' => $owner_id,
            'name' => $input['name'],
            'species' => $input['species'] ?? 'dog',
            'breed' => $input['breed'] ?? null,
            'age' => $age,
            'gender' => $input['gender'] ?? 'male',
            'weight' => $input['weight'] ?? null,
            'image' => $input['image'] ?? null,
            'color' => $input['color'] ?? null,
            'microchip_id' => $input['microchip_number'] ?? null,
            'blood_type' => $input['blood_type'] ?? null,
            'distinguishing_marks' => $input['notes'] ?? null,
            'added_date' => $input['added_date'] ?? date('Y-m-d'),
            'is_for_adoption' => isset($input['is_for_adoption']) ? ((bool)$input['is_for_adoption'] ? 1 : 0) : 0,
            'adoption_status' => $input['adoption_status'] ?? 'available',
            'contact_phone' => $input['contact_phone'] ?? null,
            'vaccinated' => isset($input['vaccinated']) ? ((bool)$input['vaccinated'] ? 1 : 0) : 0,
            'last_checkup_date' => $input['last_checkup_date'] ?? null
        ]);

        // Return the created pet
        $stmt = $db->prepare("SELECT * FROM pets WHERE id = ?");
        $stmt->execute([$newId]);
        $newPet = $stmt->fetch(PDO::FETCH_ASSOC);

        // --- SYNC: Insert into adoption_pets if is_for_adoption is true ---
        if (isset($input['is_for_adoption']) && (bool)$input['is_for_adoption']) {
            try {
                // Check if already exists to avoid duplicates (though pet_id should be unique or PK logic)
                $checkStmt = $db->prepare("SELECT id FROM adoption_pets WHERE pet_id = ?");
                $checkStmt->execute([$newId]);
                
                if ($checkStmt->rowCount() == 0) {
                    $syncQuery = "INSERT INTO adoption_pets (pet_id, owner_id, created_at) VALUES (:pet_id, :owner_id, NOW())";
                    $syncStmt = $db->prepare($syncQuery);
                    $syncStmt->execute([
                        'pet_id' => $newId,
                        'owner_id' => $request_user_id
                    ]);
                }
            } catch (Exception $e) {
                error_log("Failed to sync new pet to adoption_pets: " . $e->getMessage());
            }
        }

        http_response_code(201);
        echo json_encode(formatPetImage($newPet));
    }

    // --- PUT: update pet ---
    else if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!isset($input['id'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: ID is required']);
            exit();
        }

        // Verify pet belongs to current owner
        $checkQuery = "SELECT id FROM pets WHERE id = :id AND owner_id = :owner_id";
        $checkStmt = $db->prepare($checkQuery);
        $checkStmt->execute([
            'id' => $input['id'],
            'owner_id' => $owner_id
        ]);

        if (!$checkStmt->fetch()) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized: This pet does not belong to you']);
            exit();
        }

        // Calculate age_years and age_months from age decimal
        $age = $input['age'] ?? 0;
        $age_years = floor($age);
        $age_months = round(($age - $age_years) * 12);

        $query = "UPDATE pets SET 
            name = :name,
            species = :species,
            breed = :breed,
            age = :age,
            gender = :gender,
            weight = :weight,
            image = :image,
            color = :color,
            microchip_id = :microchip_id,
            blood_type = :blood_type,
            distinguishing_marks = :distinguishing_marks,
            added_date = :added_date,
            is_for_adoption = :is_for_adoption,
            adoption_status = :adoption_status,
            contact_phone = :contact_phone,
            vaccinated = :vaccinated,
            last_checkup_date = :last_checkup_date
            WHERE id = :id AND owner_id = :owner_id";

        $stmt = $db->prepare($query);

        $stmt->execute([
            'id' => $input['id'],
            'owner_id' => $owner_id,
            'name' => $input['name'],
            'species' => $input['species'] ?? 'dog',
            'breed' => $input['breed'] ?? null,
            'age' => $age,
            'gender' => $input['gender'] ?? 'male',
            'weight' => $input['weight'] ?? null,
            'image' => $input['image'] ?? null,
            'color' => $input['color'] ?? null,
            'microchip_id' => $input['microchip_number'] ?? null,
            'blood_type' => $input['blood_type'] ?? null,
            'distinguishing_marks' => $input['notes'] ?? null,
            'added_date' => $input['added_date'] ?? null,
            'is_for_adoption' => isset($input['is_for_adoption']) ? ((bool)$input['is_for_adoption'] ? 1 : 0) : 0,
            'adoption_status' => $input['adoption_status'] ?? 'available',
            'contact_phone' => $input['contact_phone'] ?? null,
            'vaccinated' => isset($input['vaccinated']) ? ((bool)$input['vaccinated'] ? 1 : 0) : 0,
            'last_checkup_date' => $input['last_checkup_date'] ?? null
        ]);

        // --- SYNC: Update or Delete from adoption_pets based on is_for_adoption ---
        // --- SYNC: Update or Delete from adoption_pets based on is_for_adoption ---
        try {
            if (isset($input['is_for_adoption']) && (bool)$input['is_for_adoption']) {
                // Check if exists
                $checkAdoption = $db->prepare("SELECT id FROM adoption_pets WHERE pet_id = ?");
                $checkAdoption->execute([$input['id']]);
                
                if ($checkAdoption->rowCount() == 0) {
                    // Start Adoption: Insert validation link
                    $insertAdoption = $db->prepare("INSERT INTO adoption_pets (pet_id, owner_id, created_at) VALUES (:pet_id, :owner_id, NOW())");
                    $insertAdoption->execute([
                        'pet_id' => $input['id'],
                        'owner_id' => $request_user_id
                    ]);
                }
                // No need to update details, as they are fetched from 'pets' table via JOIN
            } else {
                // If is_for_adoption is explicitly false, remove from adoption table
                if (isset($input['is_for_adoption'])) {
                    $deleteAdoption = $db->prepare("DELETE FROM adoption_pets WHERE pet_id = ?");
                    $deleteAdoption->execute([$input['id']]);
                }
            }
        } catch (Exception $e) {
            error_log("Failed to sync updated pet to adoption_pets: " . $e->getMessage());
        }

        // Return the updated pet
        $stmt = $db->prepare("SELECT * FROM pets WHERE id = ?");
        $stmt->execute([$input['id']]);
        $updatedPet = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode(formatPetImage($updatedPet));
    }

    // --- DELETE: remove a pet ---
    else if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Read ID from query parameters (sent by api.delete)
        $id = $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(422);
            echo json_encode(['message' => 'ID is required']);
            exit();
        }

        // Verify pet belongs to current owner before deleting
        $checkQuery = "SELECT id FROM pets WHERE id = :id AND owner_id = :owner_id";
        $checkStmt = $db->prepare($checkQuery);
        $checkStmt->execute([
            'id' => $id,
            'owner_id' => $owner_id
        ]);

        if (!$checkStmt->fetch()) {
            http_response_code(403);
            echo json_encode(['message' => 'Unauthorized: This pet does not belong to you']);
            exit();
        }

        // --- SYNC: Delete from adoption_pets first ---
        try {
            $syncDelete = $db->prepare("DELETE FROM adoption_pets WHERE pet_id = ?");
            $syncDelete->execute([$id]);
        } catch (Exception $e) {
             error_log("Failed to remove pet from adoption_pets during delete: " . $e->getMessage());
        }

        // Delete the pet from database
        $stmt = $db->prepare("DELETE FROM pets WHERE id = :id AND owner_id = :owner_id");
        
        if ($stmt->execute(['id' => $id, 'owner_id' => $owner_id])) {
            echo json_encode(['message' => 'Pet deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['message' => 'Failed to delete pet']);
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
?>
