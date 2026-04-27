ALTER TABLE `clinic_hours` 
CHANGE COLUMN `open_time` `start_time` time DEFAULT NULL,
CHANGE COLUMN `close_time` `end_time` time DEFAULT NULL;
