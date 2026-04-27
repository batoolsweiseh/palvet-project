# 🔐 Security Checklist - قائمة الأمان قبل النشر

## ✅ قاعدة البيانات

- [ ] تغيير username و password الافتراضي
- [ ] استخدام كلمة مرور قوية (12+ حرف، أرقام، رموز)
- [ ] منح صلاحيات محددة فقط (لا تستخدم root)
- [ ] تفعيل SSL للاتصال بقاعدة البيانات
- [ ] إخفاء رسائل الأخطاء التفصيلية
- [ ] استخدام Prepared Statements (تم ✅)
- [ ] تفعيل Binary Logging للنسخ الاحتياطي

## ✅ PHP Backend

- [ ] تعطيل `display_errors` في الإنتاج
- [ ] تفعيل `log_errors` وتحديد مسار الـ log
- [ ] تحديد `upload_max_filesize` و `post_max_size`
- [ ] تفعيل `open_basedir` للحد من الوصول
- [ ] تعطيل الدوال الخطرة: `eval()`, `exec()`, `system()`
- [ ] استخدام `password_hash()` للكلمات السرية (تم ✅)
- [ ] التحقق من جميع المدخلات (Input Validation)
- [ ] استخدام CSRF Tokens للنماذج
- [ ] تحديد Session timeout مناسب

## ✅ ملفات الإعدادات

- [ ] نقل `.env` خارج public_html
- [ ] حماية `.env` عبر .htaccess
- [ ] عدم رفع `.git` للسيرفر
- [ ] حذف ملفات الاختبار والـ debug
- [ ] حماية `config.php` و `database.php`
- [ ] تشفير البيانات الحساسة في الـ config

## ✅ رفع الملفات (File Upload)

- [ ] التحقق من نوع الملف (MIME type)
- [ ] تحديد حجم أقصى للملفات
- [ ] إعادة تسمية الملفات المرفوعة
- [ ] حفظ الملفات خارج public directory
- [ ] منع تنفيذ PHP في مجلد uploads
- [ ] فحص الملفات من الفيروسات (إن أمكن)

## ✅ HTTPS/SSL

- [ ] تثبيت SSL Certificate (Let's Encrypt مجاني)
- [ ] إجبار HTTPS عبر .htaccess
- [ ] تحديث جميع الروابط لـ https://
- [ ] تفعيل HSTS Header
- [ ] التحقق من صلاحية الشهادة

## ✅ Headers الأمنية

- [ ] X-Frame-Options: SAMEORIGIN
- [ ] X-XSS-Protection: 1; mode=block
- [ ] X-Content-Type-Options: nosniff
- [ ] Content-Security-Policy
- [ ] Referrer-Policy
- [ ] Strict-Transport-Security (HSTS)

## ✅ Authentication & Authorization

- [ ] استخدام Sessions آمنة
- [ ] تفعيل `session.cookie_httponly`
- [ ] تفعيل `session.cookie_secure` (HTTPS)
- [ ] تحديد `session.cookie_samesite`
- [ ] Rate Limiting لمحاولات تسجيل الدخول
- [ ] Logout يحذف Session بالكامل
- [ ] التحقق من الصلاحيات في كل API request

## ✅ SQL Injection Prevention

- [ ] استخدام PDO Prepared Statements (تم ✅)
- [ ] عدم استخدام `mysql_*` functions
- [ ] التحقق من نوع البيانات
- [ ] Escaping المدخلات
- [ ] استخدام Whitelist للقيم المسموحة

## ✅ XSS Prevention

- [ ] استخدام `htmlspecialchars()` للعرض
- [ ] تفعيل Content Security Policy
- [ ] التحقق من المدخلات
- [ ] عدم استخدام `eval()` في JavaScript
- [ ] Sanitize البيانات قبل الحفظ

## ✅ CSRF Prevention

- [ ] استخدام CSRF Tokens
- [ ] التحقق من Origin/Referer Headers
- [ ] استخدام SameSite Cookies
- [ ] تحديد عمر قصير للـ Tokens

## ✅ صلاحيات الملفات

```bash
# المجلدات
chmod 755 public_html/
chmod 755 php-backend/
chmod 755 php-backend/api/

# الملفات
chmod 644 *.php
chmod 644 *.html
chmod 644 *.css
chmod 644 *.js

# Config files (أكثر أماناً)
chmod 600 .env
chmod 600 config/*.php

# Uploads (قابل للكتابة)
chmod 755 uploads/
chmod 644 uploads/*

# Logs (قابل للكتابة)
chmod 755 logs/
chmod 644 logs/*.log
```

## ✅ النسخ الاحتياطي

- [ ] Backup يومي لقاعدة البيانات
- [ ] Backup أسبوعي للملفات
- [ ] اختبار استعادة Backup
- [ ] حفظ Backups في مكان آمن (خارج السيرفر)
- [ ] تشفير Backups الحساسة

## ✅ المراقبة والـ Logs

- [ ] تفعيل Error Logging
- [ ] مراقبة Access Logs
- [ ] تنبيهات للأنشطة المشبوهة
- [ ] مراجعة Logs بانتظام
- [ ] حذف Logs القديمة تلقائياً

## ✅ التحديثات

- [ ] تحديث PHP لآخر إصدار
- [ ] تحديث MySQL/MariaDB
- [ ] تحديث Apache/Nginx
- [ ] تحديث المكتبات (Composer, NPM)
- [ ] متابعة Security Advisories

## ✅ اختبارات الأمان

- [ ] فحص SQL Injection
- [ ] فحص XSS
- [ ] فحص CSRF
- [ ] فحص File Upload Vulnerabilities
- [ ] فحص Authentication Bypass
- [ ] استخدام أدوات مثل:
  - OWASP ZAP
  - Burp Suite
  - Nikto
  - SQLMap

## ✅ إعدادات إضافية

- [ ] تعطيل Directory Listing
- [ ] إخفاء PHP Version
- [ ] تعطيل Server Signature
- [ ] استخدام WAF (Web Application Firewall)
- [ ] تفعيل Fail2Ban
- [ ] استخدام CDN مع DDoS Protection

## 🚨 في حالة الاختراق

1. **فوراً:**
   - إيقاف الموقع مؤقتاً
   - تغيير جميع كلمات المرور
   - فحص الملفات المعدلة

2. **التحقيق:**
   - مراجعة Access Logs
   - فحص قاعدة البيانات
   - البحث عن Backdoors

3. **الإصلاح:**
   - استعادة من Backup نظيف
   - تحديث جميع المكونات
   - سد الثغرة الأمنية

4. **الوقاية:**
   - تحسين الأمان
   - مراقبة مستمرة
   - تدريب الفريق

---

## 📞 موارد مفيدة

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [PHP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/PHP_Configuration_Cheat_Sheet.html)
- [Mozilla Security Guidelines](https://infosec.mozilla.org/guidelines/web_security)

---

**تذكر: الأمان ليس خطوة واحدة، بل عملية مستمرة! 🔒**
