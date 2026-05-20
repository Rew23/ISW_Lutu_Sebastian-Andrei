<?php
require_once '../db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($email) || empty($password)) {
        die("Completează ambele câmpuri.");
    }

    $stmt = $pdo->prepare("SELECT id, password_hash FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        // Parola e corectă, salvăm ID-ul în sesiune
        $_SESSION['user_id'] = $user['id'];
        header("Location: ../habits.html");
        exit;
    } else {
        die("Email sau parolă incorectă.");
    }
}
?>