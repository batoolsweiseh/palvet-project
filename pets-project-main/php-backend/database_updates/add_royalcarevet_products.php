<?php
/**
 * Add Products for Royal Care Vet Clinic
 * Date: 2025-12-12
 * Description: Adds comprehensive product catalog (48 products)
 */

require_once __DIR__ . '/../api/config/database.php';

// Create database connection
$database = new Database('veterinary_clinics');
$db = $database->getConnection();

try {
    // Get clinic ID for Royal Care Vet
    $stmt = $db->prepare("SELECT id FROM clinics WHERE name LIKE '%royal%' LIMIT 1");
    $stmt->execute();
    $clinic = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $clinic_id = $clinic ? $clinic['id'] : 1;
    
    echo "Using Clinic ID: $clinic_id\n";
    
    // Get category IDs
    echo "Fetching category IDs...\n";
    $stmt = $db->query("SELECT id, name FROM product_categories");
    $categoryIds = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $categoryIds[$row['name']] = $row['id'];
    }
    
    if (empty($categoryIds)) {
        echo "❌ Error: No categories found! Please run migration_20251212_create_product_categories.php first.\n";
        exit(1);
    }
    
    echo "Found categories:\n";
    foreach ($categoryIds as $name => $id) {
        echo "  - $name: $id\n";
    }
    echo "\n";
    
    // Start transaction
    $db->beginTransaction();
    
    // Products data [name, category_name, price, stock, description]
    $products = [
        // 🐶 Food (13 products)
        ['طعام كلاب جاف - بريميوم', 'food', 150.00, 50, 'طعام جاف عالي الجودة للكلاب البالغة'],
        ['طعام كلاب جاف - للجراء', 'food', 180.00, 40, 'طعام مخصص للجراء الصغيرة'],
        ['طعام كلاب جاف - للكلاب الكبيرة', 'food', 200.00, 35, 'تركيبة خاصة للكلاب كبيرة الحجم'],
        ['طعام كلاب رطب - لحم بقري', 'food', 45.00, 60, 'طعام رطب بنكهة اللحم البقري'],
        ['طعام كلاب رطب - دجاج', 'food', 40.00, 70, 'طعام رطب بنكهة الدجاج'],
        ['طعام قطط جاف - بريميوم', 'food', 120.00, 55, 'طعام جاف متوازن للقطط البالغة'],
        ['طعام قطط جاف - للقطط الصغيرة', 'food', 140.00, 45, 'تركيبة خاصة للقطط الصغيرة'],
        ['طعام قطط رطب - سمك التونة', 'food', 35.00, 80, 'طعام رطب بنكهة التونة'],
        ['طعام قطط رطب - دجاج', 'food', 32.00, 75, 'طعام رطب بنكهة الدجاج'],
        ['طعام طيور - حبوب مشكلة', 'food', 25.00, 100, 'خليط متنوع من الحبوب للطيور'],
        ['طعام طيور - بذور عباد الشمس', 'food', 30.00, 90, 'بذور عباد الشمس عالية الجودة'],
        ['طعام هامستر', 'food', 28.00, 65, 'طعام متوازن للهامستر'],
        ['طعام أرانب', 'food', 35.00, 55, 'طعام غني بالألياف للأرانب'],
        
        // 🧰 Accessories (12 products)
        ['وعاء طعام ستانلس ستيل - كبير', 'accessories', 45.00, 40, 'وعاء طعام من الستانلس ستيل'],
        ['وعاء طعام ستانلس ستيل - صغير', 'accessories', 35.00, 50, 'وعاء طعام صغير للقطط'],
        ['وعاء ماء أوتوماتيكي', 'accessories', 85.00, 25, 'وعاء ماء أوتوماتيكي'],
        ['طوق كلب - جلد طبيعي', 'accessories', 65.00, 35, 'طوق من الجلد الطبيعي'],
        ['مقود كلب - قابل للتمديد', 'accessories', 95.00, 30, 'مقود قابل للتمديد حتى 5 أمتار'],
        ['طوق قطة - بجرس', 'accessories', 25.00, 45, 'طوق ناعم للقطط مع جرس'],
        ['سرير كلب - وسادة مريحة', 'accessories', 150.00, 20, 'سرير مريح للكلاب'],
        ['سرير قطة - دائري', 'accessories', 120.00, 25, 'سرير دائري ناعم للقطط'],
        ['حصيرة تبريد', 'accessories', 80.00, 30, 'حصيرة تبريد للحيوانات'],
        ['صندوق فضلات - مغلق', 'accessories', 180.00, 15, 'صندوق فضلات مغلق'],
        ['رمل قطط - متكتل', 'accessories', 55.00, 60, 'رمل قطط متكتل'],
        ['رمل قطط - معطر', 'accessories', 60.00, 55, 'رمل قطط معطر'],
        
        // 🧼 Grooming (7 products)
        ['شامبو كلاب - للفرو الطويل', 'grooming', 75.00, 40, 'شامبو خاص للكلاب'],
        ['شامبو قطط - لطيف', 'grooming', 65.00, 45, 'شامبو لطيف للقطط'],
        ['فرشاة تمشيط - للفرو الطويل', 'grooming', 45.00, 50, 'فرشاة احترافية'],
        ['منظف أرضيات - آمن للحيوانات', 'grooming', 55.00, 35, 'منظف أرضيات آمن'],
        ['صابون مضاد للبراغيث', 'grooming', 85.00, 30, 'صابون فعال ضد البراغيث'],
        ['منشفة ماصة - كبيرة', 'grooming', 40.00, 45, 'منشفة ماصة للماء'],
        ['فرشاة إزالة الشعر', 'grooming', 35.00, 50, 'فرشاة لإزالة الشعر'],
        
        // 🎾 Toys (7 products)
        ['كرة مطاطية - للكلاب', 'toys', 25.00, 70, 'كرة مطاطية متينة'],
        ['فأر لعبة - للقطط', 'toys', 15.00, 80, 'فأر لعبة محشو'],
        ['عصا ريش - للقطط', 'toys', 20.00, 65, 'عصا بريش للعب'],
        ['حبل مضغ - للكلاب', 'toys', 30.00, 55, 'حبل قوي للمضغ'],
        ['عظمة مضغ - صناعية', 'toys', 35.00, 60, 'عظمة مضغ آمنة'],
        ['نفق لعب - للقطط', 'toys', 95.00, 20, 'نفق قابل للطي'],
        ['ساحة لعب - قابلة للطي', 'toys', 250.00, 10, 'ساحة لعب آمنة'],
        
        // 🐦 Bird Supplies (5 products)
        ['قفص طيور - صغير', 'bird_supplies', 180.00, 15, 'قفص مناسب للطيور الصغيرة'],
        ['قفص طيور - كبير', 'bird_supplies', 350.00, 8, 'قفص واسع للطيور الكبيرة'],
        ['مشرب طيور - أوتوماتيكي', 'bird_supplies', 45.00, 30, 'مشرب أوتوماتيكي'],
        ['أرجوحة طيور', 'bird_supplies', 35.00, 40, 'أرجوحة خشبية'],
        ['مرآة طيور', 'bird_supplies', 25.00, 45, 'مرآة آمنة للطيور'],
        
        // 🐢 Small Pets (4 products)
        ['قفص هامستر - متعدد الطوابق', 'small_pets', 220.00, 12, 'قفص متعدد الطوابق'],
        ['قفص أرانب - خارجي', 'small_pets', 450.00, 6, 'قفص خارجي واسع'],
        ['عجلة تمرين - للهامستر', 'small_pets', 55.00, 35, 'عجلة تمرين هادئة'],
        ['حظيرة لعب - قابلة للطي', 'small_pets', 180.00, 15, 'حظيرة آمنة للعب'],
    ];
    
    $image = 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=500';
    
    $stmt = $db->prepare("
        INSERT INTO products (clinic_id, name, category_id, price, stock, description, image, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    ");
    
    $count = 0;
    foreach ($products as $product) {
        $category_id = $categoryIds[$product[1]] ?? null;
        
        if (!$category_id) {
            echo "⚠️  Warning: Category '{$product[1]}' not found for product '{$product[0]}'. Skipping...\n";
            continue;
        }
        
        $stmt->execute([
            $clinic_id,
            $product[0], // name
            $category_id, // category_id (not category name!)
            $product[2], // price
            $product[3], // stock
            $product[4], // description
            $image
        ]);
        $count++;
    }
    
    // Commit transaction
    $db->commit();
    
    echo "\n✅ Success! Added $count products to Royal Care Vet clinic.\n";
    echo "Clinic ID: $clinic_id\n";
    
} catch (Exception $e) {
    // Rollback on error
    $db->rollBack();
    echo "\n❌ Error: " . $e->getMessage() . "\n";
}
?>
