-- Database Update 018: Ensure Medical Reports Schema Consistency
-- Matches the expectations of the Patients list API

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `medical_reports` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `clinic_id` BIGINT(20) UNSIGNED NOT NULL,
    `pet_id` BIGINT(20) UNSIGNED NOT NULL,
    `doctor_name` VARCHAR(255) NOT NULL,
    `visit_date` DATE NOT NULL,
    `reason` TEXT,
    `diagnosis` TEXT,
    `treatment` TEXT,
    `medications` TEXT,
    `follow_up_date` DATE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ensure BIGINT for medical_records as well
ALTER TABLE `medical_records` MODIFY `pet_id` BIGINT(20) UNSIGNED NOT NULL;
ALTER TABLE `medical_records` MODIFY `clinic_id` BIGINT(20) UNSIGNED DEFAULT NULL;

SET FOREIGN_KEY_CHECKS = 1;
