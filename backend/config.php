<?php
// Database Configuration
// This file contains SQL Server connection settings

define('DB_SERVER', 'localhost'); // Change to your SQL Server IP/hostname
define('DB_DATABASE', 'lab_harmony');
define('DB_USERNAME', 'sa');
define('DB_PASSWORD', 'your_password');

// Connection string for SQL Server
function getConnection() {
    try {
        $conn = new PDO(
            "sqlsrv:Server=" . DB_SERVER . ";Database=" . DB_DATABASE,
            DB_USERNAME,
            DB_PASSWORD,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]
        );
        return $conn;
    } catch (PDOException $e) {
        die(json_encode(['error' => 'Connection failed: ' . $e->getMessage()]));
    }
}

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
?>