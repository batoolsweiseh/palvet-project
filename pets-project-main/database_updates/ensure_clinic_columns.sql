-- Add missing columns to clinics table if they do not exist
-- Note: 'IF NOT EXISTS' for ADD COLUMN is supported in MariaDB 10.2+

ALTER TABLE clinics
ADD COLUMN IF NOT EXISTS user_id BIGINT(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11,8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS social_media TEXT DEFAULT NULL;

-- Add indexes if they don't exist (using CREATE INDEX IF NOT EXISTS)
-- CREATE INDEX IF NOT EXISTS idx_clinics_user_id ON clinics(user_id);
-- CREATE INDEX IF NOT EXISTS idx_clinics_lat_lon ON clinics(latitude, longitude);
