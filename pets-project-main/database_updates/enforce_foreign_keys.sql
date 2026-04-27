-- Database Hardening: Enforce Foreign Keys
-- 1. CLEANUP ORPHANS (Pre-requisite)

-- Clinics linked to deleted users
DELETE FROM clinics WHERE user_id NOT IN (SELECT id FROM users);

-- Pets linked to deleted users (owners)
DELETE FROM pets WHERE owner_id IS NOT NULL AND owner_id NOT IN (SELECT id FROM users);

-- Bookings linked to deleted clinics, users, or pets
DELETE FROM bookings WHERE clinic_id NOT IN (SELECT id FROM clinics);
DELETE FROM bookings WHERE user_id NOT IN (SELECT id FROM users);
-- Note: Set invalid pet_ids to NULL instead of deleting booking? 
-- Let's just update them to NULL to preserve history if possible, otherwise delete if critical.
UPDATE bookings SET pet_id = NULL WHERE pet_id IS NOT NULL AND pet_id NOT IN (SELECT id FROM pets);

-- Clinic Services linked to deleted clinics
DELETE FROM clinic_services WHERE clinic_id NOT IN (SELECT id FROM clinics);

-- Clinic Reviews linked to deleted clinics or users
DELETE FROM clinic_reviews WHERE clinic_id NOT IN (SELECT id FROM clinics);
UPDATE clinic_reviews SET user_id = NULL WHERE user_id IS NOT NULL AND user_id NOT IN (SELECT id FROM users);

-- Notifications linked to deleted users
DELETE FROM notifications WHERE user_id NOT IN (SELECT id FROM users);

-- 2. ADD CONSTRAINTS

-- Clinics -> Users
ALTER TABLE clinics
ADD CONSTRAINT fk_clinics_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;

-- Pets -> Users
ALTER TABLE pets
ADD CONSTRAINT fk_pets_owner
FOREIGN KEY (owner_id) REFERENCES users(id)
ON DELETE CASCADE;

-- Bookings -> Clinics
ALTER TABLE bookings
ADD CONSTRAINT fk_bookings_clinic
FOREIGN KEY (clinic_id) REFERENCES clinics(id)
ON DELETE CASCADE;

-- Bookings -> Users
ALTER TABLE bookings
ADD CONSTRAINT fk_bookings_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;

-- Bookings -> Pets
ALTER TABLE bookings
ADD CONSTRAINT fk_bookings_pet
FOREIGN KEY (pet_id) REFERENCES pets(id)
ON DELETE SET NULL;

-- Clinic Services -> Clinics
-- Check if constraint already exists (error 1452 happened before, maybe FK exists?)
-- We will try to add it. If it fails due to duplicate, we can ignore or drop first.
-- Given previous error `clinic_services_ibfk_1`, it likely exists.
-- Let's drop it first to be safe and ensure consistent naming.
ALTER TABLE clinic_services DROP FOREIGN KEY IF EXISTS clinic_services_ibfk_1;
ALTER TABLE clinic_services
ADD CONSTRAINT fk_clinic_services_clinic
FOREIGN KEY (clinic_id) REFERENCES clinics(id)
ON DELETE CASCADE;

-- Clinic Reviews -> Clinics
ALTER TABLE clinic_reviews
ADD CONSTRAINT fk_reviews_clinic
FOREIGN KEY (clinic_id) REFERENCES clinics(id)
ON DELETE CASCADE;

-- Clinic Reviews -> Users
ALTER TABLE clinic_reviews
ADD CONSTRAINT fk_reviews_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE SET NULL;

-- Notifications -> Users
ALTER TABLE notifications
ADD CONSTRAINT fk_notifications_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;
