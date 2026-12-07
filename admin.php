<?php
session_start();
require_once "koneksi.php";

// Proteksi halaman: wajib login
if (!isset($_SESSION["admin_id"])) {
    header("Location: login.php");
    exit;
}

if (empty($_SESSION["csrf_token"])) {
    $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
}

$notif = "";
$notifType = "success";

// Proses Hapus Laporan
if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["hapus_id"])) {
    $token = $_POST["csrf_token"] ?? "";
    $hapusId = (int)$_POST["hapus_id"];

    if (!hash_equals($_SESSION["csrf_token"], $token)) {
        $notif = "Token keamanan tidak valid. Silakan muat ulang halaman.";
        $notifType = "error";
    } elseif ($hapusId > 0) {
        $stmt = $conn->prepare("DELETE FROM laporan_penipuan WHERE id = ?");
        $stmt->bind_param("i", $hapusId);
        if ($stmt->execute() && $stmt->affected_rows > 0) {
            $notif = "Laporan #" . $hapusId . " berhasil dihapus dari database.";
            $notifType = "success";
        } else {
            $notif = "Data laporan tidak ditemukan atau gagal dihapus.";
            $notifType = "error";
        }
    }
}

// Filter & Pencarian pada Dashboard
$cari = trim($_GET["q"] ?? "");
$filterKategori = trim($_GET["kategori"] ?? "");

$sql = "SELECT * FROM laporan_penipuan WHERE 1=1";
$params = [];
$types = "";

if ($cari !== "") {
    $sql .= " AND (target_penipu LIKE ? OR kronologi LIKE ? OR platform LIKE ?)";
    $like = "%" . $cari . "%";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $types .= "sss";
}

if ($filterKategori !== "") {
    $sql .= " AND kategori = ?";
    $params[] = $filterKategori;
    $types .= "s";
}

$sql .= " ORDER BY tanggal_lapor DESC";

$stmtList = $conn->prepare($sql);
if (!empty($params)) {
    $stmtList->bind_param($types, ...$params);
}
$stmtList->execute();
$laporanList = $stmtList->get_result()->fetch_all(MYSQLI_ASSOC);

// Hitung Ringkasan Statistik
$totalSemua = (int)$conn->query("SELECT COUNT(*) AS c FROM laporan_penipuan")->fetch_assoc()["c"];
$totalWA    = (int)$conn->query("SELECT COUNT(*) AS c FROM laporan_penipuan WHERE kategori = 'Nomor HP / WA'")->fetch_assoc()["c"];
$totalLink  = (int)$conn->query("SELECT COUNT(*) AS c FROM laporan_penipuan WHERE kategori = 'Link Phishing'")->fetch_assoc()["c"];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Admin — WaspadaSosmed</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <style>
        .admin-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.2rem;
            margin-bottom: 2rem;
        }
        .stat-box {
            background: var(--bg-surface);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
            padding: 1.35rem;
        }
        .stat-box span {
            color: var(--text-muted);
            font-size: 0.85rem;
            font-weight: 600;
        }
        .stat-box h3 {
            font-size: 1.9rem;
            margin-top: 0.35rem;
            color: var(--cyan);
        }
        .toolbar-admin {
            display: flex;
            gap: 0.75rem;
            flex-wrap: wrap;
            margin-bottom: 1.5rem;
            background: var(--bg-surface);
            padding: 1rem;
            border-radius: 12px;
            border: 1px solid var(--border-subtle);
        }
        .toolbar-admin input, .toolbar-admin select {
            padding: 0.7rem 0.95rem;
            background: var(--bg-input);
            color: var(--text-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            font-family: inherit;
        }
        .toolbar-admin input { flex: 1; min-width: 220px; }
        .table-wrap {
            overflow-x: auto;
            background: var(--bg-surface);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            text-align: left;
            font-size: 0.92rem;
        }
        th, td {
            padding: 1rem 1.1rem;
            border-bottom: 1px solid var(--border-subtle);
            vertical-align: top;
        }
        th {
            background: #10182B;
            color: var(--text-secondary);
            font-weight: 700;
            font-size: 0.82rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        tr:hover td { background: rgba(255, 255, 255, 0.02); }
        .btn-del-sm {
            background: rgba(244, 63, 94, 0.16);
            border: 1px solid rgba(244, 63, 94, 0.45);
            color: #FDA4AF;
            padding: 0.45rem 0.85rem;
            border-radius: 8px;
            font-weight: 700;
            font-size: 0.82rem;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        .btn-del-sm:hover {
            background: var(--danger);
            color: #FFFFFF;
        }
        .banner-notif {
            padding: 0.9rem 1.1rem;
            border-radius: 10px;
            margin-bottom: 1.5rem;
            font-weight: 600;
            animation: popIn 0.3s ease;
        }
    </style>
</head>
<body>

    <nav class="navbar">
        <div class="container nav-content">
            <a href="index.html" class="logo">🛡️ Waspada<span>Sosmed</span> <small style="font-size: 0.75rem; color: var(--text-muted);">ADMIN</small></a>
            <ul class="nav-links" style="display: flex;">
                <li><a href="index.html">Lihat Website</a></li>
                <li><span style="color: var(--cyan); font-size: 0.9rem; font-weight: 600;">👤 <?= htmlspecialchars($_SESSION["admin_username"]) ?></span></li>
                <li><a href="logout.php" class="btn-nav-danger">Keluar</a></li>
            </ul>
        </div>
    </nav>

    <main class="section">
        <div class="container">
            <div class="section-header" style="text-align: left; margin-bottom: 1.8rem;">
                <h2>Dashboard Moderasi Laporan</h2>
                <p>Tinjau laporan masuk dari pengunjung dan hapus laporan palsu atau spam.</p>
            </div>

            <?php if ($notif !== ""): ?>
                <div class="banner-notif <?= $notifType === 'success' ? 'result-safe' : 'result-danger' ?>">
                    <?= $notifType === 'success' ? '✅' : '🚨' ?> <?= htmlspecialchars($notif) ?>
                </div>
            <?php endif; ?>

            <div class="admin-stats">
                <div class="stat-box">
                    <span>Total Laporan Aktif</span>
                    <h3><?= $totalSemua ?></h3>
                </div>
                <div class="stat-box">
                    <span>Laporan Nomor HP / WA</span>
                    <h3><?= $totalWA ?></h3>
                </div>
                <div class="stat-box">
                    <span>Laporan Link Phishing</span>
                    <h3><?= $totalLink ?></h3>
                </div>
            </div>

            <form method="GET" class="toolbar-admin">
                <input type="text" name="q" value="<?= htmlspecialchars($cari) ?>" placeholder="Cari nomor, @username, link, atau isi kronologi...">
                <select name="kategori">
                    <option value="">Semua Kategori</option>
                    <option value="Nomor HP / WA" <?= $filterKategori === 'Nomor HP / WA' ? 'selected' : '' ?>>Nomor HP / WA</option>
                    <option value="Akun Medsos" <?= $filterKategori === 'Akun Medsos' ? 'selected' : '' ?>>Akun Medsos</option>
                    <option value="Link Phishing" <?= $filterKategori === 'Link Phishing' ? 'selected' : '' ?>>Link Phishing</option>
                </select>
                <button type="submit" class="btn-primary" style="padding: 0.7rem 1.2rem;">Filter</button>
                <?php if ($cari !== "" || $filterKategori !== ""): ?>
                    <a href="admin.php" class="btn-outline" style="text-decoration: none; display: inline-flex; align-items: center;">Reset</a>
                <?php endif; ?>
            </form>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Target Penipu</th>
                            <th>Kategori & Platform</th>
                            <th>Kronologi</th>
                            <th>Waktu Lapor</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($laporanList)): ?>
                            <tr>
                                <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                                    Tidak ada data laporan yang sesuai.
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($laporanList as $row): ?>
                                <tr>
                                    <td>#<?= (int)$row["id"] ?></td>
                                    <td><strong style="color: var(--text-primary);"><?= htmlspecialchars($row["target_penipu"]) ?></strong></td>
                                    <td>
                                        <span class="badge-danger"><?= htmlspecialchars($row["platform"]) ?></span>
                                        <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.3rem;">
                                            <?= htmlspecialchars($row["kategori"]) ?>
                                        </div>
                                    </td>
                                    <td style="max-width: 340px; color: var(--text-secondary);">
                                        <?= htmlspecialchars($row["kronologi"]) ?>
                                    </td>
                                    <td style="font-size: 0.82rem; color: var(--text-muted); white-space: nowrap;">
                                        <?= htmlspecialchars($row["tanggal_lapor"]) ?>
                                    </td>
                                    <td>
                                        <form method="POST" onsubmit="return confirm('Yakin ingin menghapus laporan #<?= (int)$row['id'] ?> secara permanen?');">
                                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
                                            <input type="hidden" name="hapus_id" value="<?= (int)$row['id'] ?>">
                                            <button type="submit" class="btn-del-sm">🗑️ Hapus</button>
                                        </form>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </main>

</body>
</html>