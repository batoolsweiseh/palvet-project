-- Migration: Add city column to users table for location-based features
-- Date: 2025-12-12
-- Description: Add city and address columns to users table to support location-based features
-- like nearby clinics filtering

-- Add city column if not exists
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS city VARCHAR(100) AFTER email;

-- Add address column if not exists
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS address TEXT AFTER city;
