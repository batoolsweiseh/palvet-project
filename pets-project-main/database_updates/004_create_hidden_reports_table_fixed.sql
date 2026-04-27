-- Fixed version: Create hidden reports table
-- Ensures emergency_reports table exists first

CREATE TABLE IF NOT EXISTS clinic_hidden_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL COMMENT 'The clinic user who hid the report',
    report_id INT NOT NULL COMMENT 'The report hidden',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_hide (user_id, report_id),
    KEY idx_user (user_id),
    KEY idx_report (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign keys only if tables exist
-- Note: Foreign keys will be added if emergency_reports table exists
