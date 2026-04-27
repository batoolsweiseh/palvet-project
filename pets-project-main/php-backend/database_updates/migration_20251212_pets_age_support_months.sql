-- Migration: Update pets table age column to support months
-- Date: 2025-12-12
-- Description: Change age column from INT to FLOAT to support fractional years (months as decimals)
-- Example: 0.5 years = 6 months, 1.25 years = 1 year and 3 months

ALTER TABLE pets 
MODIFY COLUMN age FLOAT NULL;
