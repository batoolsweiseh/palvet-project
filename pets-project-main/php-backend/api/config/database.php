<?php

class Database {
    private $host = "localhost";
    private $db_name = "veterinary_clinics";
    private $username = "root";
    private $password = "";
    public $conn;

    public function __construct($db_name = null) {
        if ($db_name) {
            $this->db_name = $db_name;
        }
    }

    public function getConnection() {
        $this->conn = null;

        try {
            // 1. Connect to MySQL first (without DB name) to ensure it exists
            $temp_conn = new PDO("mysql:host=" . $this->host, $this->username, $this->password);
            $temp_conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            // Create database if not exists
            $temp_conn->exec("CREATE DATABASE IF NOT EXISTS `{$this->db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            
            // 2. Now connect to the specific database
            $this->conn = new PDO(
                "mysql:host={$this->host};dbname={$this->db_name};charset=utf8mb4",
                $this->username,
                $this->password,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET SESSION wait_timeout=28800, interactive_timeout=28800"
                ]
            );
        } catch(PDOException $exception) {
            header('Content-Type: application/json');
            http_response_code(500);
            echo json_encode([
                "message" => "Critical Database Error",
                "error" => $exception->getMessage()
            ]);
            exit();
        }

        return $this->conn;
    }

    /**
     * Check if connection is alive and reconnect if necessary
     */
    public function ensureConnection() {
        try {
            // Ping the connection
            if ($this->conn) {
                $this->conn->query('SELECT 1');
            }
        } catch (PDOException $e) {
            // Connection is dead, reconnect
            error_log("Database connection lost, reconnecting: " . $e->getMessage());
            $this->getConnection();
        }
        return $this->conn;
    }
}


// End of Database class


