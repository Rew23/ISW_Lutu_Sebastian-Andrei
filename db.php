<?php
session_start();

$host = 'mysql'; //
$db   = 'rew_app';
$user = 'root'; //
$pass = 'root'; 

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (\PDOException $e) {
    die("Eroare de conexiune la baza de date: " . $e->getMessage());
}

// Funcție utilitară pentru a opri execuția dacă userul nu e logat
function requireLogin() {
    if (!isset($_SESSION['user_id'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Neautorizat']);
        exit;
    }
}
?>