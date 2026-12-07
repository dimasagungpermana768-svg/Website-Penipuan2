<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "koneksi.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    // Fitur 1: Pencarian nomor/akun/link
    if (isset($_GET["cari"]) && trim($_GET["cari"]) !== "") {
        $keyword = "%" . trim($_GET["cari"]) . "%";
        $stmt = $conn->prepare("SELECT * FROM laporan_penipuan WHERE target_penipu LIKE ? ORDER BY tanggal_lapor DESC");
        $stmt->bind_param("s", $keyword);
        $stmt->execute();
        $result = $stmt->get_result();

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(["status" => "success", "data" => $data]);
        exit;
    }

    // Fitur 2: Ambil 6 laporan terbaru
    $result = $conn->query("SELECT * FROM laporan_penipuan ORDER BY tanggal_lapor DESC LIMIT 6");
    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    echo json_encode(["status" => "success", "data" => $data]);
    exit;
}

if ($method === "POST") {
    // Fitur 3: Simpan laporan baru ke MySQL
    $input = json_decode(file_get_contents("php://input"), true);

    $kategori  = trim($input["kategori"] ?? "");
    $target    = trim($input["target_penipu"] ?? "");
    $platform  = trim($input["platform"] ?? "");
    $kronologi = trim($input["kronologi"] ?? "");

    if ($kategori === "" || $target === "" || $platform === "" || $kronologi === "") {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Semua kolom wajib diisi."]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO laporan_penipuan (kategori, target_penipu, platform, kronologi) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $kategori, $target, $platform, $kronologi);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Laporan berhasil disimpan ke database!"]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Gagal menyimpan laporan."]);
    }
    exit;
}
?>