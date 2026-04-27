<?php
echo "Current File Path: " . __FILE__ . "\n";
echo "Document Root: " . $_SERVER['DOCUMENT_ROOT'] . "\n";
echo "Config Path: " . realpath(__DIR__ . '/config/database.php') . "\n";
?>
