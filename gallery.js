// Shopping Cart System
let cart = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  updateCartUI();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  
  galleryItems.forEach(item => {
    const addToCartBtn = item.querySelector('.add-to-cart-btn');
    const sizeBtns = item.querySelectorAll('.size-btn');
    let selectedSize = null;
    
    // Size selection
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sizeBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSize = btn.dataset.size;
      });
    });
    
    // Add to cart
    addToCartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      
      if (!selectedSize) {
        alert('Please select a size first!');
        return;
      }
      
      const itemData = {
        id: item.dataset.id,
        name: item.dataset.name,
        price: parseInt(item.dataset.price),
        size: selectedSize,
        image: item.querySelector('.item-image img').src,
        quantity: 1
      };
      
      addToCart(itemData);
      
      // Reset selection
      sizeBtns.forEach(b => b.classList.remove('selected'));
      selectedSize = null;
      
      // Show feedback
      addToCartBtn.textContent = 'Added!';
      setTimeout(() => {
        addToCartBtn.textContent = 'Add to Cart';
      }, 1000);
    });
  });
}

// Add item to cart
function addToCart(item) {
  const existingItem = cart.find(
    cartItem => cartItem.id === item.id && cartItem.size === item.size
  );
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push(item);
  }
  
  saveCart();
  updateCartUI();
  animateCartIcon();
}

// Remove item from cart
function removeFromCart(id, size) {
  cart = cart.filter(item => !(item.id === id && item.size === size));
  saveCart();
  updateCartUI();
}

// Update item quantity
function updateQuantity(id, size, change) {
  const item = cart.find(cartItem => cartItem.id === id && cartItem.size === size);
  
  if (item) {
    item.quantity += change;
    
    if (item.quantity <= 0) {
      removeFromCart(id, size);
    } else {
      saveCart();
      updateCartUI();
    }
  }
}

// Update cart UI
function updateCartUI() {
  const cartItemsContainer = document.getElementById('cartItems');
  const cartCount = document.querySelector('.cart-count');
  const cartTotal = document.getElementById('cartTotal');
  
  // Update cart count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;
  
  // Update cart total
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  cartTotal.textContent = `₦${total.toLocaleString()}`;
  
  // Render cart items
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="empty-cart">
        <p>Your cart is empty</p>
        <p style="font-size: 0.9rem;">Add some items to get started!</p>
      </div>
    `;
    return;
  }
  
  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-image">
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-size">Size: ${item.size}</div>
        <div class="cart-item-price">₦${item.price.toLocaleString()}</div>
        <div class="cart-item-quantity">
          <button class="qty-btn" onclick="updateQuantity('${item.id}', '${item.size}', -1)">-</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity('${item.id}', '${item.size}', 1)">+</button>
        </div>
      </div>
      <button class="remove-item" onclick="removeFromCart('${item.id}', '${item.size}')">✕</button>
    </div>
  `).join('');
}

// Toggle cart sidebar
function toggleCart() {
  const cartSidebar = document.getElementById('cartSidebar');
  cartSidebar.classList.toggle('open');
}

// Animate cart icon when item added
function animateCartIcon() {
  const cartIcon = document.querySelector('.cart-icon');
  cartIcon.style.transform = 'scale(1.3)';
  setTimeout(() => {
    cartIcon.style.transform = 'scale(1)';
  }, 300);
}

// Save cart to memory (using a simple object store)
function saveCart() {
  // In a real application, you would save to localStorage or a backend
  // For this implementation, we're keeping it in memory
  // If you want persistence, uncomment the line below:
  // localStorage.setItem('mercyken_cart', JSON.stringify(cart));
}

// Load cart from memory
function loadCart() {
  // In a real application, you would load from localStorage or a backend
  // If you want persistence, uncomment the lines below:
  // const savedCart = localStorage.getItem('mercyken_cart');
  // if (savedCart) {
  //   cart = JSON.parse(savedCart);
  // }
}

// Checkout function
function checkout() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  // Create order summary
  let orderSummary = `Order Summary:\n\n`;
  cart.forEach(item => {
    orderSummary += `${item.name} (Size: ${item.size}) x ${item.quantity} - ₦${(item.price * item.quantity).toLocaleString()}\n`;
  });
  orderSummary += `\nTotal: ₦${total.toLocaleString()}`;
  
  // In a real application, you would:
  // 1. Send order to backend
  // 2. Process payment
  // 3. Redirect to checkout page
  
  // For demo purposes, we'll show an alert
  if (confirm(`${orderSummary}\n\nProceed to checkout?`)) {
    alert('Thank you for your order! You will be redirected to payment.');
    
    // Clear cart after successful checkout
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart();
    
    // In production, redirect to payment gateway or checkout page
    // window.location.href = 'checkout.html';
  }
}

// Close cart when clicking outside
document.addEventListener('click', (e) => {
  const cartSidebar = document.getElementById('cartSidebar');
  const cartIcon = document.querySelector('.cart-icon');
  
  if (cartSidebar.classList.contains('open') && 
      !cartSidebar.contains(e.target) && 
      !cartIcon.contains(e.target)) {
    toggleCart();
  }
});

// Prevent cart from closing when clicking inside it
document.getElementById('cartSidebar')?.addEventListener('click', (e) => {
  e.stopPropagation();
});