<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Метод не поддерживается']);
    exit;
}

// Получаем данные
$name = $_POST['name'] ?? '';
$email = $_POST['email'] ?? '';
$phone = $_POST['phone'] ?? '';
$password = $_POST['password'] ?? '';

// Проверка на пустые поля
if (empty($name) || empty($email) || empty($password)) {
    echo json_encode([
        'success' => false,
        'message' => 'Заполните все обязательные поля'
    ]);
    exit;
}

// Проверка email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Неверный формат email'
    ]);
    exit;
}

// Путь к файлу с пользователями
$file = __DIR__ . '/../data/users.txt';

// Создаем папку data, если её нет
if (!file_exists(__DIR__ . '/../data')) {
    mkdir(__DIR__ . '/../data', 0777, true);
}

// Проверяем, существует ли уже такой email
if (file_exists($file)) {
    $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $existingUser = json_decode($line, true);
        if ($existingUser && $existingUser['email'] === $email) {
            echo json_encode([
                'success' => false,
                'message' => 'Пользователь с таким email уже существует'
            ]);
            exit;
        }
    }
}

// Подготовка данных для сохранения
$userData = [
    'id' => time(),
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'password' => $password, // В реальном проекте нужно хешировать!
    'role' => 'user',
    'date' => date('Y-m-d H:i:s')
];

// Сохраняем в файл
$line = json_encode($userData, JSON_UNESCAPED_UNICODE) . "\n";

if (file_put_contents($file, $line, FILE_APPEND | LOCK_EX)) {
    // Авторизуем пользователя
    session_start();
    $_SESSION['user'] = $userData;
    
    // Не отправляем пароль обратно
    unset($userData['password']);
    
    echo json_encode([
        'success' => true,
        'message' => 'Регистрация успешна!',
        'user' => $userData
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Ошибка при сохранении данных'
    ]);
}
?>