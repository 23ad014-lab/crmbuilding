<?php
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
    $conn = new mysqli($host, $username, $password, $dbname);
    if (!$conn->connect_error) {
        $use_mysql = true;
    }
} catch (Exception $e) {
    $use_mysql = false;
}

if ($use_mysql) {
    try {
        $sql = "SELECT id, fullname, email, phone, experience, skills, target_role, application_status, reg_date FROM candidates ORDER BY id DESC";
        $result = $conn->query($sql);
        
        $users = [];
        if ($result && $result->num_rows > 0) {
            while($row = $result->fetch_assoc()) {
                $users[] = $row;
            }
        }
        echo json_encode(["status" => "success", "mode" => "mysql", "data" => $users]);
        $conn->close();
    } catch (Exception $e) {
        // SQL failed even if connection succeeded, fall back to JSON
        $use_mysql = false;
    }
}

if (!$use_mysql) {
    // FALLBACK TO JSON FILE STORAGE
    $json_file = 'database.json';
    $users = [];
    if (file_exists($json_file)) {
        $json_data = file_get_contents($json_file);
        $users = json_decode($json_data, true) ?: [];
        
        // Sort by id DESC (newer first)
        usort($users, function($a, $b) {
            $idA = $a['id'] ?? 0;
            $idB = $b['id'] ?? 0;
            if (is_numeric($idA) && is_numeric($idB)) {
                return (int)$idB - (int)$idA;
            }
            return strcmp((string)$idB, (string)$idA);
        });
    }
    echo json_encode(["status" => "success", "mode" => "json", "data" => $users]);
}
?>
