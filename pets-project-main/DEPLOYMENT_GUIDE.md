# 🚀 دليل نشر مشروع Pets Management System

## 📋 المتطلبات الأساسية

### Server Requirements:
- **PHP**: 7.4 أو أحدث
- **MySQL**: 5.7 أو أحدث
- **Apache/Nginx**: مع mod_rewrite
- **SSL Certificate**: للـ HTTPS (مطلوب)
- **Node.js**: 16+ (للـ build فقط)

### Hosting Recommendations:
- **Shared Hosting**: SiteGround, Bluehost, HostGator
- **VPS**: DigitalOcean, Linode, Vultr
- **Cloud**: AWS, Google Cloud, Azure

---

## 🔧 خطوات النشر

### المرحلة 1️⃣: تجهيز الملفات

#### 1. Build الـ Frontend
```bash
# في مجلد المشروع الرئيسي
cd c:\Users\hp\Downloads\pets-project-main\pets-project-main

# تثبيت Dependencies (إذا لم يتم)
npm install

# عمل Production Build
npm run build
```

هذا سينشئ مجلد `dist` يحتوي على الملفات المحسّنة.

#### 2. تجهيز ملفات Backend
```bash
# نسخ مجلد php-backend كامل
# تأكد من تضمين:
- api/
- config/
- uploads/
- database_updates/
- .htaccess
```

---

### المرحلة 2️⃣: إعداد قاعدة البيانات

#### 1. إنشاء Database على السيرفر
```sql
CREATE DATABASE veterinary_clinics CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2. إنشاء مستخدم آمن
```sql
CREATE USER 'pets_user'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON veterinary_clinics.* TO 'pets_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 3. استيراد الـ Schema
```bash
# رفع ملف database schema
mysql -u pets_user -p veterinary_clinics < database_schema.sql

# تطبيق Migrations
mysql -u pets_user -p veterinary_clinics < database_updates/migration_20251212_*.sql
```

---

### المرحلة 3️⃣: رفع الملفات

#### 1. رفع Frontend (مجلد dist)
```
/public_html/
  ├── index.html
  ├── assets/
  │   ├── index-[hash].js
  │   ├── index-[hash].css
  │   └── images/
  └── ...
```

#### 2. رفع Backend
```
/public_html/php-backend/
  ├── api/
  ├── config/
  ├── uploads/
  ├── database_updates/
  └── .htaccess
```

---

### المرحلة 4️⃣: إعداد Environment Variables

#### إنشاء ملف `.env` على السيرفر:
```bash
# في مجلد php-backend
nano .env
```

#### محتوى الملف:
```env
DB_HOST=localhost
DB_NAME=veterinary_clinics
DB_USER=pets_user
DB_PASSWORD=your_secure_password

APP_ENV=production
DEBUG_MODE=false
ERROR_REPORTING=false

API_BASE_URL=https://yourdomain.com/php-backend/api
```

#### تحديث database.php لقراءة .env:
```php
// في أول السكريبت
if (file_exists(__DIR__ . '/../../.env')) {
    $lines = file(__DIR__ . '/../../.env', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos($line, '=') !== false && strpos($line, '#') !== 0) {
            list($key, $value) = explode('=', $line, 2);
            putenv(trim($key) . '=' . trim($value));
        }
    }
}
```

---

### المرحلة 5️⃣: إعدادات الأمان

#### 1. تفعيل HTTPS
```apache
# في .htaccess الرئيسي
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

#### 2. حماية المجلدات الحساسة
```apache
# في php-backend/.htaccess
<FilesMatch "^\.env">
    Order allow,deny
    Deny from all
</FilesMatch>
```

#### 3. تعطيل عرض الأخطاء
```php
// في php.ini أو .htaccess
display_errors = Off
log_errors = On
error_log = /path/to/error.log
```

#### 4. صلاحيات الملفات
```bash
# المجلدات
chmod 755 public_html/
chmod 755 php-backend/

# الملفات
chmod 644 *.php
chmod 644 *.html

# مجلد Uploads (قابل للكتابة)
chmod 755 php-backend/uploads/
chmod 644 php-backend/uploads/*
```

---

### المرحلة 6️⃣: اختبار ما بعد النشر

#### ✅ Checklist:
- [ ] الصفحة الرئيسية تفتح بدون أخطاء
- [ ] تسجيل الدخول يعمل
- [ ] رفع الصور يعمل
- [ ] قاعدة البيانات متصلة
- [ ] HTTPS مفعّل
- [ ] لا توجد رسائل خطأ ظاهرة
- [ ] الموقع سريع (أقل من 3 ثواني)

#### اختبار API:
```bash
# Test database connection
curl https://yourdomain.com/php-backend/api/test.php

# Test authentication
curl -X POST https://yourdomain.com/php-backend/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

---

### المرحلة 7️⃣: النسخ الاحتياطي

#### 1. Backup تلقائي للـ Database
```bash
# إنشاء cron job
0 2 * * * mysqldump -u pets_user -p'password' veterinary_clinics > /backups/db_$(date +\%Y\%m\%d).sql
```

#### 2. Backup الملفات
```bash
# Weekly backup
0 3 * * 0 tar -czf /backups/files_$(date +\%Y\%m\%d).tar.gz /public_html/
```

---

## 🔍 استكشاف الأخطاء

### مشكلة: Database Connection Error
**الحل:**
1. تحقق من بيانات الاتصال في `.env`
2. تأكد من أن المستخدم لديه صلاحيات
3. تحقق من أن MySQL يعمل

### مشكلة: 404 Not Found للـ API
**الحل:**
1. تحقق من `.htaccess`
2. تأكد من تفعيل `mod_rewrite`
3. تحقق من مسارات الملفات

### مشكلة: رفع الصور لا يعمل
**الحل:**
1. تحقق من صلاحيات مجلد `uploads/` (755)
2. تحقق من `upload_max_filesize` في PHP
3. تأكد من وجود المجلد

### مشكلة: الموقع بطيء
**الحل:**
1. تفعيل Caching
2. تحسين الصور
3. استخدام CDN
4. تفعيل Gzip Compression

---

## 📊 تحسين الأداء

### 1. Database Optimization
```sql
-- إضافة Indexes
ALTER TABLE pets ADD INDEX idx_owner (owner_id);
ALTER TABLE emergency_reports ADD INDEX idx_status (status);
ALTER TABLE adoption_pets ADD INDEX idx_status (status);
```

### 2. PHP Optimization
```ini
# في php.ini
opcache.enable=1
opcache.memory_consumption=128
opcache.max_accelerated_files=10000
```

### 3. Frontend Optimization
- استخدام CDN للـ assets
- تفعيل Browser Caching
- Lazy Loading للصور
- Code Splitting

---

## 🔐 نصائح أمنية إضافية

1. **تغيير كلمات المرور بانتظام**
2. **استخدام SSL/TLS فقط**
3. **تحديث PHP والمكتبات باستمرار**
4. **مراقبة Logs بانتظام**
5. **استخدام WAF (Web Application Firewall)**
6. **عمل Backup يومي**
7. **تفعيل Two-Factor Authentication**

---

## 📞 الدعم الفني

في حال واجهت أي مشكلة:
1. راجع ملفات الـ Logs
2. تحقق من الـ Checklist أعلاه
3. ابحث عن الخطأ في Google
4. اتصل بالدعم الفني للاستضافة

---

## ✅ النشر النهائي

بعد التأكد من كل شيء:
1. ✅ اختبار شامل
2. ✅ Backup كامل
3. ✅ تفعيل HTTPS
4. ✅ تحسين الأداء
5. ✅ مراقبة الـ Logs

**الآن موقعك جاهز للعمل! 🎉**

---

## 📝 ملاحظات مهمة

- احتفظ بنسخة من الـ `.env` في مكان آمن
- لا ترفع ملفات `.git` للسيرفر
- احذف ملفات الاختبار قبل النشر
- راقب استخدام الموارد (CPU/RAM/Disk)
