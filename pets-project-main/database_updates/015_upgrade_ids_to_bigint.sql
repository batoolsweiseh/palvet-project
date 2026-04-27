-- 015_upgrade_ids_to_bigint.sql
-- This script upgrades ID and Foreign Key columns to BIGINT to support large auto-generated IDs (like clinic timestamps)
-- and prevents integer overflow as the database grows.

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Upgrade Primary Keys to BIGINT
ALTER TABLE users MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE clinics MODIFY id BIGINT(20) UNSIGNED; 
ALTER TABLE pets MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE bookings MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE notifications MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE clinic_services MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE clinic_hours MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE clinic_reviews MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE clinic_gallery MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE products MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE categories MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE emergency_reports MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;
ALTER TABLE adoption_requests MODIFY id BIGINT(20) UNSIGNED AUTO_INCREMENT;

-- 2. Upgrade Foreign Keys to BIGINT
-- Table: clinics
ALTER TABLE clinics MODIFY user_id BIGINT(20) UNSIGNED;

-- Table: pets
ALTER TABLE pets MODIFY owner_id BIGINT(20) UNSIGNED;

-- Table: bookings
ALTER TABLE bookings MODIFY clinic_id BIGINT(20) UNSIGNED;
ALTER TABLE bookings MODIFY user_id BIGINT(20) UNSIGNED;
ALTER TABLE bookings MODIFY pet_id BIGINT(20) UNSIGNED;

-- Table: notifications
ALTER TABLE notifications MODIFY user_id BIGINT(20) UNSIGNED;
ALTER TABLE notifications MODIFY related_id BIGINT(20) UNSIGNED;

-- Table: clinic_services
ALTER TABLE clinic_services MODIFY clinic_id BIGINT(20) UNSIGNED;

-- Table: clinic_hours
ALTER TABLE clinic_hours MODIFY clinic_id BIGINT(20) UNSIGNED;

-- Table: clinic_reviews
ALTER TABLE clinic_reviews MODIFY clinic_id BIGINT(20) UNSIGNED;
ALTER TABLE clinic_reviews MODIFY user_id BIGINT(20) UNSIGNED;

-- Table: clinic_gallery
ALTER TABLE clinic_gallery MODIFY clinic_id BIGINT(20) UNSIGNED;

-- Table: products
ALTER TABLE products MODIFY category_id BIGINT(20) UNSIGNED;

-- Table: cart_items
ALTER TABLE cart_items MODIFY user_id BIGINT(20) UNSIGNED;
ALTER TABLE cart_items MODIFY product_id BIGINT(20) UNSIGNED;

-- Table: favorites
ALTER TABLE favorites MODIFY user_id BIGINT(20) UNSIGNED;
ALTER TABLE favorites MODIFY item_id BIGINT(20) UNSIGNED;

-- Table: emergency_reports
ALTER TABLE emergency_reports MODIFY user_id BIGINT(20) UNSIGNED;
ALTER TABLE emergency_reports MODIFY clinic_id BIGINT(20) UNSIGNED;

-- Table: adoption_requests
ALTER TABLE adoption_requests MODIFY pet_id BIGINT(20) UNSIGNED;
ALTER TABLE adoption_requests MODIFY user_id BIGINT(20) UNSIGNED;

-- 3. Ensure essential columns for bookings are correct
-- These were found to be important for the latest appointment notification fixes
ALTER TABLE bookings MODIFY COLUMN services TEXT COMMENT 'Stored as JSON array of service objects';
ALTER TABLE bookings MODIFY COLUMN status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending';

-- 4. Fix notifications related_id indexing for better performance
ALTER TABLE notifications ADD INDEX IF NOT EXISTS idx_related_id (related_id);
ALTER TABLE notifications ADD INDEX IF NOT EXISTS idx_user_id_read (user_id, is_read);

SET FOREIGN_KEY_CHECKS = 1;
