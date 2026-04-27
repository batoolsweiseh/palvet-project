-- Ensure products table has all necessary columns for synchronization
ALTER TABLE products
ADD COLUMN IF NOT EXISTS brand VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS stock INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_available TINYINT(1) DEFAULT 1;

-- Ensure inventory_items table has product_id column for linking
ALTER TABLE inventory_items
ADD COLUMN IF NOT EXISTS product_id INT DEFAULT NULL;

-- Ensure product_categories table exists and has basic data if empty
CREATE TABLE IF NOT EXISTS product_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT DEFAULT NULL
);

INSERT IGNORE INTO product_categories (id, name) VALUES 
(1, 'طعام وتغذية'),
(2, 'أدوية'),
(3, 'لقاحات'),
(4, 'مستلزمات طبية'),
(5, 'منتجات العناية'),
(6, 'إكسسوارات');
