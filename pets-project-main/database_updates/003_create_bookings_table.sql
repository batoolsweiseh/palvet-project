-- Create bookings table for appointments
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    clinic_id INT NOT NULL,
    user_id INT NOT NULL,
    pet_id INT DEFAULT NULL,
    pet_type VARCHAR(50) DEFAULT 'غير محدد',
    services TEXT, -- Stored as JSON or comma-separated
    total_price DECIMAL(10, 2) DEFAULT 0.00,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    animal_case VARCHAR(100) DEFAULT 'General',
    is_urgent TINYINT(1) DEFAULT 0,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    owner_name VARCHAR(100),
    owner_phone VARCHAR(20),
    notes TEXT,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
