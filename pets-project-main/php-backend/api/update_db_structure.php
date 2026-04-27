<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'config/database.php';

try {
    $database = new Database("veterinary_clinics");
    $db = $database->getConnection();

    $updates = [];

    // 1. Add columns to pets table
    try {
        $sql = "ALTER TABLE pets 
                ADD COLUMN adoption_status ENUM('available', 'adopted', 'pending') DEFAULT 'available',
                ADD COLUMN is_for_adoption BOOLEAN DEFAULT FALSE,
                ADD COLUMN last_checkup_date DATE DEFAULT NULL";
        $db->exec($sql);
        $updates[] = "Added columns (adoption_status, is_for_adoption, last_checkup_date) to pets table.";
    } catch (PDOException $e) {
        if (strpos($e->getMessage(), "Duplicate column") !== false) {
            $updates[] = "Columns already exist in pets table.";
        } else {
            throw $e;
        }
    }

    // 2. Add pet_id to adoption_pets table for linking
    try {
        $sql = "ALTER TABLE adoption_pets ADD COLUMN pet_id VARCHAR(255) DEFAULT NULL";
        $db->exec($sql);
        $updates[] = "Added pet_id column to adoption_pets table.";
        
        // Add index for performance
        $db->exec("ALTER TABLE adoption_pets ADD INDEX (pet_id)");
    } catch (PDOException $e) {
         if (strpos($e->getMessage(), "Duplicate column") !== false) {
            $updates[] = "pet_id column already exists in adoption_pets table.";
        } else {
            throw $e;
        }
    }

    echo json_encode(["status" => "success", "updates" => $updates]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>
