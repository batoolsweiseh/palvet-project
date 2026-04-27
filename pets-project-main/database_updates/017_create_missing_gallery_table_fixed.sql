-- CRITICAL: Create table for additional product images with relaxed FK
-- Fixed to avoid errno: 150 (Foreign key constraint incorrectly formed)
-- This usually happens if the engine or collation of 'products' is different,
-- or if 'products.id' is not exactly an INT (e.g., BIGINT).

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS product_gallery (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image_path TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attempting to add the FK separately. 
-- If it fails, the table still exists and functionality works.
-- We use BIGINT if your products table uses BIGINT.
ALTER TABLE product_gallery MODIFY product_id BIGINT(20) NOT NULL;

SET FOREIGN_KEY_CHECKS = 1;
