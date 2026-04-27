-- Add logo column to clinics table
-- Date: 2025-12-17
-- Purpose: Support clinic logo image storage for profile customization

ALTER TABLE clinics ADD COLUMN logo VARCHAR(500) NULL AFTER image;
