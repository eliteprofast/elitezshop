// Payment service (see the TEST-PAYMENTS repo). Update this after deploying
// it — locally it defaults to the payment server's own dev port.
const PAYMENT_SERVER_URL = "https://paypal-aed-checkout.onrender.com";

// Sends the shopper to the payment service to pay for one or more cart
// items. `items` is [{ id, quantity }]; prices are looked up server-side
// from the product catalog, never trusted from the browser. The current
// page URL is passed through as the return address so the payment service
// can send the shopper back here (and clear the cart) once paid.
function goToPayment(items) {
  const cart = items.map(({ id, quantity }) => ({ id, quantity }));
  const cartParam = encodeURIComponent(JSON.stringify(cart));
  const returnParam = encodeURIComponent(window.location.href.split('?')[0]);
  window.location.href = `${PAYMENT_SERVER_URL}/?cart=${cartParam}&return=${returnParam}`;
}

// Cart management
class CartManager {
  constructor() {
    this.cart = this.loadCart();
    this.init();
  }

  loadCart() {
    const saved = localStorage.getItem('elitez-cart');
    return saved ? JSON.parse(saved) : [];
  }

  saveCart() {
    localStorage.setItem('elitez-cart', JSON.stringify(this.cart));
    this.updateCartCount();
  }

  addToCart(product) {
    const existingItem = this.cart.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cart.push({
        ...product,
        quantity: 1,
        addedAt: new Date().toISOString()
      });
    }

    this.saveCart();
    this.showNotification(`${product.name} added to cart!`);
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCart();
  }

  updateQuantity(productId, quantity) {
    const item = this.cart.find(item => item.id === productId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      this.saveCart();
    }
  }

  getCart() {
    return this.cart;
  }

  clearCart() {
    this.cart = [];
    this.saveCart();
  }

  updateCartCount() {
    const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
      cartCountEl.textContent = count;
    }
  }

  showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 10);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 2000);
  }

  init() {
    this.attachAddToCartListeners();
    this.updateCartCount();
  }

  attachAddToCartListeners() {
    const addButtons = document.querySelectorAll('.add-to-cart-btn');
    addButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const card = btn.closest('.product-card');
        const product = {
          id: card.dataset.productId,
          name: card.dataset.productName,
          price: parseFloat(card.dataset.productPrice),
          category: card.dataset.productCategory,
          description: card.querySelector('p:nth-of-type(1)').textContent
        };
        this.addToCart(product);
      });
    });
  }
}

const cartManager = new CartManager();
