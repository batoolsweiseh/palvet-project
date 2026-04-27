# Database Migrations

This folder contains SQL migration files for database schema changes.

## Migration Files (2025-12-12)

### 1. migration_20251212_make_emergency_description_optional.sql
**Purpose:** Make description field optional in emergency reports
- Modifies `emergency_reports.description` to allow NULL
- Modifies `emergency_reports.reporter_name` to allow NULL
- **Reason:** Users should be able to submit emergency reports without detailed description

### 2. migration_20251212_pets_age_support_months.sql
**Purpose:** Support pet age in months (not just years)
- Changes `pets.age` from INT to FLOAT
- Allows fractional years (e.g., 0.5 = 6 months, 0.25 = 3 months)
- **Reason:** Display accurate age for young pets (e.g., "6 أشهر" instead of "0 سنوات")

### 3. migration_20251212_add_city_to_users.sql
**Purpose:** Add location fields to users table
- Adds `users.city` VARCHAR(100)
- Adds `users.address` TEXT
- **Reason:** Enable location-based features (nearby clinics, local adoption listings)

### 4. migration_20251212_add_category_to_products.php
**Purpose:** Add category column to products table
- Adds `products.category` VARCHAR(50)
- Sets default category 'general' for existing products
- Adds index for better performance
- **Reason:** Enable product categorization (food, accessories, grooming, toys, etc.)
- **How to run:** `php database_updates/migration_20251212_add_category_to_products.php`

### 5. add_royalcarevet_products.php
**Purpose:** Add comprehensive product catalog for Royal Care Vet clinic
- Adds 48 products across 6 categories
- Categories: food, accessories, grooming, toys, bird_supplies, small_pets
- **Reason:** Populate store with initial product inventory
- **How to run:** `php database_updates/add_royalcarevet_products.php`
- **Note:** Run migration #4 first!

## How to Apply Migrations

### Option 1: Via MySQL Command Line
```bash
mysql -u root -p veterinary_clinics < migration_20251212_make_emergency_description_optional.sql
mysql -u root -p veterinary_clinics < migration_20251212_pets_age_support_months.sql
mysql -u root -p veterinary_clinics < migration_20251212_add_city_to_users.sql
```

### Option 2: Via phpMyAdmin
1. Open phpMyAdmin
2. Select `veterinary_clinics` database
3. Go to "Import" tab
4. Upload and execute each SQL file in order

### Option 3: Via PHP Script (Recommended for production)
```bash
# Navigate to php-backend folder
cd php-backend

# Run the migration script (if available)
php run_migrations.php
```

## Important Notes

⚠️ **Always backup your database before running migrations!**

```bash
# Backup command:
mysqldump -u root -p veterinary_clinics > backup_$(date +%Y%m%d_%H%M%S).sql
```

- Migrations are designed to be idempotent (safe to run multiple times)
- Test on development database first
- Keep this README updated with new migrations
