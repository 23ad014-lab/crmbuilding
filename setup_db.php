<?php
$host = "localhost";
$username = "root";
$password = "";
$dbname = "placenet_crm";

// Create connection
$conn = new mysqli($host, $username, $password);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Create database
$sql = "CREATE DATABASE IF NOT EXISTS $dbname";
if ($conn->query($sql) === TRUE) {
    echo "Database created successfully or already exists.<br>";
} else {
    die("Error creating database: " . $conn->error);
}

// Select the database
$conn->select_db($dbname);

// Create table for HR Recruitment
$table_sql = "CREATE TABLE IF NOT EXISTS candidates (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    experience VARCHAR(50) NOT NULL,
    skills TEXT NOT NULL,
    target_role VARCHAR(100) NOT NULL,
    application_status VARCHAR(50) DEFAULT 'Pending',
    reg_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)";

if ($conn->query($table_sql) === TRUE) {
    echo "Table 'candidates' created successfully.<br>";
} else {
    echo "Error creating table: " . $conn->error . "<br>";
}

// Alter table to add application_status if it doesn't exist (for existing tables)
$alter_sql = "ALTER TABLE candidates ADD COLUMN application_status VARCHAR(50) DEFAULT 'Pending'";
$conn->query($alter_sql); // Ignore error if column already exists

$conn->close();
?>
