-- Add location column to adoption_pets to allow specific location for the listing
ALTER TABLE adoption_pets ADD COLUMN location VARCHAR(100) NULL AFTER pet_id;
