-- Ensure adoption tables exist
CREATE TABLE IF NOT EXISTS `adoption_pets` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pet_id` INT NOT NULL,
  `owner_id` INT NOT NULL,
  `location` VARCHAR(100),
  `status` ENUM('available', 'pending', 'adopted') DEFAULT 'available',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `adoption_requests` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pet_id` INT NOT NULL,
  `requester_id` INT,
  `requester_name` VARCHAR(255) NOT NULL,
  `requester_phone` VARCHAR(50) NOT NULL,
  `requester_email` VARCHAR(255),
  `message` TEXT,
  `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  `owner_response` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`pet_id`) REFERENCES `adoption_pets`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
