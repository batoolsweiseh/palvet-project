-- سكريبت إعداد قاعدة البيانات
-- Database Setup Script

-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS `pets_management` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `pets_management`;

-- التأكد من عدم وجود جداول قديمة
DROP TABLE IF EXISTS `appointments`;
DROP TABLE IF EXISTS `vaccinations`;
DROP TABLE IF EXISTS `surgeries`;
DROP TABLE IF EXISTS `allergies`;
DROP TABLE IF EXISTS `medical_conditions`;
DROP TABLE IF EXISTS `pets`;
DROP TABLE IF EXISTS `owners`;

-- جدول المالكين
CREATE TABLE `owners` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) UNIQUE NOT NULL,
    `phone` VARCHAR(50),
    `address` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- جدول الحيوانات الأليفة
CREATE TABLE `pets` (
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
CREATE TABLE `medical_conditions` (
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
CREATE TABLE `allergies` (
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
CREATE TABLE `surgeries` (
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
CREATE TABLE `vaccinations` (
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
CREATE TABLE `appointments` (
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

-- إدراج مالك افتراضي
INSERT INTO `owners` (`id`, `name`, `email`, `phone`, `address`) VALUES
(1, 'مالك افتراضي', 'owner@example.com', '0599123456', 'رام الله، فلسطين');

-- إدراج حيوانات أليفة تجريبية
INSERT INTO `pets` (`id`, `owner_id`, `name`, `species`, `breed`, `age`, `gender`, `weight`, `color`, `image`, `vaccinated`, `health_status`, `added_date`) VALUES
(1701234567890, 1, 'ماكس', 'dog', 'جيرمن شيبرد', 3, 'male', 32.5, 'بني وأسود', 'https://images.unsplash.com/photo-1568572933382-74d440642117?w=800', TRUE, 'healthy', '2024/01/15'),
(1701234567891, 1, 'لونا', 'cat', 'شيرازي', 2, 'female', 4.2, 'أبيض', 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800', TRUE, 'healthy', '2024/03/20'),
(1701234567892, 1, 'تشارلي', 'dog', 'جولدن ريتريفر', 5, 'male', 28.0, 'ذهبي', 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=800', TRUE, 'healthy', '2023/11/10'),
(1701234567893, 1, 'بيلا', 'cat', 'سيامي', 1, 'female', 3.5, 'كريمي', 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=800', FALSE, 'healthy', '2024/06/05');

-- إدراج حالات طبية تجريبية
INSERT INTO `medical_conditions` (`id`, `pet_id`, `name`, `diagnosed_date`, `notes`) VALUES
(1, 1701234567890, 'حساسية جلدية', '2024-02-10', 'حساسية موسمية تحتاج متابعة');

-- إدراج حساسية تجريبية
INSERT INTO `allergies` (`id`, `pet_id`, `name`, `severity`, `notes`) VALUES
(1, 1701234567891, 'حساسية من الدجاج', 'moderate', 'تجنب الطعام المحتوي على الدجاج');

-- إدراج تطعيمات تجريبية
INSERT INTO `vaccinations` (`id`, `pet_id`, `name`, `date`, `next_due`, `vet`, `notes`) VALUES
(1, 1701234567890, 'تطعيم الكلب الثلاثي', '2024-01-20', '2025-01-20', 'د. أحمد محمود', 'تطعيم سنوي'),
(2, 1701234567891, 'تطعيم القطط الرباعي', '2024-04-01', '2025-04-01', 'د. سارة خالد', 'تطعيم سنوي'),
(3, 1701234567892, 'تطعيم داء الكلب', '2024-02-15', '2025-02-15', 'د. أحمد محمود', 'تطعيم إلزامي');

-- إدراج مواعيد تجريبية
INSERT INTO `appointments` (`pet_id`, `appointment_date`, `reason`, `vet_name`, `clinic_name`, `status`, `notes`) VALUES
(1701234567890, '2024-12-15 10:00:00', 'فحص دوري', 'د. أحمد محمود', 'عيادة الرحمة البيطرية', 'scheduled', 'فحص شامل'),
(1701234567891, '2024-12-20 14:30:00', 'تطعيم', 'د. سارة خالد', 'مركز العناية بالحيوانات', 'scheduled', 'تطعيم سنوي');

SELECT 'Database setup completed successfully!' as Status;
