-- بيانات تجريبية لقاعدة بيانات حيواناتي
-- Sample Data for My Pets Database

USE `pets_management`;

-- إدراج مالك افتراضي
INSERT INTO `owners` (`id`, `name`, `email`, `phone`, `address`) VALUES
(1, 'مالك افتراضي', 'owner@example.com', '0599123456', 'رام الله، فلسطين');

-- إدراج حيوانات أليفة تجريبية
INSERT INTO `pets` (`id`, `owner_id`, `name`, `species`, `breed`, `age`, `gender`, `weight`, `color`, `image`, `vaccinated`, `health_status`, `added_date`) VALUES
(1701234567890, 1, 'ماكس', 'dog', 'جيرمن شيبرد', 3, 'male', 32.5, 'بني وأسود', 'https://images.unsplash.com/photo-1568572933382-74d440642117?w=800', TRUE, 'healthy', '2024/01/15'),
(1701234567891, 1, 'لونا', 'cat', 'شيرازي', 2, 'female', 4.2, 'أبيض', 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800', TRUE, 'healthy', '2024/03/20'),
(1701234567892, 1, 'تشارلي', 'dog', 'جولدن ريتريفر', 5, 'male', 28.0, 'ذهبي', 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=800', TRUE, 'healthy', '2023/11/10'),
(1701234567893, 1, 'بيلا', 'cat', 'سيامي', 1, 'female', 3.5, 'كريمي', 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=800', FALSE, 'healthy', '2024/06/05');

-- إدراج حالات طبية تجريبية
INSERT INTO `medical_conditions` (`id`, `pet_id`, `name`, `diagnosed_date`, `notes`) VALUES
(1, 1701234567890, 'حساسية جلدية', '2024-02-10', 'حساسية موسمية تحتاج متابعة');

-- إدراج حساسية تجريبية
INSERT INTO `allergies` (`id`, `pet_id`, `name`, `severity`, `notes`) VALUES
(1, 1701234567891, 'حساسية من الدجاج', 'moderate', 'تجنب الطعام المحتوي على الدجاج');

-- إدراج تطعيمات تجريبية
INSERT INTO `vaccinations` (`id`, `pet_id`, `name`, `date`, `next_due`, `vet`, `notes`) VALUES
(1, 1701234567890, 'تطعيم الكلب الثلاثي', '2024-01-20', '2025-01-20', 'د. أحمد محمود', 'تطعيم سنوي'),
(2, 1701234567891, 'تطعيم القطط الرباعي', '2024-04-01', '2025-04-01', 'د. سارة خالد', 'تطعيم سنوي'),
(3, 1701234567892, 'تطعيم داء الكلب', '2024-02-15', '2025-02-15', 'د. أحمد محمود', 'تطعيم إلزامي');

-- إدراج مواعيد تجريبية
INSERT INTO `appointments` (`pet_id`, `appointment_date`, `reason`, `vet_name`, `clinic_name`, `status`, `notes`) VALUES
(1701234567890, '2024-12-15 10:00:00', 'فحص دوري', 'د. أحمد محمود', 'عيادة الرحمة البيطرية', 'scheduled', 'فحص شامل'),
(1701234567891, '2024-12-20 14:30:00', 'تطعيم', 'د. سارة خالد', 'مركز العناية بالحيوانات', 'scheduled', 'تطعيم سنوي');
