<?php
class PetController {
    private $db;
    private $requestMethod;
    private $petId;

    public function __construct($db) {
        $this->db = $db;
    }

    public function processRequest($requestMethod, $petId) {
        $this->requestMethod = $requestMethod;
        $this->petId = $petId;

        switch ($requestMethod) {
            case 'GET':
                if ($petId) {
                    $this->getPet($petId);
                } else {
                    $this->getAllPets();
                }
                break;
            case 'POST':
                $this->createPet();
                break;
            case 'PUT':
                $this->updatePet($petId);
                break;
            case 'DELETE':
                $this->deletePet($petId);
                break;
            default:
                $this->notFoundResponse();
                break;
        }
    }

    private function getAllPets() {
        $query = "SELECT * FROM pets ORDER BY added_date DESC";
        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($result);
        } catch (\PDOException $e) {
            exit($e->getMessage());
        }
    }

    private function getPet($id) {
        $query = "SELECT * FROM pets WHERE id = ?";
        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$result) {
                $this->notFoundResponse();
                return;
            }
            echo json_encode($result);
        } catch (\PDOException $e) {
            exit($e->getMessage());
        }
    }

    private function createPet() {
        $rawInput = file_get_contents('php://input');
        error_log("Raw Input: " . $rawInput);
        $input = (array) json_decode($rawInput, TRUE);
        
        // Basic validation
        if (!isset($input['name'])) {
            error_log("Validation Error: Name missing");
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input: Name is required']);
            return;
        }

        // Ensure Owner ID 1 exists (default owner)
        $ownerCheck = $this->db->prepare("SELECT id FROM owners WHERE id = 1");
        $ownerCheck->execute();
        if ($ownerCheck->rowCount() == 0) {
            $this->db->exec("INSERT INTO owners (id, name, email, phone) VALUES (1, 'Default Owner', 'default@example.com', '0000000000')");
        }

        $query = "INSERT INTO pets (
            id, owner_id, name, species, breed, age, gender, weight, image, added_date,
            microchip_id, blood_type, color, distinguishing_marks
        ) VALUES (
            :id, :owner_id, :name, :species, :breed, :age, :gender, :weight, :image, :added_date,
            :microchip_id, :blood_type, :color, :distinguishing_marks
        )";

        try {
            $stmt = $this->db->prepare($query);
            // Generate ID as string to avoid 32-bit integer overflow
            $id = number_format(microtime(true) * 1000, 0, '', '');
            
            $stmt->execute([
                'id' => $id,
                'owner_id' => 1, // Hardcoded for now as per previous logic
                'name' => $input['name'],
                'species' => $input['species'] ?? null,
                'breed' => $input['breed'] ?? null,
                'age' => $input['age'] ?? null,
                'gender' => $input['gender'] ?? null,
                'weight' => $input['weight'] ?? null,
                'image' => $input['image'] ?? null,
                'added_date' => date('Y/m/d'),
                'microchip_id' => $input['microchipId'] ?? null,
                'blood_type' => $input['bloodType'] ?? null,
                'color' => $input['color'] ?? null,
                'distinguishing_marks' => $input['distinguishingMarks'] ?? null
            ]);
            
            // Return the created pet
            $this->getPet($id);
        } catch (\PDOException $e) {
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function updatePet($id) {
        $input = (array) json_decode(file_get_contents('php://input'), TRUE);
        
        // We update all fields or just some. For simplicity, let's update mapped fields.
        $query = "UPDATE pets SET 
            name = :name, species = :species, breed = :breed, age = :age, 
            gender = :gender, weight = :weight, image = :image,
            microchip_id = :microchip_id, blood_type = :blood_type, 
            color = :color, distinguishing_marks = :distinguishing_marks
            WHERE id = :id";

        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute([
                'id' => $id,
                'name' => $input['name'],
                'species' => $input['species'] ?? null,
                'breed' => $input['breed'] ?? null,
                'age' => $input['age'] ?? null,
                'gender' => $input['gender'] ?? null,
                'weight' => $input['weight'] ?? null,
                'image' => $input['image'] ?? null,
                'microchip_id' => $input['microchipId'] ?? null,
                'blood_type' => $input['bloodType'] ?? null,
                'color' => $input['color'] ?? null,
                'distinguishing_marks' => $input['distinguishingMarks'] ?? null
            ]);
            
            if ($stmt->rowCount() > 0) {
                $this->getPet($id);
            } else {
                // Check if it exists but no changes made
                $this->getPet($id);
            }
        } catch (\PDOException $e) {
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function deletePet($id) {
        $query = "DELETE FROM pets WHERE id = ?";
        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            if ($stmt->rowCount() > 0) {
                echo json_encode(['message' => 'Pet deleted successfully']);
            } else {
                $this->notFoundResponse();
            }
        } catch (\PDOException $e) {
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function notFoundResponse() {
        http_response_code(404);
        echo json_encode(['message' => 'Pet not found']);
    }
}
?>
