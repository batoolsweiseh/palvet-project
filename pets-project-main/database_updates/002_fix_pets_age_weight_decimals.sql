-- Change age and weight columns to FLOAT to support decimals (e.g. 0.5 years)
ALTER TABLE pets MODIFY COLUMN age FLOAT DEFAULT 0;
ALTER TABLE pets MODIFY COLUMN weight FLOAT DEFAULT 0;
