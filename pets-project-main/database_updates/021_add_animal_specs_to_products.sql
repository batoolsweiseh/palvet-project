-- Add animal_type, min_age, and max_age columns to products table
ALTER TABLE `products` 
ADD COLUMN IF NOT EXISTS `animal_type` ENUM('cats', 'dogs', 'both') DEFAULT 'both' AFTER `tags`,
ADD COLUMN IF NOT EXISTS `min_age` INT DEFAULT 0 AFTER `animal_type`,
ADD COLUMN IF NOT EXISTS `max_age` INT DEFAULT 240 AFTER `min_age`;
