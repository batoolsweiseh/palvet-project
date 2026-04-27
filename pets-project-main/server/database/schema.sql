-- قاعدة بيانات صفحة حيواناتي
-- My Pets Database Schema

-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS `pets_management` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `pets_management`;

-- جدول المالكين
CREATE TABLE IF NOT EXISTS `owners` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) UNIQUE NOT NULL,
    `phone` VARCHAR(50),
    `address` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول الحيوانات الأليفة
CREATE TABLE IF NOT EXISTS `pets` (
    `id` BIGINT PRIMARY KEY,
    `owner_id` INT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `species` VARCHAR(50) NOT NULL COMMENT 'dog, cat, bird, other',
    `breed` VARCHAR(100),
    `age` INT,
    `gender` VARCHAR(20) COMMENT 'male, female',
    `weight` DECIMAL(5,2),
    `color` VARCHAR(50),
    `image` VARCHAR(500),
    `microchip_id` VARCHAR(100),
    `blood_type` VARCHAR(20),
    `distinguishing_marks` TEXT,
    `vaccinated` BOOLEAN DEFAULT FALSE,
    `health_status` VARCHAR(50) DEFAULT 'healthy' COMMENT 'healthy, sick, recovering',
    `added_date` VARCHAR(50),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`owner_id`) REFERENCES `owners`(`id`) ON DELETE CASCADE,
    INDEX `idx_owner` (`owner_id`),
    INDEX `idx_species` (`species`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول الحالات الطبية
CREATE TABLE IF NOT EXISTS `medical_conditions` (
    `id` BIGINT PRIMARY KEY,
    `pet_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `diagnosed_date` DATE,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE,
    INDEX `idx_pet` (`pet_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول الحساسية
CREATE TABLE IF NOT EXISTS `allergies` (
    `id` BIGINT PRIMARY KEY,
    `pet_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `severity` VARCHAR(50) COMMENT 'mild, moderate, severe',
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE,
    INDEX `idx_pet` (`pet_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول العمليات الجراحية
CREATE TABLE IF NOT EXISTS `surgeries` (
    `id` BIGINT PRIMARY KEY,
    `pet_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `date` DATE,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE,
    INDEX `idx_pet` (`pet_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول التطعيمات
CREATE TABLE IF NOT EXISTS `vaccinations` (
    `id` BIGINT PRIMARY KEY,
    `pet_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `date` DATE,
    `next_due` DATE,
    `vet` VARCHAR(255),
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE,
    INDEX `idx_pet` (`pet_id`),
    INDEX `idx_next_due` (`next_due`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول المواعيد
CREATE TABLE IF NOT EXISTS `appointments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` BIGINT NOT NULL,
    `appointment_date` DATETIME NOT NULL,
    `reason` VARCHAR(255),
    `vet_name` VARCHAR(255),
    `clinic_name` VARCHAR(255),
    `status` VARCHAR(50) DEFAULT 'scheduled' COMMENT 'scheduled, completed, cancelled',
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE,
    INDEX `idx_pet` (`pet_id`),
    INDEX `idx_date` (`appointment_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
