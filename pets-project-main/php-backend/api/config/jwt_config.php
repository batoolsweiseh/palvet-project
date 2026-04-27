<?php
// JWT Secret Key (Change this in production!)
// Using a strong random string acting as the secret key
define('JWT_SECRET', 'your-256-bit-secret-key-goes-here-make-it-long-and-random-for-security');
define('JWT_EXPIRATION', 86400); // 24 hours in seconds
define('JWT_ALGO', 'HS256');
?>
