-- Add category column to clinic_services table
-- This allows services to be grouped by category (e.g., "جراحة", "تطعيم", "عام")

USE veterinary_clinics;

-- Add category column if it doesn't exist
ALTER TABLE clinic_services 
ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'عام' AFTER service_name_en;
