<?php
/**
 * CORS Configuration Utility
 * Handles Cross-Origin Resource Sharing headers for the API.
 */

function handleCors() {
    // Allow from any origin (or specific one in production)
    if (isset($_SERVER['HTTP_ORIGIN'])) {
        header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Max-Age: 86400');    // cache for 1 day
    } else {
         header("Access-Control-Allow-Origin: *");
    }

    // Access-Control headers are received during OPTIONS requests
    if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
        if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
            header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");         

        if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
            header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");
        else 
            header("Access-Control-Allow-Headers: Content-Type, Authorization, X-User-Id, X-Requested-With");

        exit(0);
    }
    
    // Explicitly set allowed headers for non-OPTIONS requests too, just in case
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-User-Id, X-Requested-With");
}
?>
