-- Database Update: Fix Medical Records Schema Mismatches
-- This script ensures all columns expected by the Medical Records API exist in the database.

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Fix medical_conditions table
-- The API expects a 'status' column which might be missing in some schemas.
ALTER TABLE `medical_conditions` ADD COLUMN IF NOT EXISTS `status` VARCHAR(50) DEFAULT 'Active' AFTER `diagnosed_date`;

-- 2. Fix surgeries table
-- The API expects 'surgery_date', but some schemas use 'date'.
ALTER TABLE `surgeries` ADD COLUMN IF NOT EXISTS `surgery_date` DATE DEFAULT NULL AFTER `name`;
-- Copy data from 'date' if it exists and 'surgery_date' is empty
SET @s = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'surgeries' AND COLUMN_NAME = 'date' AND TABLE_SCHEMA = DATABASE()) > 0,
    'UPDATE `surgeries` SET `surgery_date` = `date` WHERE `surgery_date` IS NULL',
    'SELECT 1'
));
PREPARE stmt FROM @s;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3. Fix vaccinations table
-- The API expects specific column names that differ from legacy schemas.
ALTER TABLE `vaccinations` ADD COLUMN IF NOT EXISTS `vaccine_name` VARCHAR(255) DEFAULT NULL AFTER `pet_id`;
ALTER TABLE `vaccinations` ADD COLUMN IF NOT EXISTS `date_administered` DATE DEFAULT NULL AFTER `vaccine_name`;
ALTER TABLE `vaccinations` ADD COLUMN IF NOT EXISTS `next_due_date` DATE DEFAULT NULL AFTER `date_administered`;
ALTER TABLE `vaccinations` ADD COLUMN IF NOT EXISTS `administered_by` VARCHAR(255) DEFAULT NULL AFTER `next_due_date`;

-- Safely copy data from legacy columns if they exist
SET @v1 = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'vaccinations' AND COLUMN_NAME = 'name' AND TABLE_SCHEMA = DATABASE()) > 0,
    'UPDATE `vaccinations` SET `vaccine_name` = `name` WHERE `vaccine_name` IS NULL',
    'SELECT 1'
));
PREPARE stmt1 FROM @v1;
EXECUTE stmt1;

SET @v2 = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'vaccinations' AND COLUMN_NAME = 'date' AND TABLE_SCHEMA = DATABASE()) > 0,
    'UPDATE `vaccinations` SET `date_administered` = `date` WHERE `date_administered` IS NULL',
    'SELECT 1'
));
PREPARE stmt2 FROM @v2;
EXECUTE stmt2;

SET @v3 = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'vaccinations' AND COLUMN_NAME = 'next_due' AND TABLE_SCHEMA = DATABASE()) > 0,
    'UPDATE `vaccinations` SET `next_due_date` = `next_due` WHERE `next_due_date` IS NULL',
    'SELECT 1'
));
PREPARE stmt3 FROM @v3;
EXECUTE stmt3;

SET @v4 = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'vaccinations' AND COLUMN_NAME = 'vet' AND TABLE_SCHEMA = DATABASE()) > 0,
    'UPDATE `vaccinations` SET `administered_by` = `vet` WHERE `administered_by` IS NULL',
    'SELECT 1'
));
PREPARE stmt4 FROM @v4;
EXECUTE stmt4;

-- 4. Fix veterinarians table
-- The API expects 'name', but other parts of the system use 'full_name'.
ALTER TABLE `veterinarians` ADD COLUMN IF NOT EXISTS `name` VARCHAR(255) DEFAULT NULL AFTER `id`;
UPDATE `veterinarians` SET `name` = `full_name` WHERE `name` IS NULL AND `full_name` IS NOT NULL;
ALTER TABLE `veterinarians` ADD COLUMN IF NOT EXISTS `image` VARCHAR(500) DEFAULT NULL;
ALTER TABLE `veterinarians` ADD COLUMN IF NOT EXISTS `specialization_en` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `veterinarians` ADD COLUMN IF NOT EXISTS `experience_years` INT DEFAULT 0;

-- 5. Fix clinic_services table
ALTER TABLE `clinic_services` ADD COLUMN IF NOT EXISTS `image` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `clinic_services` ADD COLUMN IF NOT EXISTS `service_name_en` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `clinic_services` ADD COLUMN IF NOT EXISTS `is_active` TINYINT(1) DEFAULT 1;

SET FOREIGN_KEY_CHECKS = 1;
