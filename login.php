<?php
session_start();
require_once "koneksi.php";

// Jika sudah login, langsung arahkan ke dashboard admin
if (isset($_SESSION["admin_id"])) {
    header("Location: admin.php");
    exit;
}

// Buat akun admin default (admin / admin123) jika tabel admins masih kosong
$cekAdmin = $conn->query("SELECT COUNT(*) AS total FROM admins");
if ($cekAdmin && (int)$cekAdmin->fetch_assoc()["total"] === 0) {
    $defaultUser = "admin";
    $defaultHash = password_hash("admin123", PASSWORD_DEFAULT);
    $stmtSeed = $conn->prepare("INSERT INTO admins (username, password) VALUES (?, ?)");
    $stmtSeed->bind_param("ss", $defaultUser, $defaultHash);
    $stmtSeed->execute();
}

$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $username = trim($_POST["username"] ?? "");
    $password = $_POST["password"] ?? "";

    if ($username === "" || $password === "") {
        $error = "Username dan password wajib diisi.";
    } else {
        $stmt = $conn->prepare("SELECT id, username, password FROM admins WHERE username = ? LIMIT 1");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        $admin = $result->fetch_assoc();

        if ($admin && password_verify($password, $admin["password"])) {
            session_regenerate_id(true);
            $_SESSION["admin_id"] = $admin["id"];
            $_SESSION["admin_username"] = $admin["username"];
            $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
            header("Location: admin.php");
            exit;
        } else {
            $error = "Username atau password salah.";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Admin — WaspadaSosmed</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <style>
        .login-wrapper {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 1.5rem;
            background: radial-gradient(circle at top center, #131D36 0%, var(--bg-main) 75%);
        }
        .login-card {
            width: 100%;
            max-width: 420px;
            background: var(--bg-surface);
            border: 1px solid var(--border-subtle);
            border-radius: 16px;
            padding: 2.2rem;
            box-shadow: 0 24px 50px rgba(0, 0, 0, 0.55);
            animation: fadeUp 0.5s ease forwards;
        }
        .login-header {
            text-align: center;
            margin-bottom: 1.6rem;
        }
        .login-header h2 {
            margin-top: 0.75rem;
            font-size: 1.5rem;
        }
        .login-header p {
            color: var(--text-muted);
            font-size: 0.9rem;
            margin-top: 0.25rem;
        }
        .alert-error {
            background: rgba(244, 63, 94, 0.14);
            border: 1px solid rgba(244, 63, 94, 0.35);
            border-left: 4px solid var(--danger);
            color: #FECDD3;
            padding: 0.8rem 1rem;
            border-radius: 8px;
            font-size: 0.88rem;
            margin-bottom: 1rem;
        }
        .back-link {
            display: block;
            text-align: center;
            margin-top: 1.25rem;
            color: var(--text-muted);
            text-decoration: none;
            font-size: 0.88rem;
        }
        .back-link:hover { color: var(--cyan); }
    </style>
</head>
<body>
    <div class="login-wrapper">
        <div class="login-card">
            <div class="login-header">
                <a href="index.html" class="logo">🛡️ Waspada<span>Sosmed</span></a>
                <h2>Login Moderator</h2>
                <p>Masuk untuk mengelola dan menghapus laporan spam.</p>
            </div>

            <?php if ($error !== ""): ?>
                <div class="alert-error">🚨 <?= htmlspecialchars($error) ?></div>
            <?php endif; ?>

            <form method="POST" class="form-card" style="padding: 0; border: none; box-shadow: none; background: transparent;">
                <label for="username">Username</label>
                <input type="text" id="username" name="username" placeholder="Masukkan username admin" required autofocus>

                <label for="password">Password</label>
                <input type="password" id="password" name="password" placeholder="Masukkan password" required>

                <button type="submit" class="btn-primary full-width">Masuk ke Dashboard</button>
            </form>

            <a href="index.html" class="back-link">← Kembali ke Halaman Utama</a>
        </div>
    </div>
</body>
</html>