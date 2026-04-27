-- Add 'bird' to animal_type ENUM in products and inventory_items tables
ALTER TABLE products MODIFY COLUMN animal_type ENUM('dog', 'cat', 'bird', 'both') DEFAULT 'both';
ALTER TABLE inventory_items MODIFY COLUMN animal_type ENUM('dog', 'cat', 'bird', 'both') DEFAULT 'both';
