// Объединяет: каталог, авторизация, корзина, админ-панель

// ========== ГЛОБАЛЬНЫЕ НАСТРОЙКИ ==========
const SYSTEM_CONFIG = {
    APP_NAME: 'Dolce Vita',
    CURRENCY: '₽'
};

// ========== ОСНОВНОЙ КЛАСС СИСТЕМЫ ==========
class UnifiedSystem {
    constructor() {
        this.catalog = window.phpData?.catalog || [];
        this.currentUser = window.phpData?.user || null;
        this.isLoggedIn = window.phpData?.isLoggedIn || false;
        this.isAdmin = this.currentUser?.role === 'admin';
        this.cart = [];
        this.init();
    }

    init() {
        console.log('🚀 Инициализация единой системы...');
        
        // Добавляем CSS стили
        this.addStyles();
        
        // Загрузка корзины из localStorage
        this.loadCart();
        
        // Инициализация компонентов
        this.initAuthSystem();
        this.initCatalogSystem();
        this.initCartSystem();
        this.initEventListeners();
        
        console.log('✅ Единая система готова!');
    }

    // ========== СИСТЕМА КАТАЛОГА ==========
    initCatalogSystem() {
        this.renderCatalog();
        this.initFilters();
    }

    renderCatalog() {
        const container = document.getElementById('catalog-grid');
        if (!container) return;

        const loading = document.querySelector('.catalog-loading');
        if (loading) loading.style.display = 'none';

        if (this.catalog.length === 0) {
            container.innerHTML = `<div class="empty-catalog"><div class="empty-icon">🍰</div><h3>Каталог пуст</h3></div>`;
            return;
        }

        let html = '';
        this.catalog.forEach(product => {
            html += `
                <div class="card" data-id="${product.id}" data-category="${product.category}">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='images/default-product.jpg'">
                    <div class="card-content">
                        <h3>${product.name}</h3>
                        <p>${product.description}</p>
                        <div class="price">${product.price}${SYSTEM_CONFIG.CURRENCY}</div>
                        <a href="#" class="card-btn add-to-cart" data-id="${product.id}">
                            ${product.available ? 'Заказать' : 'Нет в наличии'}
                        </a>
                        ${!product.available ? '<div class="out-of-stock">Нет в наличии</div>' : ''}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        this.initCatalogButtons();
        setTimeout(() => this.alignCardsHeight(), 100);
    }

    initFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');

        filterButtons?.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.dataset.filter;
                this.filterProducts(filter);
            });
        });
    }

    filterProducts(filter) {
        const filtered = filter === 'all'
            ? this.catalog
            : this.catalog.filter(p => p.category === filter);
        this.renderFilteredProducts(filtered);
    }

    renderFilteredProducts(products) {
        const container = document.getElementById('catalog-grid');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = `
                <div class="empty-catalog">
                    <div class="empty-icon">🍰</div>
                    <h3>Товары не найдены</h3>
                    <p>Попробуйте изменить фильтры</p>
                </div>
            `;
            return;
        }

        let html = '';

        products.forEach(product => {
            html += `
                <div class="card" data-id="${product.id}" data-category="${product.category}">
                    <img src="${product.image}" alt="${product.name}" 
                         onerror="this.src='images/default-product.jpg'">
                    <div class="card-content">
                        <h3>${product.name}</h3>
                        <p>${product.description}</p>
                        <div class="price">${product.price}${SYSTEM_CONFIG.CURRENCY}</div>
                        <a href="#" class="card-btn add-to-cart" data-id="${product.id}">
                            ${product.available ? 'Заказать' : 'Нет в наличии'}
                        </a>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        this.initCatalogButtons();
    }

    // ========== СИСТЕМА КОРЗИНЫ ==========
    loadCart() {
        try {
            const saved = localStorage.getItem('dolcevita_cart');
            this.cart = saved ? JSON.parse(saved) : [];
            this.updateCartCounter();
        } catch (e) {
            this.cart = [];
            console.error('Ошибка загрузки корзины:', e);
        }
    }

    saveCart() {
        localStorage.setItem('dolcevita_cart', JSON.stringify(this.cart));
        this.updateCartCounter();
    }

    updateCartCounter() {
        const totalItems = this.cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        const counter = document.querySelector('.cart-counter');
        if (counter) {
            counter.textContent = totalItems;
        }
    }

    addToCart(product) {
        // Проверяем, есть ли уже такой товар
        const existingIndex = this.cart.findIndex(item => item.id === product.id);

        if (existingIndex !== -1) {
            // Увеличиваем количество
            this.cart[existingIndex].quantity = (this.cart[existingIndex].quantity || 1) + 1;
        } else {
            // Добавляем новый товар
            this.cart.push({
                ...product,
                quantity: 1
            });
        }

        this.saveCart();
        this.animateCartIcon();
        this.showToast(`${product.name} добавлен в корзину!`, 'success');
    }

    removeFromCart(id) {
        this.cart = this.cart.filter(item => item.id !== id);
        this.saveCart();
        this.showToast('Товар удален из корзины', 'info');
        this.renderCart();
    }

    updateQuantity(id, change) {
        const itemIndex = this.cart.findIndex(item => item.id === id);

        if (itemIndex !== -1) {
            const newQuantity = (this.cart[itemIndex].quantity || 1) + change;

            if (newQuantity < 1) {
                this.removeFromCart(id);
            } else {
                this.cart[itemIndex].quantity = newQuantity;
                this.saveCart();
                this.renderCart();
            }
        }
    }

    clearCart() {
        if (this.cart.length === 0) return;

        if (confirm('Очистить корзину?')) {
            this.cart = [];
            this.saveCart();
            this.showToast('Корзина очищена', 'info');
            this.renderCart();
        }
    }

    renderCart() {
        const container = document.getElementById('cart-items-list');
        const totalPriceElement = document.getElementById('total-price');
        const clearBtn = document.getElementById('clear-cart-btn');
        const checkoutBtn = document.getElementById('checkout-btn');

        if (!container) return;

        // Если корзина пуста
        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <div class="empty-cart-icon">🛒</div>
                    <h3>Корзина пуста</h3>
                    <p>Добавьте товары из каталога</p>
                </div>
            `;

            if (totalPriceElement) totalPriceElement.textContent = '0';
            if (clearBtn) clearBtn.disabled = true;
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        // Рассчитываем общую сумму
        const totalPrice = this.calculateCartTotal();

        // Отображаем товары
        let html = '';
        this.cart.forEach(item => {
            const itemTotal = item.price * (item.quantity || 1);
            html += `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.price}${SYSTEM_CONFIG.CURRENCY} × ${item.quantity || 1} = ${itemTotal}${SYSTEM_CONFIG.CURRENCY}</div>
                    </div>
                    <div class="cart-item-controls">
                        <div class="cart-item-quantity">
                            <button class="quantity-btn minus" data-id="${item.id}">-</button>
                            <span>${item.quantity || 1}</span>
                            <button class="quantity-btn plus" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-btn" data-id="${item.id}">Удалить</button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;

        // Обновляем итоговую сумму
        if (totalPriceElement) {
            totalPriceElement.textContent = totalPrice;
        }

        // Активируем кнопки
        if (clearBtn) clearBtn.disabled = false;
        if (checkoutBtn) checkoutBtn.disabled = false;

        // Добавляем обработчики для кнопок +/- и удаления
        this.initCartItemButtons();
    }

    calculateCartTotal() {
        return this.cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    }

    animateCartIcon() {
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            cartIcon.classList.add('pulse');
            setTimeout(() => cartIcon.classList.remove('pulse'), 500);
        }
    }

    initCartSystem() {
        this.renderCart();
        this.initCartButtons();
    }

    initCartItemButtons() {
        // Кнопки минус
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = parseInt(btn.dataset.id);
                this.updateQuantity(id, -1);
            });
        });

        // Кнопки плюс
        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = parseInt(btn.dataset.id);
                this.updateQuantity(id, 1);
            });
        });

        // Кнопки удалить
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = parseInt(btn.dataset.id);
                this.removeFromCart(id);
            });
        });
    }

    // ========== СИСТЕМА АВТОРИЗАЦИИ ==========
    initAuthSystem() {
        // Обновляем интерфейс в зависимости от статуса авторизации
        this.updateUserInterface();
    }

    updateUserInterface() {
        // Эта функция будет обновлять интерфейс после AJAX-операций
        // но при загрузке страницы статус уже определен PHP
    }

    // ========== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==========
    showToast(message, type = 'info') {
        // Простая реализация toast-уведомлений
        const toast = document.createElement('div');
        toast.className = `system-toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#ffafbc'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 10001;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ========== ОБРАБОТЧИКИ СОБЫТИЙ ==========
    initCatalogButtons() {
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const productId = parseInt(btn.dataset.id);
                const product = this.catalog.find(p => p.id === productId);
                if (!product || !product.available) {
                    this.showToast('Этот товар временно отсутствует', 'warning');
                    return;
                }
                this.addToCart(product);
                this.animateAddToCart(btn, product);
            });
        });
    }

    alignCardsHeight() {
        setTimeout(() => {
            if (window.$) {
                let maxHeight = 0;
                $('.catalog-grid .card').each(function() {
                    $(this).css('height', 'auto');
                    let h = $(this).outerHeight();
                    if (h > maxHeight) maxHeight = h;
                });
                $('.catalog-grid .card').css('height', maxHeight + 'px');
            } else {
                const cards = document.querySelectorAll('.catalog-grid .card');
                let maxHeight = 0;

                cards.forEach(card => {
                    card.style.height = 'auto';
                    let h = card.offsetHeight;
                    if (h > maxHeight) maxHeight = h;
                });

                cards.forEach(card => {
                    card.style.height = maxHeight + 'px';
                });
            }
        }, 100);
    }

    initCartButtons() {
        // Открытие корзины
        document.querySelector('.cart-icon')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showCart();
        });

        // Кнопка закрытия корзины
        document.getElementById('close-cart-modal')?.addEventListener('click', () => {
            this.hideCart();
        });

        // Кнопка очистки корзины
        document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
            this.clearCart();
        });

        // Кнопка оформления заказа
        document.getElementById('checkout-btn')?.addEventListener('click', () => {
            this.checkout();
        });
    }

    animateAddToCart(button, product) {
        const flyIcon = document.createElement('div');
        flyIcon.className = 'flying-icon';
        flyIcon.textContent = '🛒';
        flyIcon.style.cssText = `
            position: fixed;
            font-size: 24px;
            color: #ffafbc;
            z-index: 10000;
            pointer-events: none;
        `;

        const btnRect = button.getBoundingClientRect();
        flyIcon.style.left = (btnRect.left + 15) + 'px';
        flyIcon.style.top = (btnRect.top + 15) + 'px';

        document.body.appendChild(flyIcon);

        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            const cartRect = cartIcon.getBoundingClientRect();

            const animation = flyIcon.animate([
                {
                    left: flyIcon.style.left,
                    top: flyIcon.style.top,
                    fontSize: '24px',
                    opacity: 1
                },
                {
                    left: (cartRect.left + 10) + 'px',
                    top: (cartRect.top + 10) + 'px',
                    fontSize: '12px',
                    opacity: 0.7
                }
            ], {
                duration: 800,
                easing: 'ease-in-out'
            });

            animation.onfinish = () => {
                flyIcon.remove();
                this.animateCartIcon();
            };
        } else {
            flyIcon.remove();
            this.animateCartIcon();
        }
    }

    showCart() {
        this.renderCart();
        const cartModal = document.getElementById('cart-modal');
        if (cartModal) {
            cartModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    hideCart() {
        const cartModal = document.getElementById('cart-modal');
        if (cartModal) {
            cartModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // ========== ГЛАВНЫЕ ОБРАБОТЧИКИ ==========
    initEventListeners() {
        // Закрытие модальных окон
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', function() {
                const modal = this.closest('.modal-overlay');
                if (modal) {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        });

        // Закрытие при клике вне окна
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        });

        // Открытие окна регистрации
        document.getElementById('register-btn')?.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('register-modal').style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });

        // Открытие окна входа
        document.getElementById('login-btn')?.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('login-modal').style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });

        // Переход от входа к регистрации
        document.getElementById('go-to-register')?.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('login-modal').style.display = 'none';
            document.getElementById('register-modal').style.display = 'flex';
        });

        // Форма регистрации
        document.getElementById('registration-form')?.addEventListener('submit', (e) => {
            e.preventDefault();

            const formData = new FormData(e.target);
            const $submitBtn = $(e.target).find('.submit-btn');
            $submitBtn.prop('disabled', true).text('Регистрация...');

            $.ajax({
                url: 'handlers/register.php',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                dataType: 'json',
                success: (response) => {
                    if (response.success) {
                        this.showToast(response.message, 'success');
                        setTimeout(() => {
                            document.getElementById('register-modal').style.display = 'none';
                            document.body.style.overflow = 'auto';
                            location.reload(); // Перезагружаем для обновления сессии
                        }, 1500);
                    } else {
                        this.showToast(response.message, 'error');
                        $submitBtn.prop('disabled', false).text('Зарегистрироваться');
                    }
                },
                error: () => {
                    this.showToast('Ошибка соединения с сервером', 'error');
                    $submitBtn.prop('disabled', false).text('Зарегистрироваться');
                }
            });
        });

        // Форма входа
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const $submitBtn = $(e.target).find('.submit-btn');
            $submitBtn.prop('disabled', true).text('Вход...');

            $.ajax({
                url: 'handlers/login.php',
                type: 'POST',
                data: { email, password },
                dataType: 'json',
                success: (response) => {
                    if (response.success) {
                        this.showToast(response.message, 'success');
                        setTimeout(() => {
                            document.getElementById('login-modal').style.display = 'none';
                            document.body.style.overflow = 'auto';
                            location.reload(); // Перезагружаем для обновления сессии
                        }, 1500);
                    } else {
                        this.showToast(response.message, 'error');
                        $submitBtn.prop('disabled', false).text('Войти');
                    }
                },
                error: () => {
                    this.showToast('Ошибка соединения с сервером', 'error');
                    $submitBtn.prop('disabled', false).text('Войти');
                }
            });
        });

        // Кнопка "Наверх"
        const backToTop = document.getElementById('back-to-top');
        if (backToTop) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 300) {
                    backToTop.classList.add('show');
                } else {
                    backToTop.classList.remove('show');
                }
            });

            backToTop.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }
    }

    checkout() {
        if (this.cart.length === 0) {
            this.showToast('Корзина пуста', 'error');
            return;
        }

        if (!this.isLoggedIn) {
            this.showToast('Для оформления заказа необходимо войти в систему', 'error');
            this.hideCart();
            setTimeout(() => {
                document.getElementById('login-modal').style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }, 300);
            return;
        }

        const total = this.calculateCartTotal();
        const orderData = {
            items: this.cart,
            total: total,
            count: this.cart.reduce((sum, item) => sum + item.quantity, 0)
        };

        $.ajax({
            url: 'handlers/order.php',
            type: 'POST',
            data: JSON.stringify(orderData),
            contentType: 'application/json',
            dataType: 'json',
            success: (response) => {
                if (response.success) {
                    this.showToast(response.message, 'success');
                    this.cart = [];
                    this.saveCart();
                    this.hideCart();
                } else {
                    this.showToast(response.message, 'error');
                }
            },
            error: () => {
                this.showToast('Ошибка при оформлении заказа', 'error');
            }
        });
    }

    // ========== CSS СТИЛИ ==========
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            
            .cart-icon.pulse {
                animation: pulse 0.5s ease-in-out;
            }
            
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.3); }
            }
            
            .empty-cart {
                text-align: center;
                padding: 40px 20px;
            }
            
            .empty-cart-icon {
                font-size: 60px;
                margin-bottom: 20px;
                color: #ddd;
            }
            
            .cart-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px;
                border-bottom: 1px solid #eee;
                background: #f9f9f9;
                border-radius: 8px;
                margin-bottom: 10px;
            }
            
            .cart-item-info {
                flex: 1;
            }
            
            .cart-item-name {
                font-weight: 600;
                color: #432719;
                margin-bottom: 5px;
            }
            
            .cart-item-price {
                color: #666;
                font-size: 14px;
            }
            
            .cart-item-controls {
                display: flex;
                align-items: center;
                gap: 15px;
            }
            
            .cart-item-quantity {
                display: flex;
                align-items: center;
                gap: 10px;
                background: white;
                padding: 5px 10px;
                border-radius: 20px;
                border: 1px solid #ddd;
            }
            
            .quantity-btn {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                border: none;
                background: #ffafbc;
                color: white;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                transition: all 0.3s;
            }
            
            .quantity-btn:hover {
                background: #ff97a8;
                transform: scale(1.1);
            }
            
            .remove-btn {
                background: #ff6b6b;
                color: white;
                border: none;
                padding: 8px 15px;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.3s;
            }
            
            .remove-btn:hover {
                background: #ff5252;
            }
            
            .toast-success { background: #4CAF50; }
            .toast-error { background: #f44336; }
            .toast-warning { background: #ff9800; }
            .toast-info { background: #ffafbc; }
        `;
        document.head.appendChild(style);
    }
}

// ========== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ ==========
document.addEventListener('DOMContentLoaded', () => {
    window.unifiedSystem = new UnifiedSystem();
    console.log('🚀 Единая система инициализирована!');
});