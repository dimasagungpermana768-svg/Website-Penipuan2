<?php
$host = "localhost";
$user = "root";
$pass = "";
$db   = "db_waspada_sosmed";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Koneksi database gagal."]);
    exit;
}
?>