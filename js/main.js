// Cart functionality
let cart = [];
let cartTotal = 0;

// Load cart from localStorage
document.addEventListener('DOMContentLoaded', function() {
    const savedCart = localStorage.getItem('mamoCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
    
    // Mobile menu toggle
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    
    menuToggle.addEventListener('click', function() {
        mainNav.classList.toggle('active');
    });
    
    // Cart icon click
    document.querySelector('.cart-icon').addEventListener('click', function(e) {
        e.preventDefault();
        openCart();
    });
    
    // Close cart when clicking outside
    document.addEventListener('click', function(e) {
        const cartModal = document.getElementById('cartModal');
        const cartIcon = document.querySelector('.cart-icon');
        const menuToggle = document.getElementById('menuToggle');
        const mainNav = document.getElementById('mainNav');
        
        // Close cart if clicked outside
        if (cartModal.classList.contains('active')) {
            if (!cartModal.contains(e.target) && !cartIcon.contains(e.target)) {
                closeCart();
            }
        }
        
        // Close menu if clicked outside
        if (mainNav.classList.contains('active')) {
            if (!mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
                mainNav.classList.remove('active');
            }
        }
    });
    
    // Search functionality
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = this.value.toLowerCase();
                filterProducts(searchTerm);
            }
        });
    }
});

// Add to cart function
function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartUI();
    showNotification(`${name} adicionado ao carrinho!`);
    
    // Animate cart icon
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.transform = 'scale(1.2)';
    setTimeout(() => {
        cartIcon.style.transform = 'scale(1)';
    }, 200);
}

// Remove from cart
function removeFromCart(index) {
    const itemName = cart[index].name;
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
    showNotification(`${itemName} removido do carrinho`, 'info');
}

// Update quantity
function updateQuantity(index, change) {
    cart[index].quantity += change;
    
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        saveCart();
        updateCartUI();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('mamoCart', JSON.stringify(cart));
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const cartItems = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    
    // Update count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Calculate total
    cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `R$ ${cartTotal.toFixed(2).replace('.', ',')}`;
    
    // Update items list
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Seu carrinho está vazio</p>
                <p style="font-size: 12px; margin-top: 10px;">Adicione produtos para começar</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <i class="fas fa-gem"></i>
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                    <div style="margin-top: 10px; display: flex; align-items: center; gap: 10px;">
                        <button onclick="updateQuantity(${index}, -1)" style="padding: 5px 10px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 3px;">-</button>
                        <span style="font-weight: 600; min-width: 20px; text-align: center;">${item.quantity}</span>
                        <button onclick="updateQuantity(${index}, 1)" style="padding: 5px 10px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 3px;">+</button>
                    </div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${index})" title="Remover item">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }
}

// Open cart modal
function openCart() {
    document.getElementById('cartModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close cart modal
function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Checkout via WhatsApp
function checkout() {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    
    let message = '🛍️ *Novo Pedido - Mamô Acessórios*%0A%0A';
    message += '*Itens do Pedido:*%0A';
    message += '─────────────────%0A';
    
    cart.forEach((item, index) => {
        const itemTotal = (item.price * item.quantity).toFixed(2).replace('.', ',');
        message += `${index + 1}. ${item.name}%0A`;
        message += `   Qtd: ${item.quantity}x | R$ ${item.price.toFixed(2).replace('.', ',')} cada%0A`;
        message += `   Subtotal: R$ ${itemTotal}%0A%0A`;
    });
    
    message += '─────────────────%0A';
    message += `*💰 Total do Pedido: R$ ${cartTotal.toFixed(2).replace('.', ',')}*%0A%0A`;
    message += `📍 *Local de Entrega:* Conceição do Araguaia, PA%0A`;
    message += `🚚 *Entrega:* Grátis%0A`;
    message += `💳 *Pagamento:* Pix, Dinheiro ou Cartão%0A%0A`;
    message += `Por favor, confirme a disponibilidade dos itens. Obrigada! 😊`;
    
    // Replace with your WhatsApp number (format: 5594XXXXXXXXX)
    const phone = '5594992500073';
    const whatsappUrl = `https://wa.me/${phone}?text=${message}`;
    
    window.open(whatsappUrl, '_blank');
    
    // Optional: Clear cart after checkout
    // clearCart();
}

// Clear cart
function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
    closeCart();
    showNotification('Pedido enviado! Obrigada por comprar conosco 💕');
}

// Filter products by search
function filterProducts(searchTerm) {
    const productCards = document.querySelectorAll('.product-card');
    let foundCount = 0;
    
    productCards.forEach(card => {
        const productName = card.querySelector('h3').textContent.toLowerCase();
        const productCategory = card.querySelector('.product-category').textContent.toLowerCase();
        
        if (productName.includes(searchTerm) || productCategory.includes(searchTerm)) {
            card.style.display = 'block';
            foundCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Show message if no products found
    const productsSection = document.querySelector('.products');
    let noResultsMsg = document.querySelector('.no-results');
    
    if (foundCount === 0) {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.className = 'no-results';
            noResultsMsg.style.cssText = 'text-align: center; padding: 40px; color: #666;';
            noResultsMsg.innerHTML = `
                <i class="fas fa-search" style="font-size: 48px; margin-bottom: 15px; color: #ddd;"></i>
                <p>Nenhum produto encontrado para "${searchTerm}"</p>
            `;
            document.querySelector('.products-grid').after(noResultsMsg);
        }
    } else {
        if (noResultsMsg) {
            noResultsMsg.remove();
        }
    }
    
    // Scroll to products
    document.getElementById('produtos').scrollIntoView({ behavior: 'smooth' });
}

// Notification system
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    const colors = {
        success: '#4caf50',
        info: '#2196f3',
        warning: '#ff9800',
        error: '#f44336'
    };
    
    const icons = {
        success: 'fa-check-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle',
        error: 'fa-times-circle'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.success};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        font-family: 'Montserrat', sans-serif;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    notification.innerHTML = `
        <i class="fas ${icons[type] || icons.success}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);
        
        if (target) {
            // Close mobile menu if open
            document.getElementById('mainNav').classList.remove('active');
            
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification {
        backdrop-filter: blur(10px);
    }
`;
document.head.appendChild(style);

// Wishlist functionality (bonus)
let wishlist = [];

function toggleWishlist(productName) {
    const index = wishlist.indexOf(productName);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showNotification(`${productName} removido dos favoritos`, 'info');
        return false;
    } else {
        wishlist.push(productName);
        showNotification(`${productName} adicionado aos favoritos!`, 'success');
        return true;
    }
}

// Add event listeners to wishlist buttons
document.addEventListener('DOMContentLoaded', function() {
    const wishlistButtons = document.querySelectorAll('.btn-wishlist');
    
    wishlistButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.product-card');
            const productName = card.querySelector('h3').textContent;
            
            const isAdded = toggleWishlist(productName);
            this.innerHTML = isAdded ? '<i class="fas fa-heart" style="color: #e74c3c;"></i>' : '<i class="far fa-heart"></i>';
        });
    });
});

// Quick view functionality (bonus)
function quickView(productName, price, category) {
    const modal = document.createElement('div');
    modal.className = 'quick-view-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 40px; border-radius: 10px; max-width: 500px; width: 90%; position: relative;">
            <button onclick="this.closest('.quick-view-modal').remove()" style="position: absolute; top: 15px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer; color: #666;">
                <i class="fas fa-times"></i>
            </button>
            <div style="text-align: center;">
                <div style="width: 200px; height: 250px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); margin: 0 auto 20px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 60px; color: white;">
                    <i class="fas fa-gem"></i>
                </div>
                <h2 style="font-size: 24px; margin-bottom: 10px; color: #1a1a1a;">${productName}</h2>
                <p style="color: #666; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px;">${category}</p>
                <p style="font-size: 28px; color: #c9a96e; font-weight: 600; margin-bottom: 20px;">R$ ${price.toFixed(2).replace('.', ',')}</p>
                <button onclick="addToCart('${productName}', ${price}); this.closest('.quick-view-modal').remove();" style="padding: 15px 40px; background: #1a1a1a; color: white; border: none; font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; text-transform: uppercase; letter-spacing: 1px;">
                    Adicionar ao Carrinho
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    setTimeout(() => {
        modal.style.opacity = '1';
    }, 10);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.opacity = '0';
            setTimeout(() => modal.remove(), 300);
        }
    });
}

// Add event listeners to quick view buttons
document.addEventListener('DOMContentLoaded', function() {
    const quickViewButtons = document.querySelectorAll('.btn-quickview');
    
    quickViewButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.product-card');
            const productName = card.querySelector('h3').textContent;
            const priceText = card.querySelector('.current-price').textContent;
            const price = parseFloat(priceText.replace('R$', '').replace('.', '').replace(',', '.'));
            const category = card.querySelector('.product-category').textContent;
            
            quickView(productName, price, category);
        });
    });
});

// Sticky header effect
let lastScrollTop = 0;

window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > lastScrollTop && scrollTop > 100) {
        // Scrolling down
        header.style.transform = 'translateY(-100%)';
    } else {
        // Scrolling up
        header.style.transform = 'translateY(0)';
    }
    
    lastScrollTop = scrollTop;
    
    // Add shadow on scroll
    if (scrollTop > 50) {
        header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
    }
});

// Add transition to header
document.querySelector('.header').style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';

console.log('🛍️ Mamô Acessórios - Sistema de E-commerce carregado com sucesso!');
console.log('📦 Carrinho persistente via localStorage ativo');
console.log('💬 Integração WhatsApp Business pronta');