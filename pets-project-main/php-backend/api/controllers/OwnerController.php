<?php
class OwnerController {
    private $db;
    private $requestMethod;
    private $ownerId;

    public function __construct($db) {
        $this->db = $db;
    }

    public function processRequest($requestMethod, $ownerId) {
        $this->requestMethod = $requestMethod;
        $this->ownerId = $ownerId;

        switch ($requestMethod) {
            case 'GET':
                if ($ownerId) {
                    $this->getOwner($ownerId);
                } else {
                    $this->getAllOwners();
                }
                break;
            case 'POST':
                $this->createOwner();
                break;
            case 'PUT':
                $this->updateOwner($ownerId);
                break;
            case 'DELETE':
                $this->deleteOwner($ownerId);
                break;
            default:
                $this->notFoundResponse();
                break;
        }
    }

    private function getAllOwners() {
        $query = "SELECT * FROM owners";
        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($result);
        } catch (\PDOException $e) {
            exit($e->getMessage());
        }
    }

    private function getOwner($id) {
        $query = "SELECT * FROM owners WHERE id = ?";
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

    private function createOwner() {
        $input = (array) json_decode(file_get_contents('php://input'), TRUE);
        
        if (!isset($input['name']) || !isset($input['email'])) {
            http_response_code(422);
            echo json_encode(['message' => 'Invalid input']);
            return;
        }

        $query = "INSERT INTO owners (name, email, phone) VALUES (:name, :email, :phone)";

        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute([
                'name' => $input['name'],
                'email' => $input['email'],
                'phone' => $input['phone'] ?? null
            ]);
            
            $id = $this->db->lastInsertId();
            $this->getOwner($id);
        } catch (\PDOException $e) {
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function updateOwner($id) {
        $input = (array) json_decode(file_get_contents('php://input'), TRUE);
        
        $query = "UPDATE owners SET name = :name, email = :email, phone = :phone WHERE id = :id";

        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute([
                'id' => $id,
                'name' => $input['name'],
                'email' => $input['email'],
                'phone' => $input['phone'] ?? null
            ]);
            
            if ($stmt->rowCount() > 0) {
                $this->getOwner($id);
            } else {
                $this->getOwner($id);
            }
        } catch (\PDOException $e) {
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function deleteOwner($id) {
        $query = "DELETE FROM owners WHERE id = ?";
        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            if ($stmt->rowCount() > 0) {
                echo json_encode(['message' => 'Owner deleted successfully']);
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
        echo json_encode(['message' => 'Owner not found']);
    }
}
?>
