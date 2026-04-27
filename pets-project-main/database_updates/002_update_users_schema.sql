-- Add profile fields to users table
ALTER TABLE users ADD COLUMN city VARCHAR(100) AFTER phone;
ALTER TABLE users ADD COLUMN address TEXT AFTER city;

-- Update pets table to reference users instead of pet_owners
-- First, drop the old foreign key if it exists
SET @fk_name = (SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_NAME = 'pets' AND COLUMN_NAME = 'owner_id' AND CONSTRAINT_SCHEMA = DATABASE() LIMIT 1);
SET @sql = IF(@fk_name IS NOT NULL, CONCAT('ALTER TABLE pets DROP FOREIGN KEY ', @fk_name), 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Drop the column index if it exists to avoid conflicts when re-adding
-- (Optional, usually we utilize existing index or add new one)

-- Add new Foreign Key referencing users
ALTER TABLE pets ADD CONSTRAINT fk_pets_users FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE;
