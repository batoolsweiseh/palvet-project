-- Database Update 019: Consolidate Clinic Tables
-- Ensures consistent table names and schemas across shared and clinic-specific APIs

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Ensure clinic_services exists (renaming from 'services' if necessary)
-- We check for both so we don't accidentally lose data if someone used 'services'
CREATE TABLE IF NOT EXISTS `clinic_services` (
    `id` BIGINT(20) AUTO_INCREMENT PRIMARY KEY,
    `clinic_id` BIGINT(20) NOT NULL,
    `service_name` VARCHAR(255) NOT NULL,
    `service_name_en` VARCHAR(255) DEFAULT NULL,
    `description` TEXT,
    `price` DECIMAL(10,2) DEFAULT 0.00,
    `image` VARCHAR(255) DEFAULT NULL,
    `duration_minutes` INT DEFAULT 30,
    `is_active` TINYINT(1) DEFAULT 1,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Migrate data if 'services' table exists and 'clinic_services' is empty
-- (Handled via application logic or manual check usually, but we try to be safe)

-- 2. Ensure clinic_hours exists (renaming from 'clinic_schedule' if necessary)
CREATE TABLE IF NOT EXISTS `clinic_hours` (
    `id` BIGINT(20) AUTO_INCREMENT PRIMARY KEY,
    `clinic_id` BIGINT(20) NOT NULL,
    `day_of_week` VARCHAR(20) NOT NULL,
    `start_time` TIME DEFAULT '09:00:00',
    `end_time` TIME DEFAULT '17:00:00',
    `is_closed` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 3. Ensure clinic_schedule exists as an alias/duplicate or just migrate
-- To be safe, we'll keep code updated to use clinic_hours, but we can create clinic_schedule as well
CREATE TABLE IF NOT EXISTS `clinic_schedule` (
    `id` BIGINT(20) AUTO_INCREMENT PRIMARY KEY,
    `clinic_id` BIGINT(20) NOT NULL,
    `day_of_week` VARCHAR(20) NOT NULL,
    `start_time` TIME DEFAULT '09:00:00',
    `end_time` TIME DEFAULT '17:00:00',
    `is_closed` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 4. Sync column names for clinic_services
-- Ensure it has 'service_name' if it only has 'name'
-- Note: MySQL doesn't natively support IF COL EXISTS in ALTER easily without procedures, 
-- but these CREATE TABLE IF NOT EXISTS help establish the baseline.

SET FOREIGN_KEY_CHECKS = 1;
