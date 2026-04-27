-- Add user_id to emergency_reports to link reports to users
ALTER TABLE emergency_reports ADD COLUMN user_id INT NULL;
ALTER TABLE emergency_reports ADD CONSTRAINT fk_emergency_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
