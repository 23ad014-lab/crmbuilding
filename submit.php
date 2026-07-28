<?php
error_reporting(0); // Suppress warnings so they don't corrupt JSON
header('Content-Type: application/json');

$host = "localhost";
$username = "root";
$password = "";
$dbname = "placenet_crm";

$use_mysql = false;
$conn = null;

// Try to connect to MySQL
try {
    mysqli_report(MYSQLI_REPORT_STRICT | MYSQLI_REPORT_ERROR);
    $conn = @new mysqli($host, $username, $password);
    if (!$conn->connect_error) {
        // Try to create database if it doesn't exist
        $conn->query("CREATE DATABASE IF NOT EXISTS $dbname");
        $conn->select_db($dbname);
        
        // Try to create table if it doesn't exist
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
        $conn->query($table_sql);
        $use_mysql = true;
    }
} catch (Exception $e) {
    $use_mysql = false;
}

// Get the POST data
$fullname = $_POST['fullname'] ?? '';
$email = $_POST['email'] ?? '';
$phone = $_POST['phone'] ?? '';
$experience = $_POST['experience'] ?? '';
$skills = $_POST['skills'] ?? '';
$target_role = $_POST['target_role'] ?? '';

// Fallback to read raw JSON input (if submitted as application/json)
if (empty($fullname)) {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);
    if ($data) {
        $fullname = $data['fullname'] ?? '';
        $email = $data['email'] ?? '';
        $phone = $data['phone'] ?? '';
        $experience = $data['experience'] ?? '';
        $skills = $data['skills'] ?? '';
        $target_role = $data['target_role'] ?? '';
    }
}

// Basic validation
if(empty($fullname) || empty($email) || empty($phone)) {
    echo json_encode(["status" => "error", "message" => "Name, Email, and Phone are required."]);
    exit;
}

if ($use_mysql) {
    try {
        $stmt = $conn->prepare("INSERT INTO candidates (fullname, email, phone, experience, skills, target_role) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssss", $fullname, $email, $phone, $experience, $skills, $target_role);
        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "mode" => "mysql", "message" => "Candidate registered successfully in MySQL database."]);
        } else {
            if ($conn->errno == 1062) {
                echo json_encode(["status" => "error", "message" => "Email already registered."]);
            } else {
                echo json_encode(["status" => "error", "message" => "MySQL Error: " . $stmt->error]);
            }
        }
        $stmt->close();
        $conn->close();
    } catch (Exception $e) {
        if (strpos($e->getMessage(), 'Duplicate entry') !== false) {
            echo json_encode(["status" => "error", "message" => "Email already registered."]);
        } else {
            echo json_encode(["status" => "error", "message" => "MySQL Exception: " . $e->getMessage()]);
        }
    }
} else {
    // FALLBACK TO JSON FILE STORAGE
    $json_file = 'database.json';
    $candidates = [];
    if (file_exists($json_file)) {
        $json_data = file_get_contents($json_file);
        $candidates = json_decode($json_data, true) ?: [];
    }

    // Check for duplicate email in JSON
    foreach ($candidates as $cand) {
        if (strtolower($cand['email']) === strtolower($email)) {
            echo json_encode(["status" => "error", "message" => "Email already registered."]);
            exit;
        }
    }

    // Add new candidate
    $new_cand = [
        "id" => count($candidates) + 1,
        "fullname" => $fullname,
        "email" => $email,
        "phone" => $phone,
        "experience" => $experience,
        "skills" => $skills,
        "target_role" => $target_role,
        "application_status" => "Pending",
        "reg_date" => date('Y-m-d H:i:s')
    ];

    $candidates[] = $new_cand;
    if (file_put_contents($json_file, json_encode($candidates, JSON_PRETTY_PRINT))) {
        echo json_encode(["status" => "success", "mode" => "json", "message" => "Candidate registered successfully in offline JSON database."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to write to database.json."]);
    }
}
?>
