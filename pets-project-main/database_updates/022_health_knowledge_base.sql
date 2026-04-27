-- 022_health_knowledge_base.sql
-- Create knowledge base for health alerts and AI analysis

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `health_knowledge_base` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `condition_key` VARCHAR(255) NOT NULL,
    `title` VARCHAR(255) DEFAULT NULL,
    `content` TEXT NOT NULL,
    `alert_type` VARCHAR(50) DEFAULT 'warning',
    `icon` VARCHAR(50) DEFAULT 'alert-circle',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Data for AI Health Alerts
INSERT INTO `health_knowledge_base` (`condition_key`, `title`, `content`, `alert_type`, `icon`) VALUES
('asthma', 'تنبيه: الربو', 'تأكد من إبعاد الحيوان عن الدخان والعطور القوية. استخدم أجهزة تنقية الهواء.', 'warning', 'wind'),
('ربو', 'تنبيه: الربو', 'تأكد من إبعاد الحيوان عن الدخان والعطور القوية. استخدم أجهزة تنقية الهواء.', 'warning', 'wind'),
('rabies', 'خطر: السعار', 'يجب عزل الحيوان فوراً والاتصال بالجهات الصحية المختصة. هذا المرض خطير جداً.', 'danger', 'alert-triangle'),
('سعار', 'خطر: السعار', 'يجب عزل الحيوان فوراً والاتصال بالجهات الصحية المختصة. هذا المرض خطير جداً.', 'danger', 'alert-triangle'),
('allergy', 'تنبيه: حساسية', 'حاول تحديد مسببات الحساسية وتجنبها. قد يساعد تنظيف الفراش بانتظام.', 'info', 'activity'),
('حساسية', 'تنبيه: حساسية', 'حاول تحديد مسببات الحساسية وتجنبها. قد يساعد تنظيف الفراش بانتظام.', 'info', 'activity'),
('obesity', 'تنبيه: سمنة', 'قلل من كمية الوجبات وزد من عدد مرات التمرين اليومي.', 'warning', 'trending-up'),
('سمنة', 'تنبيه: سمنة', 'قلل من كمية الوجبات وزد من عدد مرات التمرين اليومي.', 'warning', 'trending-up'),
('بدانة', 'تنبيه: سمنة', 'قلل من كمية الوجبات وزد من عدد مرات التمرين اليومي.', 'warning', 'trending-up'),
('diabetes', 'تنبيه: السكري', 'التزم بجدول الأنسولين المحدد من قبل الطبيب ونوع الغذاء الخاص.', 'warning', 'droplet'),
('سكري', 'تنبيه: السكري', 'التزم بجدول الأنسولين المحدد من قبل الطبيب ونوع الغذاء الخاص.', 'warning', 'droplet'),
('fracture', 'تنبيه: كسر', 'تجنب تحريك الحيوان كثيراً ووفّر له مكاناً مريحاً ومنخفضاً.', 'warning', 'zap'),
('كسر', 'تنبيه: كسر', 'تجنب تحريك الحيوان كثيراً ووفّر له مكاناً مريحاً ومنخفضاً.', 'warning', 'zap'),
('fever', 'تنبيه: حمى', 'راقب درجة الحرارة باستمرار وقدم الكثير من السوائل.', 'warning', 'thermometer'),
('حمى', 'تنبيه: حمى', 'راقب درجة الحرارة باستمرار وقدم الكثير من السوائل.', 'warning', 'thermometer'),
('حرارة', 'تنبيه: حمى', 'راقب درجة الحرارة باستمرار وقدم الكثير من السوائل.', 'warning', 'thermometer'),
('poisoning', 'خطر: تسمم', 'اتصل بالطبيب البيطري فوراً ولا تحاول تحفيز القيء دون استشارة.', 'danger', 'alert-octagon'),
('تسمم', 'خطر: تسمم', 'اتصل بالطبيب البيطري فوراً ولا تحاول تحفيز القيء دون استشارة.', 'danger', 'alert-octagon');

SET FOREIGN_KEY_CHECKS = 1;
