<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Метод не поддерживается']);
    exit;
}

// Получаем данные из тела запроса (JSON)
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data || empty($data['items'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Корзина пуста'
    ]);
    exit;
}

// Добавляем информацию о заказе
$order = [
    'id' => time(),
    'date' => date('Y-m-d H:i:s'),
    'items' => $data['items'],
    'total' => $data['total'],
    'count' => $data['count']
];

// Если пользователь авторизован, добавляем его email
session_start();
if (isset($_SESSION['user'])) {
    $order['user_email'] = $_SESSION['user']['email'];
    $order['user_name'] = $_SESSION['user']['name'];
}

// Создаем папку data, если её нет
if (!file_exists(__DIR__ . '/../data')) {
    mkdir(__DIR__ . '/../data', 0777, true);
}

// Сохраняем заказ
$file = __DIR__ . '/../data/orders.txt';
$line = json_encode($order, JSON_UNESCAPED_UNICODE) . "\n";

if (file_put_contents($file, $line, FILE_APPEND | LOCK_EX)) {
    echo json_encode([
        'success' => true,
        'message' => 'Заказ оформлен! Спасибо за покупку!'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Ошибка сохранения заказа'
    ]);
}
?>