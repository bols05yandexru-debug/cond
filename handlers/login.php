<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Метод не поддерживается']);
    exit;
}

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    echo json_encode([
        'success' => false,
        'message' => 'Заполните все поля'
    ]);
    exit;
}

// Читаем всех пользователей из файла
$users = [];
$file = __DIR__ . '/../data/users.txt';

if (file_exists($file)) {
    $lines = file($file, FILE_IGNORE_NEW_LINES);
    foreach ($lines as $line) {
        $user = json_decode($line, true);
        if ($user) {
            $users[] = $user;
        }
    }
}

// Ищем пользователя
$foundUser = null;
foreach ($users as $user) {
    if ($user['email'] === $email && $user['password'] === $password) {
        $foundUser = $user;
        break;
    }
}

if ($foundUser) {
    session_start();
    $_SESSION['user'] = $foundUser;
    
    // Убираем пароль из ответа
    unset($foundUser['password']);
    
    echo json_encode([
        'success' => true,
        'message' => 'Вход выполнен',
        'user' => $foundUser
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Неверный email или пароль'
    ]);
}
?>