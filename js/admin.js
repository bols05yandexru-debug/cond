// ===== АДМИН-ПАНЕЛЬ =====

$(document).ready(function () {
    $('#admin-catalog, #admin-users').click(function (e) {
        e.preventDefault();
        showAdminPanel();
    });
});

function showAdminPanel() {
    let html = `
        <div class="admin-modal-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.7); z-index:20000; display:flex; justify-content:center; align-items:center; font-family:'Playfair Display', serif;">
            <div class="admin-modal-container" style="background:#fff9f9; width:1000px; max-width:95%; max-height:90vh; overflow-y:auto; border-radius:20px; box-shadow:0 10px 40px rgba(255,120,150,0.3); border:1px solid #ffe0e6; animation:modalFade 0.3s ease;">
                
                <!-- Заголовок -->
                <div style="background:#fff0f3; padding:20px 30px; border-radius:20px 20px 0 0; border-bottom:2px solid #ffebef; display:flex; justify-content:space-between; align-items:center;">
                    <h2 style="margin:0; color:#432719; font-size:28px; font-weight:600;">👑 Админ-панель Dolce Vita</h2>
                    <button onclick="this.closest('.admin-modal-overlay').remove()" style="background:none; border:none; font-size:30px; color:#ff6b6b; cursor:pointer; width:40px; height:40px; display:flex; align-items:center; justify-content:center; border-radius:50%;">&times;</button>
                </div>
                
                <!-- Вкладки -->
                <div style="display:flex; gap:10px; padding:20px 30px; background:#fff5f7; border-bottom:1px solid #ffe0e6;">
                    <button onclick="loadAdminTab('catalog')" class="admin-tab active" id="tab-catalog" style="padding:12px 25px; background:#ffafbc; color:#432719; border:none; border-radius:30px; font-weight:600; cursor:pointer; transition:all 0.3s; box-shadow:0 2px 10px rgba(255,175,188,0.3);">📦 Управление каталогом</button>
                    <button onclick="loadAdminTab('users')" class="admin-tab" id="tab-users" style="padding:12px 25px; background:#f5e6e8; color:#432719; border:none; border-radius:30px; font-weight:600; cursor:pointer; transition:all 0.3s;">👥 Пользователи</button>
                    <button onclick="loadAdminTab('orders')" class="admin-tab" id="tab-orders" style="padding:12px 25px; background:#f5e6e8; color:#432719; border:none; border-radius:30px; font-weight:600; cursor:pointer; transition:all 0.3s;">📦 Заказы</button>
                </div>
                
                <!-- Контент -->
                <div id="admin-content" style="padding:30px; min-height:400px;">
                    <div style="text-align:center; padding:50px;">
                        <div style="width:50px; height:50px; border:3px solid #ffafbc; border-top-color:transparent; border-radius:50%; margin:0 auto 20px; animation:spin 1s linear infinite;"></div>
                        <p style="color:#432719;">Загрузка...</p>
                    </div>
                </div>
            </div>
        </div>
        
        <style>
            @keyframes modalFade {
                from { opacity:0; transform:translateY(-20px); }
                to { opacity:1; transform:translateY(0); }
            }
            @keyframes spin {
                from { transform:rotate(0deg); }
                to { transform:rotate(360deg); }
            }
            .admin-tab:hover {
                transform:translateY(-2px);
                box-shadow:0 5px 15px rgba(255,175,188,0.4);
            }
            .admin-tab.active {
                background:#ffafbc !important;
                box-shadow:0 2px 10px rgba(255,175,188,0.3);
            }
        </style>
    `;

    $('body').append(html);
    loadAdminTab('catalog');
}

function loadAdminTab(tab) {
    $('.admin-tab').css('background', '#f5e6e8').removeClass('active');
    $(`#tab-${tab}`).css('background', '#ffafbc').addClass('active');

    $('#admin-content').html(`
        <div style="text-align:center; padding:50px;">
            <div style="width:50px; height:50px; border:3px solid #ffafbc; border-top-color:transparent; border-radius:50%; margin:0 auto 20px; animation:spin 1s linear infinite;"></div>
            <p style="color:#432719;">Загрузка...</p>
        </div>
    `);

    const endpoints = {
        catalog: 'get_catalog',
        users: 'get_users',
        orders: 'get_orders'
    };

    const handlers = {
        catalog: (r) => showCatalogAdmin(r.catalog),
        users:   (r) => showUsersAdmin(r.users),
        orders:  (r) => showOrdersAdmin(r.orders)
    };

    $.ajax({
        url: `handlers/admin_functions.php?action=${endpoints[tab]}`,
        type: 'GET',
        dataType: 'json',
        success: function (response) {
            if (response.success) {
                handlers[tab](response);
            } else {
                showAdminError('Ошибка загрузки данных');
            }
        },
        error: function () {
            showAdminError('Ошибка соединения с сервером');
        }
    });
}

function showAdminError(message) {
    $('#admin-content').html(`
        <div style="text-align:center; padding:50px; color:#ff6b6b;">
            <div style="font-size:60px; margin-bottom:20px;">😕</div>
            <h3 style="color:#432719;">${message}</h3>
            <button onclick="loadAdminTab('catalog')" style="margin-top:20px; padding:10px 30px; background:#ffafbc; color:#432719; border:none; border-radius:30px; cursor:pointer;">Попробовать снова</button>
        </div>
    `);
}

// --- Каталог ---

function showCatalogAdmin(products) {
    let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:25px;">
            <h3 style="margin:0; color:#432719; font-size:22px;">📦 Товары в каталоге (${products.length})</h3>
            <button onclick="showAddProductForm()" style="padding:12px 25px; background:#4CAF50; color:white; border:none; border-radius:30px; font-weight:600; cursor:pointer; transition:all 0.3s; display:flex; align-items:center; gap:5px;">
                <span style="font-size:18px;">➕</span> Добавить товар
            </button>
        </div>
        <div style="display:grid; gap:15px; max-height:500px; overflow-y:auto; padding-right:10px;">
    `;

    if (products.length === 0) {
        html += '<p style="text-align:center; padding:40px; color:#999;">Каталог пуст</p>';
    } else {
        products.forEach(product => {
            html += `
                <div style="background:#fff0f3; border:1px solid #ffebef; border-radius:15px; padding:15px; transition:all 0.3s;">
                    <div style="display:flex; gap:15px;">
                        <img src="${product.image}" style="width:80px; height:80px; object-fit:cover; border-radius:10px; border:2px solid white;" onerror="this.src='images/default.jpg'">
                        <div style="flex:1;">
                            <div style="display:flex; justify-content:space-between; align-items:start;">
                                <div>
                                    <strong style="font-size:18px; color:#432719;">${product.name}</strong>
                                    <span style="background:#ffafbc; color:#432719; padding:3px 10px; border-radius:20px; font-size:12px; margin-left:10px;">ID: ${product.id}</span>
                                </div>
                                <div style="font-size:20px; font-weight:bold; color:#ffafbc;">${product.price}₽</div>
                            </div>
                            <p style="color:#666; margin:5px 0; font-size:14px;">${product.description || 'Нет описания'}</p>
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px;">
                                <span style="background:#f5e6e8; padding:5px 15px; border-radius:20px; font-size:13px; color:#432719;">${product.category || 'общее'}</span>
                                <div>
                                    <button onclick="editProduct(${product.id})" style="background:#ffc107; border:none; border-radius:20px; padding:5px 15px; margin-right:5px; cursor:pointer; transition:all 0.3s;">✏️ Редактировать</button>
                                    <button onclick="deleteProduct(${product.id})" style="background:#ff6b6b; color:white; border:none; border-radius:20px; padding:5px 15px; cursor:pointer; transition:all 0.3s;">🗑️ Удалить</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    html += '</div>';
    $('#admin-content').html(html);
}

function showAddProductForm() {
    let html = `
        <div style="background:#fff0f3; border-radius:15px; padding:25px; border:1px solid #ffebef;">
            <h3 style="color:#432719; margin:0 0 20px 0;">➕ Добавление нового товара</h3>
            
            <div id="add-product-form">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
                    <div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Название товара *</label>
                            <input type="text" id="new-name" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px; font-family:'Playfair Display';">
                        </div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Цена (₽) *</label>
                            <input type="number" id="new-price" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px; font-family:'Playfair Display';">
                        </div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Категория</label>
                            <select id="new-category" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px; font-family:'Playfair Display';">
                                <option value="торты">Торты</option>
                                <option value="десерты">Десерты</option>
                                <option value="пирожные">Пирожные</option>
                                <option value="общее">Общее</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Изображение товара</label>
                            <div style="border:2px dashed #ffafbc; border-radius:10px; padding:20px; text-align:center;">
                                <img id="image-preview" src="images/default.jpg" style="width:120px; height:120px; object-fit:cover; border-radius:10px; margin-bottom:10px;">
                                <input type="file" id="new-image" accept="image/*" style="display:none;" onchange="previewImage('new-image','image-preview')">
                                <button type="button" onclick="document.getElementById('new-image').click()" style="background:#ffafbc; color:#432719; border:none; border-radius:20px; padding:8px 20px; cursor:pointer;">Выбрать изображение</button>
                            </div>
                        </div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Описание</label>
                            <textarea id="new-description" rows="3" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px; font-family:'Playfair Display';"></textarea>
                        </div>
                    </div>
                </div>
                <div style="display:flex; gap:15px; justify-content:flex-end; margin-top:20px;">
                    <button type="button" onclick="loadAdminTab('catalog')" style="padding:12px 30px; background:#f5e6e8; color:#432719; border:none; border-radius:30px; cursor:pointer;">Отмена</button>
                    <button type="button" onclick="saveNewProduct()" style="padding:12px 30px; background:#4CAF50; color:white; border:none; border-radius:30px; cursor:pointer;">💾 Сохранить товар</button>
                </div>
            </div>
        </div>
    `;

    $('#admin-content').html(html);
}

function previewImage(inputId, previewId) {
    let file = document.getElementById(inputId).files[0];
    if (file) {
        let reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById(previewId).src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function saveNewProduct() {
    let formData = new FormData();
    formData.append('action', 'add_product');
    formData.append('name', $('#new-name').val());
    formData.append('description', $('#new-description').val());
    formData.append('price', $('#new-price').val());
    formData.append('category', $('#new-category').val());

    let imageFile = document.getElementById('new-image').files[0];
    if (imageFile) formData.append('image', imageFile);

    $.ajax({
        url: 'handlers/admin_functions.php',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        dataType: 'json',
        success: function (response) {
            if (response.success) {
                alert('✅ Товар успешно добавлен!');
                loadAdminTab('catalog');
            } else {
                alert('❌ Ошибка: ' + response.message);
            }
        },
        error: function () { alert('❌ Ошибка соединения с сервером'); }
    });
}

function editProduct(id) {
    $.ajax({
        url: 'handlers/admin_functions.php?action=get_catalog',
        type: 'GET',
        dataType: 'json',
        success: function (response) {
            if (response.success) {
                const product = response.catalog.find(p => p.id == id);
                if (product) showEditProductForm(product);
            }
        }
    });
}

function showEditProductForm(product) {
    let html = `
        <div style="background:#fff0f3; border-radius:15px; padding:25px; border:1px solid #ffebef;">
            <h3 style="color:#432719; margin:0 0 20px 0;">✏️ Редактирование товара</h3>
            
            <div id="edit-product-form">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
                    <div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Название товара *</label>
                            <input type="text" id="edit-name" value="${product.name}" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px;">
                        </div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Цена (₽) *</label>
                            <input type="number" id="edit-price" value="${product.price}" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px;">
                        </div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Категория</label>
                            <select id="edit-category" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px;">
                                <option value="торты" ${product.category === 'торты' ? 'selected' : ''}>Торты</option>
                                <option value="десерты" ${product.category === 'десерты' ? 'selected' : ''}>Десерты</option>
                                <option value="пирожные" ${product.category === 'пирожные' ? 'selected' : ''}>Пирожные</option>
                                <option value="общее" ${product.category === 'общее' ? 'selected' : ''}>Общее</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Изображение товара</label>
                            <div style="border:2px dashed #ffafbc; border-radius:10px; padding:20px; text-align:center;">
                                <img id="edit-image-preview" src="${product.image}" style="width:120px; height:120px; object-fit:cover; border-radius:10px; margin-bottom:10px;" onerror="this.src='images/default.jpg'">
                                <input type="file" id="edit-image" accept="image/*" style="display:none;" onchange="previewImage('edit-image','edit-image-preview')">
                                <button type="button" onclick="document.getElementById('edit-image').click()" style="background:#ffafbc; color:#432719; border:none; border-radius:20px; padding:8px 20px; cursor:pointer;">Изменить изображение</button>
                            </div>
                        </div>
                        <div style="margin-bottom:20px;">
                            <label style="display:block; margin-bottom:8px; color:#432719; font-weight:600;">Описание</label>
                            <textarea id="edit-description" rows="3" style="width:100%; padding:12px; border:1px solid #ffd9e0; border-radius:10px;">${product.description || ''}</textarea>
                        </div>
                    </div>
                </div>
                <div style="display:flex; gap:15px; justify-content:flex-end; margin-top:20px;">
                    <button type="button" onclick="loadAdminTab('catalog')" style="padding:12px 30px; background:#f5e6e8; color:#432719; border:none; border-radius:30px; cursor:pointer;">Отмена</button>
                    <button type="button" onclick="updateProduct(${product.id})" style="padding:12px 30px; background:#4CAF50; color:white; border:none; border-radius:30px; cursor:pointer;">💾 Сохранить изменения</button>
                </div>
            </div>
        </div>
    `;

    $('#admin-content').html(html);
}

function updateProduct(id) {
    let formData = new FormData();
    formData.append('action', 'update_product');
    formData.append('id', id);
    formData.append('name', $('#edit-name').val());
    formData.append('description', $('#edit-description').val());
    formData.append('price', $('#edit-price').val());
    formData.append('category', $('#edit-category').val());

    let imageFile = document.getElementById('edit-image').files[0];
    if (imageFile) formData.append('image', imageFile);

    $.ajax({
        url: 'handlers/admin_functions.php',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        dataType: 'json',
        success: function (response) {
            if (response.success) {
                alert('✅ Товар успешно обновлен!');
                loadAdminTab('catalog');
            } else {
                alert('❌ Ошибка: ' + response.message);
            }
        },
        error: function () { alert('❌ Ошибка соединения с сервером'); }
    });
}

function deleteProduct(id) {
    if (confirm('Вы уверены, что хотите удалить этот товар?')) {
        $.ajax({
            url: 'handlers/admin_functions.php',
            type: 'POST',
            data: { action: 'delete_product', id: id },
            dataType: 'json',
            success: function (response) {
                if (response.success) {
                    alert('✅ Товар удален');
                    loadAdminTab('catalog');
                } else {
                    alert('❌ Ошибка: ' + response.message);
                }
            },
            error: function () { alert('❌ Ошибка соединения с сервером'); }
        });
    }
}

// --- Пользователи ---

function showUsersAdmin(users) {
    let html = `
        <h3 style="color:#432719; margin-bottom:20px;">👥 Зарегистрированные пользователи (${users.length})</h3>
        <div style="display:grid; gap:15px; max-height:500px; overflow-y:auto;">
    `;

    if (users.length === 0) {
        html += '<p style="text-align:center; padding:40px; color:#999;">Нет пользователей</p>';
    } else {
        users.forEach(user => {
            html += `
                <div style="background:#fff0f3; border:1px solid #ffebef; border-radius:15px; padding:15px;">
                    <div style="display:flex; justify-content:space-between;">
                        <div>
                            <strong style="font-size:16px; color:#432719;">${user.name || 'Без имени'}</strong>
                            <span style="background:${user.role === 'admin' ? '#ffafbc' : '#f5e6e8'}; color:#432719; padding:3px 10px; border-radius:20px; font-size:12px; margin-left:10px;">${user.role === 'admin' ? '👑 Админ' : '👤 Пользователь'}</span>
                        </div>
                        <div style="color:#888; font-size:12px;">ID: ${user.id}</div>
                    </div>
                    <div style="color:#666; margin:5px 0;">${user.email}</div>
                    <div style="color:#999; font-size:13px;">📞 ${user.phone || 'Не указан'}</div>
                </div>
            `;
        });
    }

    html += '</div>';
    $('#admin-content').html(html);
}

// --- Заказы ---

function showOrdersAdmin(orders) {
    let html = `
        <h3 style="color:#432719; margin-bottom:20px;">📦 История заказов (${orders.length})</h3>
        <div style="display:grid; gap:15px; max-height:500px; overflow-y:auto;">
    `;

    if (orders.length === 0) {
        html += '<p style="text-align:center; padding:40px; color:#999;">Нет заказов</p>';
    } else {
        orders.forEach(order => {
            html += `
                <div style="background:#fff0f3; border:1px solid #ffebef; border-radius:15px; padding:15px;">
                    <div style="display:flex; justify-content:space-between;">
                        <strong style="color:#432719;">Заказ #${order.id}</strong>
                        <span style="color:#888; font-size:12px;">${order.date || 'Дата не указана'}</span>
                    </div>
                    <div style="color:#666; margin:5px 0;">Клиент: ${order.user_name || order.user_email || 'Неизвестен'}</div>
                    <div style="display:flex; justify-content:space-between; margin-top:10px;">
                        <span style="color:#432719;">Товаров: ${order.count || 0}</span>
                        <span style="font-size:18px; font-weight:bold; color:#ffafbc;">${order.total || 0}₽</span>
                    </div>
                </div>
            `;
        });
    }

    html += '</div>';
    $('#admin-content').html(html);
}
