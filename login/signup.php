<?php
require_once '../db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($username) || empty($email) || empty($password)) {
        die("Toate câmpurile sunt obligatorii.");
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    try {
        $stmt = $pdo->prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute([$username, $email, $hash]);
        
        // Îl logăm automat după ce și-a făcut cont
        $_SESSION['user_id'] = $pdo->lastInsertId();
        
        // Îl trimitem către pagina de habits
        header("Location: ../habits.html");
        exit;
    } catch (\PDOException $e) {
        // Codul 23000 înseamnă că username-ul sau email-ul există deja în baza de date
        if ($e->getCode() == 23000) {
            die("Username sau Email deja folosit.");
        }
        die("Eroare la înregistrare: " . $e->getMessage());
    }
}
?>