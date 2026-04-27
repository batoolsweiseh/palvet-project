ALTER TABLE `adoption_requests` DROP FOREIGN KEY `adoption_requests_ibfk_2`;
ALTER TABLE `adoption_requests` MODIFY `requester_id` INT NULL;
ALTER TABLE `adoption_requests` ADD CONSTRAINT `adoption_requests_ibfk_2` FOREIGN KEY (`requester_id`) REFERENCES `users`(`id`) ON DELETE CASCADE;
