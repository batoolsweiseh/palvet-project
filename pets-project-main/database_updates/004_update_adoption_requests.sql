-- Update adoption_requests table to track status and owner response
ALTER TABLE adoption_requests
ADD COLUMN status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending' AFTER message,
ADD COLUMN owner_response TEXT NULL AFTER status,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;
