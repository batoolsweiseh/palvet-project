-- Add Supplements category if not exists
INSERT INTO product_categories (id, name, name_en) VALUES (8, 'مكملات غذائية', 'Supplements') ON DUPLICATE KEY UPDATE id=id;

-- Insert Catnip Product
INSERT INTO products (
    name, description, category_id, clinic_id, 
    price, stock, min_stock, 
    animal_type, min_age, max_age, tags,
    image, is_available
) VALUES (
    'عشبة القطط الطبيعية - Catnip',
    'عشبة طبيعية 100% تحفز نشاط القطط وتقلل التوتر. آمنة تماماً وتحسن المزاج وتزيد النشاط.',
    8,
    1765476180426,
    25.00, 50, 10,
    'cats', 0, 240, 
    'إثراء سلوكي,خمول,تنظيف وعناية',
    'https://images.unsplash.com/photo-1513226416512-11e51240c115?w=500',
     1
);
