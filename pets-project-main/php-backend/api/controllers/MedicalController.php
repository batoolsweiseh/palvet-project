<?php
class MedicalController {
    private $db;
    private $requestMethod;
    private $petId;

    public function __construct($db) {
        $this->db = $db;
    }

    public function processRequest($requestMethod, $petId) {
        $this->requestMethod = $requestMethod;
        $this->petId = $petId;

        if (!$petId) {
            http_response_code(400);
            echo json_encode(['message' => 'Pet ID is required']);
            return;
        }

        switch ($requestMethod) {
            case 'GET':
                $this->getRecord($petId);
                break;
            case 'POST':
                $this->saveRecord($petId);
                break;
            case 'DELETE':
                $this->deleteRecord($petId);
                break;
            default:
                http_response_code(404);
                echo json_encode(['message' => 'Not found']);
                break;
        }
    }

    private function getRecord($petId) {
        try {
            // Get Pet Basic Info
            $stmt = $this->db->prepare("SELECT * FROM pets WHERE id = ?");
            $stmt->execute([$petId]);
            $pet = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$pet) {
                // Return empty structure if pet not found or just created
                echo json_encode($this->formatMedicalRecord([], [], [], [], []));
                return;
            }

            // Get Related Data
            $conditions = $this->fetchAll("SELECT * FROM medical_conditions WHERE pet_id = ?", [$petId]);
            $allergies = $this->fetchAll("SELECT * FROM allergies WHERE pet_id = ?", [$petId]);
            $surgeries = $this->fetchAll("SELECT * FROM surgeries WHERE pet_id = ?", [$petId]);
            $vaccinations = $this->fetchAll("SELECT * FROM vaccinations WHERE pet_id = ?", [$petId]);

            // Map fields
            $mappedConditions = array_map(function($c) {
                return ['id' => $c['id'], 'name' => $c['name'], 'diagnosedDate' => $c['diagnosed_date']];
            }, $conditions);

            $mappedVaccinations = array_map(function($v) {
                return [
                    'id' => $v['id'], 'name' => $v['name'], 'date' => $v['date'], 
                    'nextDue' => $v['next_due'], 'vet' => $v['vet'], 'notes' => $v['notes']
                ];
            }, $vaccinations);

            echo json_encode($this->formatMedicalRecord($pet, $mappedConditions, $allergies, $surgeries, $mappedVaccinations));

        } catch (\PDOException $e) {
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function saveRecord($petId) {
        $input = (array) json_decode(file_get_contents('php://input'), TRUE);
        
        try {
            $this->db->beginTransaction();

            // 1. Update Basic Info
            if (isset($input['basicInfo'])) {
                $basic = $input['basicInfo'];
                $stmt = $this->db->prepare("UPDATE pets SET 
                    microchip_id = ?, blood_type = ?, weight = ?, color = ?, distinguishing_marks = ?
                    WHERE id = ?");
                $stmt->execute([
                    $basic['microchipId'] ?? null, $basic['bloodType'] ?? null, $basic['weight'] ?? null,
                    $basic['color'] ?? null, $basic['distinguishingMarks'] ?? null, $petId
                ]);
            }

            // 2. Update Medical History
            if (isset($input['medicalHistory'])) {
                $history = $input['medicalHistory'];
                
                // Conditions
                $this->db->prepare("DELETE FROM medical_conditions WHERE pet_id = ?")->execute([$petId]);
                if (!empty($history['conditions'])) {
                    $stmt = $this->db->prepare("INSERT INTO medical_conditions (id, pet_id, name, diagnosed_date) VALUES (?, ?, ?, ?)");
                    foreach ($history['conditions'] as $c) {
                        $stmt->execute([$c['id'] ?? (int)(microtime(true)*1000), $petId, $c['name'], $c['diagnosedDate']]);
                    }
                }

                // Allergies
                $this->db->prepare("DELETE FROM allergies WHERE pet_id = ?")->execute([$petId]);
                if (!empty($history['allergies'])) {
                    $stmt = $this->db->prepare("INSERT INTO allergies (id, pet_id, name, severity) VALUES (?, ?, ?, ?)");
                    foreach ($history['allergies'] as $a) {
                        $stmt->execute([$a['id'] ?? (int)(microtime(true)*1000), $petId, $a['name'], $a['severity']]);
                    }
                }

                // Surgeries
                $this->db->prepare("DELETE FROM surgeries WHERE pet_id = ?")->execute([$petId]);
                if (!empty($history['surgeries'])) {
                    $stmt = $this->db->prepare("INSERT INTO surgeries (id, pet_id, name, date, notes) VALUES (?, ?, ?, ?, ?)");
                    foreach ($history['surgeries'] as $s) {
                        $stmt->execute([$s['id'] ?? (int)(microtime(true)*1000), $petId, $s['name'], $s['date'], $s['notes'] ?? null]);
                    }
                }
            }

            // 3. Update Vaccinations
            if (isset($input['vaccinations'])) {
                $this->db->prepare("DELETE FROM vaccinations WHERE pet_id = ?")->execute([$petId]);
                if (!empty($input['vaccinations'])) {
                    $stmt = $this->db->prepare("INSERT INTO vaccinations (id, pet_id, name, date, next_due, vet, notes) VALUES (?, ?, ?, ?, ?, ?, ?)");
                    foreach ($input['vaccinations'] as $v) {
                        $stmt->execute([
                            $v['id'] ?? (int)(microtime(true)*1000), $petId, $v['name'], $v['date'], 
                            $v['nextDue'] ?? null, $v['vet'] ?? null, $v['notes'] ?? null
                        ]);
                    }
                }
            }

            $this->db->commit();
            echo json_encode(['message' => 'Medical record saved successfully']);

        } catch (\PDOException $e) {
            $this->db->rollBack();
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function deleteRecord($petId) {
        try {
            $this->db->beginTransaction();
            
            $tables = ['medical_conditions', 'allergies', 'surgeries', 'vaccinations'];
            foreach ($tables as $table) {
                $this->db->prepare("DELETE FROM $table WHERE pet_id = ?")->execute([$petId]);
            }

            $this->db->prepare("UPDATE pets SET 
                microchip_id = NULL, blood_type = NULL, weight = NULL, color = NULL, distinguishing_marks = NULL
                WHERE id = ?")->execute([$petId]);

            $this->db->commit();
            echo json_encode(['message' => 'Medical record deleted successfully']);
        } catch (\PDOException $e) {
            $this->db->rollBack();
            http_response_code(500);
            echo json_encode(['message' => $e->getMessage()]);
        }
    }

    private function fetchAll($query, $params) {
        $stmt = $this->db->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    private function formatMedicalRecord($pet, $conditions, $allergies, $surgeries, $vaccinations) {
        return [
            'basicInfo' => [
                'microchipId' => $pet['microchip_id'] ?? '',
                'bloodType' => $pet['blood_type'] ?? '',
                'weight' => $pet['weight'] ?? '',
                'color' => $pet['color'] ?? '',
                'distinguishingMarks' => $pet['distinguishing_marks'] ?? ''
            ],
            'medicalHistory' => [
                'conditions' => $conditions,
                'allergies' => $allergies,
                'surgeries' => $surgeries
            ],
            'vaccinations' => $vaccinations,
            'medications' => [],
            'clinicVisits' => [],
            'labResults' => []
        ];
    }
}
?>
