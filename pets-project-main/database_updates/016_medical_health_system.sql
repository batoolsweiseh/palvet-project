-- Database Updates: Medical and Health Records System
-- Consolidated schema for medical reports, records, vaccinations, and medications

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Medical Reports Table (Clinical Visit Summaries)
CREATE TABLE IF NOT EXISTS `medical_reports` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `clinic_id` BIGINT(20) NOT NULL,
    `pet_id` BIGINT(20) NOT NULL,
    `doctor_name` VARCHAR(255) NOT NULL,
    `visit_date` DATE NOT NULL,
    `reason` VARCHAR(255),
    `diagnosis` TEXT,
    `treatment` TEXT,
    `medications` TEXT,
    `follow_up_date` DATE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Medical Records Table (Detailed Health Records / AI Integration)
CREATE TABLE IF NOT EXISTS `medical_records` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` BIGINT(20) NOT NULL,
    `clinic_id` BIGINT(20) DEFAULT NULL,
    `veterinarian_id` BIGINT(20) DEFAULT NULL,
    `visit_date` DATE NOT NULL,
    `reason_for_visit` TEXT,
    `symptoms` TEXT,
    `diagnosis` TEXT,
    `disease_name` VARCHAR(255),
    `treatment` TEXT,
    `prescription` TEXT,
    `notes` TEXT,
    `weight` DECIMAL(10,2),
    `temperature` DECIMAL(5,2),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Vaccinations Table
CREATE TABLE IF NOT EXISTS `vaccinations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` BIGINT(20) NOT NULL,
    `medical_record_id` INT DEFAULT NULL,
    `vaccine_name` VARCHAR(255) NOT NULL,
    `vaccine_type` VARCHAR(100),
    `date_administered` DATE NOT NULL,
    `next_due_date` DATE,
    `batch_number` VARCHAR(100),
    `administered_by` VARCHAR(255),
    `clinic_id` BIGINT(20) DEFAULT NULL,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`medical_record_id`) REFERENCES `medical_records` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Medications Table
CREATE TABLE IF NOT EXISTS `medications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` BIGINT(20) NOT NULL,
    `medical_record_id` INT DEFAULT NULL,
    `medication_name` VARCHAR(255) NOT NULL,
    `dosage` VARCHAR(100) NOT NULL,
    `frequency` VARCHAR(100),
    `start_date` DATE NOT NULL,
    `end_date` DATE,
    `prescribed_by` VARCHAR(255),
    `purpose` TEXT,
    `side_effects` TEXT,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`medical_record_id`) REFERENCES `medical_records` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
