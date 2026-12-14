/* ==================== AROMATICO — app.js ==================== */

const products = [
    {
        id: 1,
        name: "White Musk",
        category: "women",
        price: 8500,
        size: "50 мл",
        description: "Легкий и чистый аромат с нотами белого мускуса, ириса и цветочного букета. Идеален для ежедневного ношения.",
        image: "https://images.unsplash.com/photo-1599386727189-83e9b3190e2a?w=600&auto=format&fit=crop&q=80&ixlib=rb-4.0.3"
    },
    {
        id: 2,
        name: "Oud Imperial",
        category: "men",
        price: 14500,
        size: "100 мл",
        description: "Насыщенный восточный аромат с древесными нотами уд, кожи и пряных аккордов. Для уверенных в себе.",
        image: "https://images.unsplash.com/photo-1606317563773-920b6d1a053c?w=600&auto=format&fit=crop&q=80&ixlib=rb-4.0.3"
    },
    {
        id: 3,
        name: "Neroli Portofino",
        category: "unisex",
        price: 11200,
        size: "50 мл",
        description: "Свежий цитрусовый аромат с нотой neroli, амбра и морозного аккорда. Вдохновлен итальянским побережьем.",
        image: "https://images.unsplash.com/photo-1617546670063-2b1b9c9d0b1c?w=600&auto=format&fit=crop&q=80&ixlib=rb-4.0.3"
    },
    {
        id: 4,
        name: "Niche Noir",
        category: "niche",
        price: 22000,
        size: "100 мл",
        description: "Авторская нишевая композиция с редкими ингредиентами. Ограниченная серия, ручная работа парфюмера.",
        image: "https://images.unsplash.com/photo-1536444767592-0f2f7b7c6e2e?w=600&auto=format&fit=crop&q=80&ixlib=rb-4.0.3"
    },
    {
        id: 5,
        name: "Rose Éclat",
        category: "women",
        price: 9600,
        size: "50 мл",
        description: "Нежный цветочный аромат с доминирующей нотой болгарской розы и Leicht нотой персика.",
        image: "https://images.unsplash.com/photo-1585287721937-2a9b8c1e5e2c?w=600&auto=format&fit=crop&q=80&ixlib=rb-4.0.3"
    },
    {
        id: 6,
        name: "Timber & Spice",
        category: "men",
        price: 10800,
        size: "100 мл",
        description: "Древесно-пряный аромат с нотами сандала, черного перца и ванили. Теплый и уютный.",
        image: "https://images.unsplash.com/photo-1600585154340-beff961cd6d9?w=600&auto=format&fit=crop&q=80&ixlib=rb-4.0.3"
    }
];

let cart = JSON.parse(localStorage.getItem('aromatico_cart')) || [];

// ---------- helpers ----------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function formatPrice(n) {
    return n.toLocaleString('ru-RU') + ' ₽';
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    $$('#cart-count').forEach(el => { el.textContent = totalItems; });
    const mobileCount = $('#mobile-cart-count');
    if (mobileCount) mobileCount.textContent = totalItems;
}

function saveCart() {
    localStorage.setItem('aromatico_cart', JSON.stringify(cart));
    updateCartCount();
}

// ---------- cart logic ----------
function addToCart(id, qty = 1) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ ...product, qty });
    }
    saveCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else {
        saveCart();
        renderCart();
    }
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}
// ---------- rendering ----------
function renderProductCard(containerId, list) {
    const container = $(containerId);
    if (!container) return;
    container.innerHTML = list.map(p => `
        <article class="product-card">
            <div class="product-card__image">
                <img src="${p.image}" alt="${p.name}" loading="lazy">
            </div>
            <div class="product-card__body">
                <div class="product-card__category">${p.category}</div>
                <div class="product-card__name">${p.name}</div>
                <div class="product-card__price">${formatPrice(p.price)}</div>
            </div>
            <button class="btn btn--primary btn--large product-card__btn" style="margin-top:auto" data-add="${p.id}">В корзину</button>
        </article>
    `).join('');

    container.querySelectorAll('[data-add]').forEach(btn => {
        btn.addEventListener('click', () => {
            addToCart(Number(btn.dataset.add));
            btn.textContent = 'Добавлено';
            setTimeout(() => btn.textContent = 'В корзину', 1200);
        });
    });
}

function renderCatalog() {
    const cat = new URLSearchParams(location.search).get('cat') || 'all';
    const priceRange = $('#price-filter')?.value || 'all';
    const sort = $('#sort-select')?.value || 'default';

    let filtered = products;

    if (cat !== 'all') filtered = filtered.filter(p => p.category === cat);

    if (priceRange !== 'all') {
        const [min, max] = priceRange.split('-').map(Number);
        if (max) filtered = filtered.filter(p => p.price >= min && p.price <= max);
        else filtered = filtered.filter(p => p.price >= min);
    }

    if (sort === 'price-asc') filtered.sort((a,b) => a.price - b.price);
    if (sort === 'price-desc') filtered.sort((a,b) => b.price - a.price);
    if (sort === 'name') filtered.sort((a,b) => a.name.localeCompare(b.name));

    const title = $('#catalog-title');
    if (title) {
        const labels = { all: 'Каталог парфюмерии', women: 'Для неё', men: 'Для него', unisex: 'Унисекс', niche: 'Нишевые ароматы' };
        title.textContent = labels[cat] || 'Каталог парфюмерии';
    }

    const grid = $('#catalog-products');
    const empty = $('#catalog-empty');
    if (grid) {
        if (filtered.length) {
            grid.style.display = 'grid';
            empty.style.display = 'none';
            renderProductCard('#catalog-products', filtered);
        } else {
            grid.style.display = 'none';
            empty.style.display = 'block';
        }
    }

    // activate filter button
    $$('.filter-btn').forEach(b => {
        b.classList.toggle('filter-btn--active', b.dataset.cat === cat);
    });
}

function renderProductPage() {
    const id = Number(new URLSearchParams(location.search).get('id'));
    const product = products.find(p => p.id === id);
    if (!product) {
        document.title = 'Товар не найден | AROMATICO';
        return;
    }

    document.title = `${product.name} | AROMATICO`;
    $('#product-title').textContent = product.name;
    $('#product-category').textContent = product.category;
    $('#product-size').textContent = product.size;
    $('#product-price').textContent = formatPrice(product.price);
    $('#product-description').textContent = product.description;

    const gallery = $('#product-gallery');
    gallery.innerHTML = `
        <img src="${product.image}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;">
    `;

    $('#add-to-cart')?.addEventListener('click', () => {
        const qty = Number($('#product-qty').value || 1);
        addToCart(id, qty);
        const btn = $('#add-to-cart');
        const old = btn.textContent;
        btn.textContent = 'Добавлено';
        setTimeout(() => btn.textContent = old, 1200);
    });
}
function renderCart() {
    const container = $('#cart-items');
    const totalEl = $('#cart-total');
    const checkoutBtn = $('#checkout-btn');
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--color-muted);padding:40px;">Корзина пуста</p>';
        if (totalEl) totalEl.textContent = '0 ₽';
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item__image">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
            </div>
            <div class="cart-item__info">
                <div class="cart-item__name">${item.name}</div>
                <div class="cart-item__meta">${item.category} · ${item.size}</div>
                <div class="cart-item__price">${formatPrice(item.price)}</div>
                <div class="cart-item__controls">
                    <button class="btn btn--outline" data-change="${item.id}" data-delta="-1" style="padding:6px 10px;font-size:0.9rem">−</button>
                    <input type="number" class="cart-item__qty-input" value="${item.qty}" data-qty="${item.id}">
                    <button class="btn btn--outline" data-change="${item.id}" data-delta="1" style="padding:6px 10px;font-size:0.9rem">+</button>
                    <button class="cart-item__remove" data-remove="${item.id}">Удалить</button>
                </div>
            </div>
        </div>
    `).join('');

    if (totalEl) totalEl.textContent = formatPrice(getCartTotal());

    container.querySelectorAll('[data-change]').forEach(btn => {
        btn.addEventListener('click', () => changeQty(Number(btn.dataset.change), Number(btn.dataset.delta)));
    });
    container.querySelectorAll('.cart-item__qty-input').forEach(input => {
        input.addEventListener('change', () => {
            const id = Number(input.dataset.qty);
            const val = Math.max(1, Number(input.value || 1));
            const item = cart.find(i => i.id === id);
            if (item) item.qty = val;
            saveCart();
            renderCart();
        });
    });
    container.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(Number(btn.dataset.remove)));
    });

    if (checkoutBtn) {
        checkoutBtn.onclick = () => {
            alert('Спасибо за заказ! Мы свяжемся с вами для подтверждения.');
            cart = [];
            saveCart();
            renderCart();
        };
    }
}

// ---------- init ----------
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();

    const page = document.body.className || location.pathname.split('/').pop() || 'index';

    if (location.pathname.endsWith('catalog.html') || location.pathname.endsWith('catalog')) {
        renderCatalog();
        $('#reset-filters')?.addEventListener('click', () => {
            $('#price-filter').value = 'all';
            $('#sort-select').value = 'default';
            history.replaceState(null, '', 'catalog.html');
            renderCatalog();
        });
        $('#price-filter')?.addEventListener('change', renderCatalog);
        $('#sort-select')?.addEventListener('change', renderCatalog);
        $$('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const cat = btn.dataset.cat;
                history.replaceState(null, '', `catalog.html?cat=${cat}`);
                renderCatalog();
            });
        });
    }

    if (location.pathname.endsWith('product.html') || location.pathname.endsWith('product')) {
        renderProductPage();
    }

    if (location.pathname.endsWith('cart.html') || location.pathname.endsWith('cart')) {
        renderCart();
    }

    // featured products on index
    if ($('#featured-products')) {
        renderProductCard('#featured-products', products.slice(0, 4));
    }

    // ---------- Mobile menu ----------
    const menuToggle = $('.menu-toggle');
    const menuClose = $('.menu-close');
    const mobileMenuOverlay = $('#mobile-menu-overlay');
    const mobileMenu = $('#mobile-menu');

    function openMenu() {
        if (menuToggle) menuToggle.classList.add('menu-toggle--active');
        if (mobileMenuOverlay) mobileMenuOverlay.style.display = 'block';
        if (mobileMenu) {
            mobileMenu.classList.add('mobile-menu--open');
            mobileMenu.style.display = 'block';
        }
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        if (menuToggle) menuToggle.classList.remove('menu-toggle--active');
        if (mobileMenuOverlay) mobileMenuOverlay.style.display = 'none';
        if (mobileMenu) {
            mobileMenu.classList.remove('mobile-menu--open');
            setTimeout(() => { if (mobileMenu) mobileMenu.style.display = 'none'; }, 350);
        }
        document.body.style.overflow = '';
    }

    if (menuToggle) menuToggle.addEventListener('click', openMenu);
    if (menuClose) menuClose.addEventListener('click', closeMenu);
    if (mobileMenuOverlay) mobileMenuOverlay.addEventListener('click', closeMenu);

    // Закрытие при клике на ссылку мобильного меню
    $$('.mobile-menu__link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });
});