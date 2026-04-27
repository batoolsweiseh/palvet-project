-- Add role column to veterinarians table if it is missing
ALTER TABLE veterinarians ADD COLUMN IF NOT EXISTS role VARCHAR(255) AFTER name;
