// Cart page functionality
class CartPage {
  constructor() {
    this.cartItemsContainer = document.getElementById('cart-items');
    this.cartEmptyMessage = document.getElementById('cart-empty-message');
    this.cartSummary = document.getElementById('cart-summary');
    this.modal = document.getElementById('details-modal');
    this.modalClose = document.querySelector('.modal-close');
    this.init();
  }

  init() {
    this.handleOrderComplete();
    this.renderCart();
    this.attachEventListeners();
  }

  // If we were just redirected back from the payment service after a
  // successful payment (?orderComplete=1), clear the cart and confirm it,
  // then strip the param so a refresh doesn't repeat the message.
  handleOrderComplete() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('orderComplete') !== '1') return;

    cartManager.clearCart();
    cartManager.showNotification('Thank you! Your order has been placed.');
    window.history.replaceState({}, '', window.location.pathname);
  }

  renderCart() {
    const cart = cartManager.getCart();

    if (cart.length === 0) {
      this.cartItemsContainer.innerHTML = '';
      this.cartEmptyMessage.style.display = 'block';
      this.cartSummary.style.display = 'none';
      return;
    }

    this.cartEmptyMessage.style.display = 'none';
    this.cartSummary.style.display = 'block';

    this.cartItemsContainer.innerHTML = cart
      .map(item => `
        <article class="cart-item">
          <div class="item-header">
            <h3>${item.name}</h3>
            <button class="remove-btn" data-product-id="${item.id}" title="Remove from cart">×</button>
          </div>
          <div class="item-details">
            <p class="category">${item.category}</p>
            <p class="price">AED ${item.price}</p>
          </div>
          <div class="item-quantity">
            <label>Quantity:</label>
            <div class="quantity-controls">
              <button class="qty-btn minus" data-product-id="${item.id}">−</button>
              <span class="quantity" data-product-id="${item.id}">${item.quantity}</span>
              <button class="qty-btn plus" data-product-id="${item.id}">+</button>
            </div>
            <span class="item-total">Total: AED ${(item.price * item.quantity).toFixed(2)}</span>
          </div>
          <div class="item-actions">
            <button class="button button-secondary view-btn" data-product-id="${item.id}">View Details</button>
            <button class="button button-primary pay-btn" data-product-id="${item.id}">Pay Online</button>
            <button class="button button-danger remove-from-cart-btn" data-product-id="${item.id}">Remove</button>
          </div>
        </article>
      `)
      .join('');

    this.updateSummary();
  }

  updateSummary() {
    const cart = cartManager.getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxes = subtotal * 0.05; // 5% tax
    const total = subtotal + taxes;

    document.getElementById('subtotal').textContent = `AED ${subtotal.toFixed(2)}`;
    document.getElementById('taxes').textContent = `AED ${taxes.toFixed(2)}`;
    document.getElementById('total').textContent = `AED ${total.toFixed(2)}`;
  }

  attachEventListeners() {
    // Remove button
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-btn')) {
        const productId = e.target.dataset.productId;
        cartManager.removeFromCart(productId);
        this.renderCart();
      }

      // Quantity buttons
      if (e.target.classList.contains('qty-btn')) {
        const productId = e.target.dataset.productId;
        const cart = cartManager.getCart();
        const item = cart.find(i => i.id === productId);

        if (e.target.classList.contains('minus')) {
          cartManager.updateQuantity(productId, item.quantity - 1);
        } else if (e.target.classList.contains('plus')) {
          cartManager.updateQuantity(productId, item.quantity + 1);
        }

        this.renderCart();
      }

      // View Details button
      if (e.target.classList.contains('view-btn')) {
        const productId = e.target.dataset.productId;
        const cart = cartManager.getCart();
        const item = cart.find(i => i.id === productId);
        this.showDetailsModal(item);
      }

      // Pay Online button
      if (e.target.classList.contains('pay-btn')) {
        const productId = e.target.dataset.productId;
        const cart = cartManager.getCart();
        const item = cart.find(i => i.id === productId);
        goToPayment([{ id: item.id, quantity: item.quantity }]);
      }

      // Remove from Cart button
      if (e.target.classList.contains('remove-from-cart-btn')) {
        const productId = e.target.dataset.productId;
        cartManager.removeFromCart(productId);
        this.renderCart();
      }
    });

    // Modal close button
    this.modalClose.addEventListener('click', () => {
      this.closeModal();
    });

    // Click outside modal to close
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    // Checkout button
    document.querySelector('.checkout-btn').addEventListener('click', () => {
      const cart = cartManager.getCart();
      if (cart.length === 0) return;
      goToPayment(cart.map(item => ({ id: item.id, quantity: item.quantity })));
    });
  }

  showDetailsModal(item) {
    document.getElementById('modal-product-name').textContent = item.name;
    document.getElementById('modal-product-category').textContent = item.category;
    document.getElementById('modal-product-price').textContent = item.price;
    document.getElementById('modal-product-description').textContent = item.description;

    const payBtn = document.getElementById('modal-pay-btn');
    payBtn.onclick = () => {
      goToPayment([{ id: item.id, quantity: item.quantity }]);
    };

    this.modal.style.display = 'flex';
  }

  closeModal() {
    this.modal.style.display = 'none';
  }
}

const cartPage = new CartPage();
