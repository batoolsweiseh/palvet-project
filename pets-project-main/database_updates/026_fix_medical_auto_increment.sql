-- Fix AUTO_INCREMENT for medical tables
-- This ensures IDs are generated automatically

SET FOREIGN_KEY_CHECKS = 0;

-- Fix medical_conditions
ALTER TABLE `medical_conditions` MODIFY `id` BIGINT(20) NOT NULL AUTO_INCREMENT;

-- Fix allergies if exists
ALTER TABLE `allergies` MODIFY `id` BIGINT(20) NOT NULL AUTO_INCREMENT;

-- Fix surgeries
ALTER TABLE `surgeries` MODIFY `id` BIGINT(20) NOT NULL AUTO_INCREMENT;

-- Fix vaccinations (already has AUTO_INCREMENT based on previous migrations, but ensuring)
ALTER TABLE `vaccinations` MODIFY `id` BIGINT(20) NOT NULL AUTO_INCREMENT;

SET FOREIGN_KEY_CHECKS = 1;
