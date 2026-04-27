-- Create store_ads table for advertisement banners

CREATE TABLE IF NOT EXISTS `store_ads` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `clinic_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `image_url` varchar(500) NOT NULL,
  `link` varchar(500),
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `clinic_id` (`clinic_id`),
  KEY `status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample system-wide ads (no clinic_id = system ads)
INSERT INTO `store_ads` (`clinic_id`, `title`, `description`, `image_url`, `link`, `status`) VALUES
(NULL, 'عرض خاص على طعام الكلاب', 'خصم 20% على جميع أنواع طعام الكلاب', 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800', '/store?category=food', 'active'),
(NULL, 'منتجات القطط المميزة', 'احصل على أفضل منتجات العناية بالقطط', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800', '/store?animal=cats', 'active'),
(NULL, 'خدمات العيادات البيطرية', 'احجز موعد مع أفضل العيادات البيطرية', 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800', '/clinics', 'active');
