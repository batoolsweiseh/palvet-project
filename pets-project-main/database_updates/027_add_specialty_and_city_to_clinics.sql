ALTER TABLE clinics ADD COLUMN IF NOT EXISTS specialty VARCHAR(100) DEFAULT 'عيادة عامة';

-- Update existing clinics to have a city and specialty if they are missing
UPDATE clinics SET city = 'نابلس' WHERE city IS NULL OR city = '';
UPDATE clinics SET specialty = 'عيادة عامة' WHERE specialty IS NULL OR specialty = '';
