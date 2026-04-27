<?php
/**
 * Migration: Add category column to products table
 * Date: 2025-12-12
 * Description: Add category column for better product organization
 */

require_once __DIR__ . '/../api/config/database.php';

$database = new Database('veterinary_clinics');
$db = $database->getConnection();

try {
    echo "Starting migration: Add category column to products table...\n\n";
    
    // Check if column already exists
    $stmt = $db->query("SHOW COLUMNS FROM products LIKE 'category'");
    $columnExists = $stmt->rowCount() > 0;
    
    if ($columnExists) {
        echo "✅ Column 'category' already exists. Skipping...\n";
    } else {
        echo "Adding 'category' column...\n";
        
        // Add category column
        $db->exec("ALTER TABLE products ADD COLUMN category VARCHAR(50) AFTER name");
        
        echo "✅ Column 'category' added successfully!\n";
    }
    
    // Set default category for existing products
    echo "\nUpdating existing products with default category...\n";
    $stmt = $db->exec("UPDATE products SET category = 'general' WHERE category IS NULL OR category = ''");
    echo "✅ Updated $stmt products\n";
    
    // Add index for better performance
    echo "\nAdding index on category column...\n";
    try {
        $db->exec("CREATE INDEX idx_products_category ON products(category)");
        echo "✅ Index created successfully!\n";
    } catch (PDOException $e) {
        if (strpos($e->getMessage(), 'Duplicate key name') !== false) {
            echo "ℹ️  Index already exists. Skipping...\n";
        } else {
            throw $e;
        }
    }
    
    echo "\n✅ Migration completed successfully!\n";
    
} catch (Exception $e) {
    echo "\n❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
