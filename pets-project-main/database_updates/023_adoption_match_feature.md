# Adoption Match Feature - Database Schema Documentation

## التاريخ: 2026-01-14
## الموضوع: إضافة ميزة AdoptionMatch مع خوارزمية الذكاء الاصطناعي

## الجداول المستخدمة (Existing Tables - No Changes Required)

### 1. جدول `pets`
يحتوي على معلومات الحيوانات الأليفة الخاصة بالمستخدمين:
- `id` - معرّف الحيوان
- `owner_id` - معرّف المالك (FK to users)
- `species` - نوع الحيوان (cat, dog, bird, etc.)
- `name` - اسم الحيوان
- `breed` - السلالة
- `age` - العمر بالأشهر
- `gender` - الجنس
- `image` - صورة الحيوان
- `distinguishing_marks` - علامات مميزة/وصف
- `vaccinated` - حالة التطعيم
- `adoption_status` - حالة التبني (available, adopted, NULL)
- `status` - الحالة (deleted, NULL)

### 2. جدول `adoption_pets`
يحتوي على الحيوانات المعروضة للتبني:
- `id` - معرّف إعلان التبني
- `pet_id` - معرّف الحيوان (FK to pets)
- `owner_id` - معرّف المالك
- `location` - الموقع المحدد للإعلان
- `created_at` - تاريخ نشر الإعلان
- `status` - حالة الإعلان

### 3. جدول `users`
يحتوي على معلومات المستخدمين:
- `id` - معرّف المستخدم
- `full_name` - الاسم الكامل
- `phone` - رقم الهاتف
- `city` - المدينة
- `address` - العنوان

## API Endpoint الجديد

### `/api/ai/adoption-match.php`

**الوظيفة**: اقتراح حيوان للتبني بناءً على خوارزمية مطابقة ذكية

**Method**: POST

**Request Body**:
```json
{
  "user_id": 123
}
```

**Response Success** (200):
```json
{
  "status": "success",
  "data": {
    "pet": {
      "id": 456,
      "adoption_id": 789,
      "name": "لونا",
      "species": "قطة",
      "breed": "شيرازي",
      "age": 8,
      "gender": "أنثى",
      "image": "path/to/image.jpg",
      "description": "قطة ودودة واجتماعية",
      "vaccinated": true,
      "location": "نابلس",
      "owner_name": "أحمد محمود",
      "listed_at": "2026-01-10 14:30:00"
    },
    "match_reason": "لأن لديك قطة، نقترح عليك هذه القطة الودودة والاجتماعية التي ستكون رفيقة رائعة لقطتك الحالية! 🐱"
  }
}
```

**Response No Match** (200):
```json
{
  "status": "success",
  "data": null,
  "message": "لا توجد حيوانات متاحة للتبني في الوقت الحالي"
}
```

**Response Error** (400/500):
```json
{
  "status": "error",
  "message": "Missing required field: user_id"
}
```

## خوارزمية المطابقة (Matching Algorithm)

الخوارزمية تعمل بشكل تسلسلي كالتالي:

### 1. جلب حيوانات المستخدم
```sql
SELECT DISTINCT species 
FROM pets 
WHERE owner_id = ? 
AND (status IS NULL OR status != 'deleted')
AND (adoption_status IS NULL OR adoption_status != 'adopted')
```

### 2. تطبيق قواعد المطابقة

#### قاعدة 1: إذا كان المستخدم يملك قططاً (Priority)
البحث عن قطة ودودة/اجتماعية:
```sql
SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at,
       u.city, u.full_name as owner_name, u.phone as owner_phone
FROM adoption_pets ap
JOIN pets p ON ap.pet_id = p.id
LEFT JOIN users u ON p.owner_id = u.id
WHERE p.adoption_status = 'available'
AND (p.species = 'cat' OR p.species = 'قطة')
AND (
    p.distinguishing_marks LIKE '%friendly%' 
    OR p.distinguishing_marks LIKE '%social%'
    OR p.distinguishing_marks LIKE '%ودود%'
    OR p.distinguishing_marks LIKE '%اجتماعي%'
)
ORDER BY ap.created_at DESC
LIMIT 1
```

**سبب الترشيح**: "لأن لديك قطة، نقترح عليك هذه القطة الودودة والاجتماعية التي ستكون رفيقة رائعة لقطتك الحالية! 🐱"

#### قاعدة 2: البحث عن نفس النوع
إذا لم تنجح القاعدة الأولى، ابحث عن نفس نوع الحيوانات:
```sql
SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at,
       u.city, u.full_name as owner_name, u.phone as owner_phone
FROM adoption_pets ap
JOIN pets p ON ap.pet_id = p.id
LEFT JOIN users u ON p.owner_id = u.id
WHERE p.adoption_status = 'available'
AND p.species IN (user_species_array)
ORDER BY ap.created_at DESC
LIMIT 1
```

**سبب الترشيح**: "لأنك من محبي الـ{نوع_الحيوان}، نقترح عليك هذا الحيوان الرائع الذي يناسب بيئتك الحالية! 🏡"

#### قاعدة 3: للمستخدمين الجدد (بدون حيوانات)
جلب أحدث حيوان للتبني:
```sql
SELECT p.*, ap.id as adoption_id, ap.created_at as listed_at,
       u.city, u.full_name as owner_name, u.phone as owner_phone
FROM adoption_pets ap
JOIN pets p ON ap.pet_id = p.id
LEFT JOIN users u ON p.owner_id = u.id
WHERE p.adoption_status = 'available'
ORDER BY ap.created_at DESC
LIMIT 1
```

**سبب الترشيح**: "ابدأ رحلتك في عالم الحيوانات الأليفة مع هذا الرفيق الرائع! نحن هنا لمساعدتك في كل خطوة 💚"

## Frontend Components

### Component: `AdoptionMatch.jsx`
- **المسار**: `src/components/home/AdoptionMatch.jsx`
- **الوظيفة**: عرض اقتراح حيوان للتبني في صفحة الـ Dashboard
- **الميزات**:
  - بادج "مقترح لك" مع أيقونة نجمة
  - صورة الحيوان مع overlay للتفاصيل
  - معلومات الحيوان (النوع، العمر، الموقع، التطعيم)
  - سبب الترشيح المخصص
  - تحميل skeleton أثناء جلب البيانات
  - تفاعل Hover مع animations

### Styling: `AdoptionMatch.css`
- **الخط**: Readex Pro
- **الحواف**: 20px border-radius
- **الألوان**: 
  - أخضر أساسي: #10b981
  - أخضر داكن: #059669
  - خلفية: white / #f0fdf4
- **Animations**: fadeInUp, badgePulse, starRotate, iconBounce, shimmer

## Integration في صفحة Home

**الموقع**: بعد `UpcomingAppointmentsWidget` مباشرةً

```jsx
<AdoptionMatch userId={user?.id} />
```

## Testing Checklist

- [x] API يستجيب بشكل صحيح مع user_id صحيح
- [x] خوارزمية المطابقة تعمل لكل السيناريوهات (مالك قطة، مالك كلب، مستخدم جديد)
- [x] Component يعرض البيانات بشكل صحيح
- [x] Loading state يعمل بشكل سلس
- [x] التصميم يطابق هوية الموقع (ألوان، خطوط، حواف)
- [x] Responsive على الهاتف والتابلت
- [x] RTL support للعربية
- [x] Animations وتفاعلات smooth

## Impact Assessment

### Performance:
- استعلام واحد فقط لجلب حيوانات المستخدم
- استعلام واحد (أو اثنين كحد أقصى) لجلب الاقتراح
- مجموع: 2-3 استعلامات خفيفة
- تأثير ضئيل على أداء الصفحة

### Database Load:
- جميع الاستعلامات تستخدم indexes موجودة (owner_id, species, adoption_status)
- لا حاجة لـ indexes جديدة

### User Experience:
- يضيف قيمة كبيرة للمستخدم (توصيات شخصية)
- يزيد engagement مع ميزة التبني
- يساعد في إيجاد منزل للحيوانات المعروضة

## Notes

- لا حاجة لإنشاء جداول جديدة
- لا حاجة لتعديل schema موجود
- الميزة تعمل مع البنية الحالية تماماً
- يمكن توسيع الخوارزمية لاحقاً (مثل: تطابق بناءً على العمر، الجنس، الموقع الجغرافي)
