-- Database Schema for Pet Store Project
-- Generated based on Store.jsx requirements and storeData.js structure

SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------
-- Table: users
-- -----------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: categories
-- -----------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` VARCHAR(50) PRIMARY KEY, -- Using string ID to match frontend (e.g., 'food', 'toys')
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: clinics
-- -----------------------------------------------------
DROP TABLE IF EXISTS `clinics`;
CREATE TABLE `clinics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `specialty` VARCHAR(255),
  `city` VARCHAR(255),
  `address` VARCHAR(255),
  `image` VARCHAR(255),
  `banner` VARCHAR(255),
  `rating` DECIMAL(3, 2) DEFAULT 0.00,
  `review_count` INT DEFAULT 0,
  `is_open` BOOLEAN DEFAULT TRUE,
  `products_count` INT DEFAULT 0, -- Denormalized count for easier display
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: products
-- -----------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sku` VARCHAR(50) UNIQUE,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `long_description` TEXT,
  `category_id` VARCHAR(50),
  `clinic_id` INT,
  `price` DECIMAL(10, 2) NOT NULL,
  `original_price` DECIMAL(10, 2),
  `rating` DECIMAL(3, 2) DEFAULT 0.00,
  `review_count` INT DEFAULT 0,
  `brand` VARCHAR(255),
  `stock` INT DEFAULT 0,
  `image` VARCHAR(255),
  `features` JSON, -- Storing features list as JSON array
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indexes for frequent filtering/searching
CREATE INDEX `idx_products_name` ON `products`(`name`);
CREATE INDEX `idx_products_category` ON `products`(`category_id`);
CREATE INDEX `idx_products_clinic` ON `products`(`clinic_id`);
CREATE INDEX `idx_products_price` ON `products`(`price`);
CREATE INDEX `idx_products_rating` ON `products`(`rating`);

-- -----------------------------------------------------
-- Table: favorites
-- -----------------------------------------------------
DROP TABLE IF EXISTS `favorites`;
CREATE TABLE `favorites` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_user_product` (`user_id`, `product_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table: cart_items
-- -----------------------------------------------------
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------
-- SAMPLE DATA INSERTION
-- -----------------------------------------------------

-- 1. Insert Categories
INSERT INTO `categories` (`id`, `name`) VALUES
('all', 'جميع المنتجات'),
('food', 'طعام'),
('toys', 'ألعاب'),
('medicine', 'أدوية ومكملات'),
('accessories', 'إكسسوارات');

-- 2. Insert Clinics
INSERT INTO `clinics` (`id`, `name`, `description`, `specialty`, `city`, `address`, `image`, `banner`, `rating`, `review_count`, `is_open`, `products_count`) VALUES
(1, 'عيادة رويال البيطرية', 'عيادة بيطرية متكاملة تقدم أفضل الخدمات الطبية والمنتجات للحيوانات الأليفة', 'عيادة عامة', 'نابلس', 'المنطقة الصناعية، نابلس', 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&h=400&fit=crop', 4.8, 127, 1, 15),
(2, 'مركز العناية بالحيوان', 'متخصصون في الجراحة والعظام، ونوفر منتجات طبية متخصصة', 'جراحة وعظام', 'رام الله', 'شارع الإرسال، رام الله', 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1200&h=400&fit=crop', 4.9, 85, 1, 12),
(3, 'عيادة الأصدقاء', 'كل ما يحتاجه حيوانك الأليف من عناية وتجميل ومنتجات رفاهية', 'تجميل وعناية', 'الخليل', 'دوار ابن رشد، الخليل', 'https://images.unsplash.com/photo-1599443015574-be5fe8a05783?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=1200&h=400&fit=crop', 4.6, 92, 0, 20),
(4, 'عيادة الشفاء البيطرية', 'خدمات طوارئ على مدار الساعة ومنتجات طبية عاجلة', 'طوارئ 24/7', 'جنين', 'شارع حيفا، جنين', 'https://images.unsplash.com/photo-1628009368231-760335298457?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1200&h=400&fit=crop', 4.7, 150, 1, 18);

-- 3. Insert Products
INSERT INTO `products` (`id`, `sku`, `name`, `price`, `original_price`, `image`, `category_id`, `clinic_id`, `description`, `long_description`, `stock`, `rating`, `review_count`, `features`, `brand`) VALUES
(1, 'ROY-FD-001', 'طعام قطط جاف ممتاز', 45.00, 55.00, '/assets/clinic_stores/2f3f07fd6c7651fc52bb7c2eb3ad0c2a.jpg', 'food', 1, 'طعام قطط جاف عالي الجودة من عيادة رويال، غني بالبروتين والفيتامينات.', 'طعام قطط جاف ممتاز مصنوع من مكونات طبيعية عالية الجودة. غني بالبروتين الحيواني والأحماض الأمينية الأساسية لدعم صحة العضلات. يحتوي على فيتامينات ومعادن ضرورية لتعزيز المناعة وصحة الفراء.', 4, 4.5, 128, '["غني بالبروتين", "يدعم صحة الجهاز الهضمي", "يعزز صحة الفراء", "خالي من الألوان الاصطناعية"]', 'Royal Pet'),
(2, 'ROY-TY-002', 'لعبة كرة تفاعلية', 25.00, NULL, '/assets/clinic_stores/02ae3c8eb5ad4a13fefd2480ced6e85a.jpg', 'toys', 1, 'كرة تفاعلية ذكية تبقي حيوانك الأليف نشيطاً ومستمتعاً.', 'كرة ذكية تتحرك تلقائياً وتصدر أصواتاً لجذب انتباه حيوانك الأليف. مصنوعة من مواد آمنة ومتينة. مثالية للقطط والكلاب الصغيرة.', 12, 4.2, 45, '["حركة تلقائية", "أضواء LED", "شحن USB", "مقاومة للماء"]', 'SmartPlay'),
(3, 'CARE-MD-001', 'فيتامينات متعددة للكلاب', 85.00, 100.00, '/assets/clinic_stores/6ec289b467f5eeb84b8278fc32c48d13.jpg', 'medicine', 2, 'مكمل غذائي شامل لدعم صحة الكلاب ونشاطها.', 'تركيبة متطورة تحتوي على جميع الفيتامينات والمعادن الأساسية التي يحتاجها كلبك. يدعم صحة المفاصل، القلب، والمناعة. مناسب لجميع الأعمار.', 3, 4.9, 210, '["شامل الفيتامينات", "طعم مستساغ", "سهل الهضم", "موصى به من الأطباء"]', 'VetLife'),
(4, 'FRND-AC-005', 'طوق جلدي فاخر', 35.00, NULL, '/assets/clinic_stores/79879930893f44cf2814cc127b88f7d9.jpg', 'accessories', 3, 'طوق جلدي أنيق ومتين مع حلقة معدنية قوية.', 'مصنوع من الجلد الطبيعي عالي الجودة. تصميم مريح لا يسبب الحساسية. متوفر بألوان ومقاسات متعددة.', 20, 4.6, 34, '["جلد طبيعي", "حلقة مقاومة للصدأ", "تصميم أنيق", "قابل للتعديل"]', 'Paws & Style'),
(5, 'SHFA-FD-003', 'طعام رطب للقطط الصغيرة', 12.00, NULL, '/assets/clinic_stores/7e8a9566b228b7ba83c2d86a088c0a9f.jpg', 'food', 4, 'وجبة متكاملة ولذيذة للقطط الصغيرة.', 'طعام رطب غني بالمرق وقطع اللحم الطرية. سهل المضغ والهضم للقطط الصغيرة. يدعم النمو الصحي.', 50, 4.7, 156, '["سهل الهضم", "غني بالسوائل", "طعم لا يقاوم", "بدون مواد حافظة"]', 'KittyDelight'),
(6, 'ROY-AC-008', 'سرير مريح للحيوانات', 120.00, 150.00, '/assets/clinic_stores/d98b8af0de82b313481769502d2bbac3.jpg', 'accessories', 1, 'سرير ناعم ومريح يوفر نوماً هانئاً لحيوانك الأليف.', 'حشوة كثيفة وناعمة تدعم المفاصل. غطاء قابل للإزالة والغسل. تصميم عصري يناسب ديكور المنزل.', 5, 4.8, 67, '["قابل للغسل", "دعم العظام", "قماش ناعم", "قاعدة مانعة للانزلاق"]', 'CozyPet');

-- 4. Insert Users (Sample)
INSERT INTO `users` (`name`, `email`, `password`) VALUES
('Test User', 'test@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'); -- Password is 'password'

-- 5. Insert Favorites (Sample)
INSERT INTO `favorites` (`user_id`, `product_id`) VALUES
(1, 1),
(1, 3);

-- 6. Insert Cart Items (Sample)
INSERT INTO `cart_items` (`user_id`, `product_id`, `quantity`) VALUES
(1, 2, 1),
(1, 5, 3);
