-- Add image column to clinic_services table
-- Check if column exists is handled by the application logic or simply by ignoring the error if it fails
-- But cleaner is to use a stored procedure or just try to ADD and ignore if fails
-- Using standard ADD COLUMN
ALTER TABLE clinic_services ADD COLUMN image VARCHAR(255) DEFAULT NULL;
