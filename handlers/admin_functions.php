<?php
session_start();
header('Content-Type: application/json');

// Проверка прав администратора
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    echo json_encode(['success' => false, 'message' => 'Доступ запрещен']);
    exit;
}

$action = $_POST['action'] ?? $_GET['action'] ?? '';

// Путь к файлам
$catalogFile = __DIR__ . '/../data/catalog.txt';
$usersFile = __DIR__ . '/../data/users.txt';
$ordersFile = __DIR__ . '/../data/orders.txt';
$uploadDir = __DIR__ . '/../images/';

// Создаем папку для изображений, если её нет
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

switch ($action) {
    // ===== КАТАЛОГ =====
    case 'get_catalog':
        $catalog = [];
        if (file_exists($catalogFile)) {
            $lines = file($catalogFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $product = json_decode($line, true);
                if ($product) $catalog[] = $product;
            }
        }
        echo json_encode(['success' => true, 'catalog' => $catalog]);
        break;

    case 'add_product':
        // Обработка загруженного изображения
        $imagePath = 'images/default.jpg';
        
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            $filename = 'product_' . time() . '.' . $ext;
            $targetPath = $uploadDir . $filename;
            
            if (move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
                $imagePath = 'images/' . $filename;
            }
        }
        
        $product = [
            'id' => time(),
            'name' => $_POST['name'],
            'description' => $_POST['description'] ?? '',
            'price' => (int)$_POST['price'],
            'category' => $_POST['category'] ?? 'общее',
            'image' => $imagePath,
            'available' => true
        ];
        
        $line = json_encode($product, JSON_UNESCAPED_UNICODE) . "\n";
        
        if (file_put_contents($catalogFile, $line, FILE_APPEND | LOCK_EX)) {
            echo json_encode(['success' => true, 'message' => 'Товар добавлен', 'product' => $product]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Ошибка сохранения']);
        }
        break;

    case 'update_product':
        $id = (int)$_POST['id'];
        
        // Получаем текущий товар
        $currentProduct = null;
        if (file_exists($catalogFile)) {
            $lines = file($catalogFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $p = json_decode($line, true);
                if ($p && $p['id'] == $id) {
                    $currentProduct = $p;
                    break;
                }
            }
        }
        
        // Обработка нового изображения
        $imagePath = $currentProduct['image'] ?? 'images/default.jpg';
        
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            $filename = 'product_' . time() . '.' . $ext;
            $targetPath = $uploadDir . $filename;
            
            if (move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
                $imagePath = 'images/' . $filename;
            }
        }
        
        $updatedProduct = [
            'id' => $id,
            'name' => $_POST['name'],
            'description' => $_POST['description'] ?? '',
            'price' => (int)$_POST['price'],
            'category' => $_POST['category'] ?? 'общее',
            'image' => $imagePath,
            'available' => isset($_POST['available']) ? (bool)$_POST['available'] : true
        ];
        
        if (file_exists($catalogFile)) {
            $lines = file($catalogFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            $newLines = [];
            $found = false;
            
            foreach ($lines as $line) {
                $product = json_decode($line, true);
                if ($product && $product['id'] == $id) {
                    $newLines[] = json_encode($updatedProduct, JSON_UNESCAPED_UNICODE);
                    $found = true;
                } else {
                    $newLines[] = $line;
                }
            }
            
            if (!$found) {
                $newLines[] = json_encode($updatedProduct, JSON_UNESCAPED_UNICODE);
            }
            
            file_put_contents($catalogFile, implode("\n", $newLines) . "\n");
            echo json_encode(['success' => true, 'message' => 'Товар обновлен']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Файл не найден']);
        }
        break;

    case 'delete_product':
        $id = (int)$_POST['id'];
        
        if (file_exists($catalogFile)) {
            $lines = file($catalogFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            $newLines = [];
            
            foreach ($lines as $line) {
                $product = json_decode($line, true);
                if ($product && $product['id'] != $id) {
                    $newLines[] = $line;
                }
            }
            
            file_put_contents($catalogFile, implode("\n", $newLines) . "\n");
            echo json_encode(['success' => true, 'message' => 'Товар удален']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Файл не найден']);
        }
        break;

    // ===== ПОЛЬЗОВАТЕЛИ =====
    case 'get_users':
        $users = [];
        if (file_exists($usersFile)) {
            $lines = file($usersFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $user = json_decode($line, true);
                if ($user) {
                    unset($user['password']);
                    $users[] = $user;
                }
            }
        }
        echo json_encode(['success' => true, 'users' => $users]);
        break;

    // ===== ЗАКАЗЫ =====
    case 'get_orders':
        $orders = [];
        if (file_exists($ordersFile)) {
            $lines = file($ordersFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $order = json_decode($line, true);
                if ($order) $orders[] = $order;
            }
        }
        echo json_encode(['success' => true, 'orders' => $orders]);
        break;

    // ===== ЗАГРУЗКА ИЗОБРАЖЕНИЙ =====
    case 'upload_image':
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            $filename = 'product_' . time() . '.' . $ext;
            $targetPath = $uploadDir . $filename;
            
            if (move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
                echo json_encode(['success' => true, 'path' => 'images/' . $filename]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Ошибка сохранения файла']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Файл не загружен']);
        }
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Неизвестное действие']);
}
?>