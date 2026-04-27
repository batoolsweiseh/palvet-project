<?php
/**
 * Migration: Add product categories and update products
 * Date: 2025-12-12
 * Description: Create product categories and link products to them
 */

require_once __DIR__ . '/../api/config/database.php';

$database = new Database('veterinary_clinics');
$db = $database->getConnection();

try {
    echo "Starting migration: Add product categories...\n\n";
    
    $db->beginTransaction();
    
    // Check if product_categories table exists
    $stmt = $db->query("SHOW TABLES LIKE 'product_categories'");
    $tableExists = $stmt->rowCount() > 0;
    
    if (!$tableExists) {
        echo "Creating product_categories table...\n";
        $db->exec("
            CREATE TABLE product_categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                name_ar VARCHAR(100) NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ");
        echo "✅ Table created!\n";
    } else {
        echo "✅ Table product_categories already exists\n";
    }
    
    // Define categories
    $categories = [
        ['food', 'طعام', 'أطعمة للحيوانات الأليفة'],
        ['accessories', 'مستلزمات', 'مستلزمات وأكسسوارات'],
        ['grooming', 'عناية', 'منتجات العناية والنظافة'],
        ['toys', 'ألعاب', 'ألعاب وترفيه'],
        ['bird_supplies', 'تجهيزات طيور', 'تجهيزات للطيور'],
        ['small_pets', 'حيوانات صغيرة', 'تجهيزات للحيوانات الصغيرة'],
        ['general', 'عام', 'منتجات عامة'],
    ];
    
    echo "\nAdding categories...\n";
    $stmt = $db->prepare("
        INSERT INTO product_categories (name, name_ar, description) 
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE name = VALUES(name)
    ");
    
    foreach ($categories as $cat) {
        $stmt->execute($cat);
        echo "  - Added: {$cat[1]} ({$cat[0]})\n";
    }
    
    // Get category IDs
    $categoryIds = [];
    $stmt = $db->query("SELECT id, name FROM product_categories");
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $categoryIds[$row['name']] = $row['id'];
    }
    
    echo "\n✅ Categories added successfully!\n";
    echo "\nCategory IDs:\n";
    foreach ($categoryIds as $name => $id) {
        echo "  - $name: $id\n";
    }
    
    $db->commit();
    
    echo "\n✅ Migration completed successfully!\n";
    echo "\nYou can now add products using these category_id values.\n";
    
} catch (Exception $e) {
    $db->rollBack();
    echo "\n❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
