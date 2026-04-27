-- Manual execution of 002_update_users_schema_safe.sql
-- This file uses stored procedures which need to be run separately

-- Add city column if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS city VARCHAR(100) AFTER phone;

-- Add address column if it doesn't exist  
ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT AFTER city;
