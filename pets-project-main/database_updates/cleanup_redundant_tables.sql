-- Database Cleanup Script (Fixed)
-- 1. Consolidate Services: Move 'services' data to 'clinic_services'
-- Map 'name' from services to 'service_name' in clinic_services
-- JOIN with clinics table to ensure we don't try to insert orphaned records
INSERT INTO clinic_services (clinic_id, service_name, description, price)
SELECT s.clinic_id, s.name, s.description, s.price 
FROM services s
JOIN clinics c ON s.clinic_id = c.id;

-- 2. Drop Redundant/Zombie Tables
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS clinic_hours;
DROP TABLE IF EXISTS owners;
DROP TABLE IF EXISTS pet_owners;
