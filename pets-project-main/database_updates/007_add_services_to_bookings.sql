-- Ensure services column exists in bookings table
-- We use a stored procedure to check if column exists before adding/modifying to avoid errors
-- Or simply try to add it. For simplicity in this env, we'll try to add it.
-- If it exists, this might error, but we'll handle that in the PHP runner.

ALTER TABLE bookings ADD COLUMN services TEXT DEFAULT NULL;
