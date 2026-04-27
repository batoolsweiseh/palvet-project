SET FOREIGN_KEY_CHECKS = 0;

-- 1. Services Table
CREATE TABLE IF NOT EXISTS `services` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clinic_id` BIGINT(20) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `duration_minutes` INT DEFAULT 30,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Veterinarians (Staff) Table
-- Note: Using existing schema column names (full_name, specialization) which map to name, role
CREATE TABLE IF NOT EXISTS `veterinarians` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clinic_id` BIGINT(20) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `specialization` VARCHAR(100) DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `image` VARCHAR(255) DEFAULT NULL,
  `license_number` VARCHAR(50) DEFAULT NULL,
  `years_experience` INT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Working Hours (Clinic Schedule) Table
CREATE TABLE IF NOT EXISTS `clinic_schedule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clinic_id` BIGINT(20) NOT NULL,
  `day_of_week` VARCHAR(20) NOT NULL,
  `start_time` TIME DEFAULT NULL,
  `end_time` TIME DEFAULT NULL,
  `is_closed` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Clinic Reviews Table
CREATE TABLE IF NOT EXISTS `clinic_reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clinic_id` INT NOT NULL, -- CAUTION: If clinics.id is BIGINT, this must be BIGINT. But assuming INT from initial schema.
  `user_id` BIGINT(20) NOT NULL, -- Assuming users.id is BIGINT.
  `rating` DECIMAL(2, 1) NOT NULL,
  `comment` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  -- Foreign keys added separately to prevent type mismatch blocking table creation if types vary
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add FKs for reviews if table created fresh or keys missing
-- ALTER TABLE `clinic_reviews` ADD CONSTRAINT `fk_reviews_clinic` FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON DELETE CASCADE; 
-- Skipped automatic ALTER to avoid errors if FK exists.

-- 5. Clinic Gallery Table
CREATE TABLE IF NOT EXISTS `clinic_gallery` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `clinic_id` INT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `caption` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
