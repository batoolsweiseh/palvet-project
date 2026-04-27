# 🐾 Pets Management System - نظام إدارة الحيوانات الأليفة

نظام شامل لإدارة الحيوانات الأليفة، العيادات البيطرية، التبني، والطوارئ.

## 📋 المحتويات

- [الميزات](#-الميزات)
- [المتطلبات](#-المتطلبات)
- [التثبيت](#-التثبيت)
- [النشر](#-النشر)
- [الأمان](#-الأمان)
- [الدعم](#-الدعم)

---

## ✨ الميزات

### للمستخدمين (أصحاب الحيوانات):
- ✅ إدارة ملفات الحيوانات الأليفة
- ✅ حجز مواعيد مع العيادات
- ✅ السجلات الطبية الإلكترونية
- ✅ نظام التبني
- ✅ الإبلاغ عن حالات الطوارئ
- ✅ البحث عن عيادات قريبة
- ✅ متجر المنتجات البيطرية

### للعيادات البيطرية:
- ✅ إدارة المواعيد
- ✅ ملفات المرضى
- ✅ السجلات الطبية
- ✅ إدارة المنتجات
- ✅ الإشعارات والتنبيهات
- ✅ التقارير والإحصائيات

### ميزات عامة:
- ✅ واجهة عربية كاملة
- ✅ تصميم متجاوب (Mobile-Friendly)
- ✅ نظام إشعارات فوري
- ✅ رفع وإدارة الصور
- ✅ بحث وفلترة متقدمة

---

## 🔧 المتطلبات

### Development:
- Node.js 16+
- PHP 7.4+
- MySQL 5.7+
- XAMPP/WAMP (للتطوير المحلي)

### Production:
- PHP 7.4+ with extensions:
  - PDO
  - MySQL
  - GD/Imagick
  - mbstring
  - JSON
- MySQL 5.7+ / MariaDB 10.3+
- Apache/Nginx with mod_rewrite
- SSL Certificate
- 512MB+ RAM
- 1GB+ Disk Space

---

## 🚀 التثبيت

### 1. Clone المشروع
```bash
git clone https://github.com/your-repo/pets-project.git
cd pets-project
```

### 2. تثبيت Dependencies
```bash
# Frontend
npm install

# Backend (إذا كنت تستخدم Composer)
cd php-backend
composer install
```

### 3. إعداد قاعدة البيانات
```sql
-- إنشاء Database
CREATE DATABASE veterinary_clinics CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- استيراد Schema
mysql -u root -p veterinary_clinics < database_schema.sql

-- تطبيق Migrations
mysql -u root -p veterinary_clinics < php-backend/database_updates/migration_*.sql
```

### 4. إعداد Environment
```bash
# نسخ ملف Environment
cp .env.example .env

# تعديل الإعدادات
nano .env
```

### 5. تشغيل المشروع
```bash
# Development mode
npm run dev

# سيعمل على http://localhost:5173
```

---

## 📦 النشر (Production)

راجع [دليل النشر الكامل](DEPLOYMENT_GUIDE.md) للتفاصيل.

### خطوات سريعة:

1. **Build Frontend:**
```bash
npm run build
```

2. **رفع الملفات:**
   - `dist/` → `/public_html/`
   - `php-backend/` → `/public_html/php-backend/`

3. **إعداد Database:**
   - إنشاء database جديد
   - استيراد schema
   - تطبيق migrations

4. **تحديث الإعدادات:**
   - تعديل `.env`
   - تحديث database credentials
   - تفعيل HTTPS

5. **اختبار:**
   - التأكد من عمل جميع الميزات
   - فحص الأمان
   - اختبار الأداء

---

## 🔐 الأمان

راجع [قائمة الأمان](SECURITY_CHECKLIST.md) للتفاصيل الكاملة.

### نقاط مهمة:
- ✅ جميع كلمات المرور مشفرة (bcrypt)
- ✅ Prepared Statements لمنع SQL Injection
- ✅ CSRF Protection
- ✅ XSS Prevention
- ✅ Secure File Uploads
- ✅ HTTPS Only (في الإنتاج)
- ✅ Rate Limiting
- ✅ Session Security

---

## 📁 هيكل المشروع

```
pets-project/
├── src/                    # React Frontend
│   ├── components/         # مكونات React
│   ├── pages/             # صفحات التطبيق
│   ├── hooks/             # Custom Hooks
│   ├── utils/             # Utilities
│   └── context/           # Context Providers
│
├── php-backend/           # PHP Backend
│   ├── api/              # API Endpoints
│   │   ├── auth/         # Authentication
│   │   ├── petOwner/     # Pet Owner APIs
│   │   ├── clinic/       # Clinic APIs
│   │   └── shared/       # Shared APIs
│   ├── config/           # Configuration
│   ├── uploads/          # Uploaded Files
│   └── database_updates/ # SQL Migrations
│
├── public/               # Static Assets
├── dist/                 # Production Build
└── docs/                 # Documentation
```

---

## 🛠️ التطوير

### تشغيل Development Server:
```bash
npm run dev
```

### Build للإنتاج:
```bash
npm run build
```

### Linting:
```bash
npm run lint
```

### Testing:
```bash
npm run test
```

---

## 📊 Database Schema

### الجداول الرئيسية:
- `users` - المستخدمين (أصحاب حيوانات + عيادات)
- `pets` - الحيوانات الأليفة
- `clinics` - العيادات البيطرية
- `appointments` - المواعيد
- `medical_records` - السجلات الطبية
- `adoption_pets` - حيوانات التبني
- `emergency_reports` - بلاغات الطوارئ
- `products` - المنتجات
- `notifications` - الإشعارات

---

## 🔄 API Endpoints

### Authentication:
- `POST /api/auth/register.php` - تسجيل مستخدم جديد
- `POST /api/auth/login.php` - تسجيل الدخول
- `POST /api/auth/logout.php` - تسجيل الخروج

### Pet Owner:
- `GET /api/petOwner/pets.php` - قائمة الحيوانات
- `POST /api/petOwner/pets.php` - إضافة حيوان
- `PUT /api/petOwner/pets.php` - تعديل حيوان
- `DELETE /api/petOwner/pets.php` - حذف حيوان

### Clinic:
- `GET /api/clinic/appointments.php` - المواعيد
- `POST /api/clinic/appointments.php` - حجز موعد
- `GET /api/clinic/medical-records.php` - السجلات الطبية

### Shared:
- `GET /api/shared/emergency.php` - حالات الطوارئ
- `POST /api/shared/emergency.php` - إبلاغ عن طارئ
- `GET /api/shared/get_nearby_clinics.php` - العيادات القريبة

---

## 🐛 استكشاف الأخطاء

### مشكلة: لا يمكن الاتصال بقاعدة البيانات
**الحل:**
1. تحقق من إعدادات `.env`
2. تأكد من تشغيل MySQL
3. تحقق من صلاحيات المستخدم

### مشكلة: 404 على API endpoints
**الحل:**
1. تحقق من `.htaccess`
2. تأكد من تفعيل `mod_rewrite`
3. راجع مسارات الملفات

### مشكلة: رفع الصور لا يعمل
**الحل:**
1. تحقق من صلاحيات مجلد `uploads/`
2. تحقق من `upload_max_filesize` في PHP
3. تأكد من وجود المجلد

---

## 📝 المساهمة

نرحب بالمساهمات! يرجى:
1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للـ branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

---

## 📄 الترخيص

هذا المشروع مرخص تحت [MIT License](LICENSE).

---

## 👥 الفريق

- **المطور الرئيسي:** [اسمك]
- **المساهمون:** [قائمة المساهمين]

---

## 📞 الدعم والتواصل

- **البريد الإلكتروني:** support@example.com
- **الموقع:** https://example.com
- **GitHub Issues:** [رابط Issues]

---

## 🙏 شكر وتقدير

شكراً لجميع المساهمين والمكتبات المستخدمة:
- React
- Vite
- Lucide Icons
- React Hot Toast
- وغيرها...

---

**صُنع بـ ❤️ في فلسطين 🇵🇸**
