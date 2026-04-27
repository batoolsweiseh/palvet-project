-- Migration: Make emergency report description optional
-- Date: 2025-12-12
-- Description: Modify the description column in emergency_reports table to allow NULL values

ALTER TABLE emergency_reports 
MODIFY COLUMN description TEXT NULL;

-- Also ensure reporter_name can be NULL (optional field)
ALTER TABLE emergency_reports 
MODIFY COLUMN reporter_name VARCHAR(255) NULL;
