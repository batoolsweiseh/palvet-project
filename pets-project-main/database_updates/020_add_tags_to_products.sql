-- Add tags column to products table
ALTER TABLE `products` ADD COLUMN IF NOT EXISTS `tags` TEXT NULL DEFAULT NULL AFTER `description`;
