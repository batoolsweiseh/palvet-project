-- Table to track emergency reports hidden by specific clinics
CREATE TABLE IF NOT EXISTS clinic_hidden_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL, -- The clinic user who hid the report
    report_id INT NOT NULL, -- The report hidden
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (report_id) REFERENCES emergency_reports(id) ON DELETE CASCADE,
    UNIQUE KEY unique_hide (user_id, report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
