DROP PROCEDURE IF EXISTS upgrade_database;

DELIMITER $$
CREATE PROCEDURE upgrade_database()
BEGIN
    -- Add city column if it doesn't exist
    IF NOT EXISTS (
        SELECT * FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'users' 
        AND COLUMN_NAME = 'city'
    ) THEN
        ALTER TABLE users ADD COLUMN city VARCHAR(100) AFTER phone;
    END IF;

    -- Add address column if it doesn't exist
    IF NOT EXISTS (
        SELECT * FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'users' 
        AND COLUMN_NAME = 'address'
    ) THEN
        ALTER TABLE users ADD COLUMN address TEXT AFTER city;
    END IF;

    -- Update FK in pets table
    -- Drop old FK if exists (name might vary)
    IF EXISTS (
        SELECT * FROM information_schema.TABLE_CONSTRAINTS 
        WHERE CONSTRAINT_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'pets' 
        AND CONSTRAINT_NAME = 'fk_pets_pet_owners'
    ) THEN
        ALTER TABLE pets DROP FOREIGN KEY fk_pets_pet_owners;
    END IF;

    -- Drop new FK if exists (to re-add clean)
    IF EXISTS (
        SELECT * FROM information_schema.TABLE_CONSTRAINTS 
        WHERE CONSTRAINT_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'pets' 
        AND CONSTRAINT_NAME = 'fk_pets_users'
    ) THEN
        ALTER TABLE pets DROP FOREIGN KEY fk_pets_users;
    END IF;

    -- Add new FK referencing users
    ALTER TABLE pets ADD CONSTRAINT fk_pets_users FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE;

END$$
DELIMITER ;

CALL upgrade_database();
DROP PROCEDURE upgrade_database;
