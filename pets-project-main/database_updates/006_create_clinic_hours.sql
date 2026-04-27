CREATE TABLE IF NOT EXISTS `clinic_hours` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT,
    `clinic_id` bigint(20) NOT NULL,
    `day_of_week` enum('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
    `is_closed` tinyint(1) DEFAULT 0,
    `open_time` time DEFAULT NULL,
    `close_time` time DEFAULT NULL,
    `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
    `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_clinic_day` (`clinic_id`,`day_of_week`),
    CONSTRAINT `fk_clinic_hours_clinic` FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
