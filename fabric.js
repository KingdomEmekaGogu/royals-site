/* ---------- fabric.js (complete) ---------- */
/* Handles: cursor, CTA ripple, reveals, tilt/drag viewer, comparison slider,
   shipping pin interactions, counters, product loading, cart, modal & forms. */

(() => {
  // ---------------------------
  // Utilities
  // ---------------------------
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  // ---------------------------
  // Cursor
  // ---------------------------
  const cursor = document.querySelector('.custom-cursor');
  const follower = document.querySelector('.cursor-follower');
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let follX = mouseX, follY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
  });

  // follower lags behind
  function animateFollower() {
    follX += (mouseX - follX) * 0.18;
    follY += (mouseY - follY) * 0.18;
    follower.style.left = `${follX}px`;
    follower.style.top = `${follY}px`;
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // small hover states for interactive elements
  ['button','a','.add-to-cart','.view-btn','.cta-button'].forEach(sel => {
    document.addEventListener('mouseover', e => {
      if (e.target.closest(sel)) {
        cursor.classList.add('hover');
        follower.classList.add('hover');
      }
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(sel) === null) {
        cursor.classList.remove('hover');
        follower.classList.remove('hover');
      }
    });
  });

  // ---------------------------
  // CTA ripple
  // ---------------------------
  document.querySelectorAll('.cta-button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const ripple = btn.querySelector('.ripple');
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 0.7;
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left}px`;
      ripple.style.top = `${e.clientY - rect.top}px`;
      ripple.style.transform = 'translate(-50%,-50%) scale(0)';
      ripple.style.opacity = '1';
      ripple.animate([
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 0.7 },
        { transform: `translate(-50%,-50%) scale(${Math.max(rect.width, rect.height)/16})`, opacity: 0 }
      ], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)'});
    });
  });

  // ---------------------------
  // Reveal on scroll (simple)
  // ---------------------------
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.18 });

  document.querySelectorAll('.reveal-text, .reveal-section').forEach(el => revealObserver.observe(el));

  // ---------------------------
  // Fabric tilt (mouse move + drag)
  // ---------------------------
  const fabricTilt = $('#fabricTilt');
  if (fabricTilt) {
    let isDragging = false;
    let start = {x:0,y:0}, currentRot = {x:0,y:0};
    const maxTilt = 12; // degrees

    function applyTilt(pageX, pageY) {
      const rect = fabricTilt.getBoundingClientRect();
      const px = (pageX - rect.left) / rect.width;
      const py = (pageY - rect.top) / rect.height;
      const rotY = (px - 0.5) * maxTilt * 2;
      const rotX = -(py - 0.5) * (maxTilt);
      fabricTilt.style.transform = `perspective(900px) rotateX(${rotX + currentRot.x}deg) rotateY(${rotY + currentRot.y}deg) scale(1.02)`;
      // lighting overlay location
      const lightX = px * 100;
      const lightY = py * 100;
      const overlay = fabricTilt.querySelector('.lighting-overlay');
      if (overlay) overlay.style.background = `radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,255,255,0.28), transparent 45%)`;
    }

    fabricTilt.addEventListener('mousemove', (ev) => {
      applyTilt(ev.clientX, ev.clientY);
    });

    // drag to 'tilt' (persist slight rotation while dragging)
    fabricTilt.addEventListener('pointerdown', (ev) => {
      fabricTilt.setPointerCapture(ev.pointerId);
      isDragging = true;
      start.x = ev.clientX; start.y = ev.clientY;
    });

    fabricTilt.addEventListener('pointermove', (ev) => {
      if (!isDragging) return;
      const dx = (ev.clientX - start.x) / 80;
      const dy = (ev.clientY - start.y) / 80;
      currentRot.x = Math.max(-6, Math.min(6, currentRot.x + dy));
      currentRot.y = Math.max(-6, Math.min(6, currentRot.y + dx));
      applyTilt(ev.clientX, ev.clientY);
    });

    window.addEventListener('pointerup', (ev) => {
      if (!isDragging) return;
      isDragging = false;
      // soften back to neutral over time
      let damping = setInterval(() => {
        currentRot.x *= 0.88; currentRot.y *= 0.88;
        fabricTilt.style.transform = `perspective(900px) rotateX(${currentRot.x}deg) rotateY(${currentRot.y}deg) scale(1.02)`;
        if (Math.abs(currentRot.x) < 0.02 && Math.abs(currentRot.y) < 0.02) {
          clearInterval(damping);
          fabricTilt.style.transform = 'none';
        }
      }, 20);
      fabricTilt.releasePointerCapture && fabricTilt.releasePointerCapture(ev.pointerId);
    });

    fabricTilt.addEventListener('mouseleave', () => {
      fabricTilt.style.transform = 'none';
    });
  }

  // ---------------------------
  // Comparison slider
  // ---------------------------
  const slider = $('#comparisonSlider');
  const compAfter = document.querySelector('.comparison-after');
  const sliderBtn = document.querySelector('.slider-button');

  function updateComparison(val) {
    const pct = Math.max(0, Math.min(100, val));
    compAfter.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    // move visible button
    const container = compAfter.parentElement.getBoundingClientRect();
    const left = container.left + (container.width * (pct / 100));
    sliderBtn.style.left = `calc(${pct}% )`;
  }

  if (slider && compAfter) {
    updateComparison(slider.value);
    slider.addEventListener('input', e => updateComparison(e.target.value));
    // touch/mouse quick drag
    let dragging = false;
    slider.addEventListener('pointerdown', () => dragging = true);
    window.addEventListener('pointerup', () => dragging = false);
  }

  // ---------------------------
  // Shipping pins tooltip & counters
  // ---------------------------
  const pins = $$('.shipping-pin');
  pins.forEach(pin => {
    pin.addEventListener('mouseenter', () => {
      const city = pin.dataset.city || '';
      showPinTooltip(pin, city);
    });
    pin.addEventListener('mouseleave', hidePinTooltip);
  });

  let tooltipEl = null;
  function showPinTooltip(pin, text) {
    hidePinTooltip();
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'pin-tooltip';
    tooltipEl.textContent = text;
    Object.assign(tooltipEl.style, {
      position: 'fixed',
      padding: '6px 9px',
      background: '#111',
      color: '#fff',
      borderRadius: '6px',
      fontSize: '13px',
      zIndex: 12000,
      pointerEvents: 'none',
      transform: 'translate(-50%,-140%)',
      whiteSpace: 'nowrap',
      boxShadow: '0 8px 30px rgba(0,0,0,0.4)'
    });
    document.body.appendChild(tooltipEl);
    const rect = pin.getBoundingClientRect();
    tooltipEl.style.left = `${rect.left + rect.width/2}px`;
    tooltipEl.style.top = `${rect.top}px`;
  }

  function hidePinTooltip() {
    if (tooltipEl) { tooltipEl.remove(); tooltipEl = null; }
  }

  // Counters animate when shipping visible
  const statNumbers = $$('.stat-number');
  const statsSection = document.querySelector('.shipping-section');
  if (statsSection) {
    const statObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          statNumbers.forEach(el => {
            const target = parseInt(el.dataset.target || '0', 10);
            animateCount(el, target, 1300);
          });
          statObserver.unobserve(statsSection);
        }
      });
    }, { threshold: 0.25 });
    statObserver.observe(statsSection);
  }

  function animateCount(el, to, duration = 1200) {
    const start = 0;
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? (2*t*t) : (-1 + (4 - 2*t)*t); // mild ease
      el.textContent = Math.floor(start + (to - start) * eased);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = to.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  // ---------------------------
  // Products (load sample products dynamically)
  // ---------------------------
  const products = [
    { id: 'silk-001', title: 'Pure Mulberry Silk', desc: '22 momme, ultra-smooth', price: 4500, img: 'featured1.png', type:'silk' },
    { id: 'lace-001', title: 'French Chantilly Lace', desc: 'Delicate floral motifs', price: 3800, img: 'featuredlace.jpg', type:'lace' },
    { id: 'cotton-001', title: 'Pima Cotton', desc: 'Soft, breathable', price: 1200, img: 'featured2.jpg', type:'cotton' },
    { id: 'velvet-001', title: 'Velvet Luxe', desc: 'Opulent, plush touch', price: 6000, img: 'featuredvelvet.jpg', type:'velvet' },
    { id: 'ankara-001', title: 'Ankara Prints', desc: 'Bold, vibrant patterns', price: 2500, img: 'featuredankara.jpg', type:'ankara' },
    { id: 'asooke-001', title: 'Aso-Oke Weave', desc: 'Traditional regal weave', price: 5200, img: 'featuredasooke.jpg', type:'aso-oke' },
    { id: 'chiffon-001', title: 'Chiffon Float', desc: 'Light and elegant', price: 950, img: 'featuredchiffon.jpg', type:'chiffon' },
    { id: 'brocade-001', title: 'Brocade Ornate', desc: 'Rich metallic threads', price: 7200, img: 'featuredbrocade.jpg', type:'brocade' }
  ];

  const productsTrack = document.getElementById('productsTrack');
  function renderProducts(items = products) {
    productsTrack.innerHTML = '';
    items.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-image">
          <img src="${p.img}" alt="${p.title}">
        </div>
        <div class="product-body">
          <div class="product-title">${p.title}</div>
          <div class="product-desc">${p.desc}</div>
          <div class="product-meta">
            <div class="price">₦${Number(p.price).toLocaleString()}</div>
            <button class="add-to-cart" data-id="${p.id}">Add</button>
          </div>
        </div>
      `;
      productsTrack.appendChild(card);
    });

    // bind add to cart
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        const item = products.find(x => x.id === id);
        if (item) addToCart(item);
      });
    });
  }
  renderProducts();

  // ---------------------------
  // Category filtering / openCategory
  // ---------------------------
  window.openCategory = function (cat) {
    const filtered = products.filter(p => p.type === cat);
    renderProducts(filtered.length ? filtered : products);
    // scroll to products
    setTimeout(() => {
      document.getElementById('fabricProducts').scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  // ---------------------------
  // Simple Cart (client-side)
  // ---------------------------
  const CART_KEY = 'royals_fabric_cart_v1';
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const cartSidebar = $('#fabricCartSidebar');
  const cartItemsEl = $('#fabricCartItems');
  const cartTotalEl = $('#fabricCartTotal');

  function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
  function currency(n) { return '₦' + Number(n).toLocaleString(); }

  function addToCart(product) {
    const existing = cart.find(it => it.id === product.id);
    if (existing) existing.qty += 1;
    else cart.push({ ...product, qty: 1 });
    saveCart();
    updateCartUI();
    // show small visual cue
    const countEl = document.querySelector('.cart-count');
    countEl.textContent = cart.reduce((s,i)=>s+i.qty,0);
    // quick micro-feedback
    flashToast(`${product.title} added to your order`);
  }

  function updateCartUI() {
    cartItemsEl.innerHTML = '';
    if (!cart.length) {
      cartItemsEl.innerHTML = `<div class="center" style="padding:30px;color:#888">Your cart is empty</div>`;
      cartTotalEl.textContent = currency(0);
      return;
    }
    cart.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <img src="${item.img}" alt="${item.title}">
        <div class="meta">
          <div style="font-weight:700">${item.title}</div>
          <div style="font-size:13px;color:#666">Qty: <strong class="qty">${item.qty}</strong></div>
        </div>
        <div style="text-align:right">
          <div style="font-weight:700">${currency(item.price * item.qty)}</div>
          <div style="margin-top:6px;">
            <button class="qty-minus" data-id="${item.id}" style="margin-right:6px">−</button>
            <button class="qty-plus" data-id="${item.id}">+</button>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });

    // bind +/-
    cartItemsEl.querySelectorAll('.qty-plus').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      const it = cart.find(x => x.id === id);
      it.qty += 1; saveCart(); updateCartUI();
    }));
    cartItemsEl.querySelectorAll('.qty-minus').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      const it = cart.find(x => x.id === id);
      it.qty -= 1;
      if (it.qty <= 0) cart = cart.filter(x => x.id !== id);
      saveCart(); updateCartUI();
    }));

    const total = cart.reduce((s,i)=>s + (i.price * i.qty), 0);
    cartTotalEl.textContent = currency(total);
  }
  updateCartUI();

  window.toggleFabricCart = function () {
    cartSidebar.classList.toggle('open');
  };

  window.checkoutFabrics = function () {
    if (!cart.length) return flashToast('Your cart is empty.');
    // In production: send cart to server. For now show confirmation
    flashToast('Order placed — we will contact you shortly!');
    cart = []; saveCart(); updateCartUI();
    cartSidebar.classList.remove('open');
  };

  // ---------------------------
  // Floating order modal
  // ---------------------------
  const orderModal = $('#orderModal');
  const floatingBtn = $('#floatingOrderBtn');
  const orderForm = $('#orderForm');

  window.toggleOrderModal = function () {
    orderModal.classList.toggle('open');
  };
  orderForm && orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // collect
    const data = {
      name: $('#customerName').value.trim(),
      email: $('#customerEmail').value.trim(),
      phone: $('#customerPhone').value.trim(),
      fabric: $('#fabricType').value,
      yardage: $('#yardage').value,
      notes: $('#specialRequests').value.trim()
    };
    // validate minimal
    if (!data.name || !data.email || !data.fabric) return flashToast('Please complete required fields.');
    // Show success, clear form
    flashToast('Order request submitted. We will reach out via email.');
    orderForm.reset();
    orderModal.classList.remove('open');
  });

  // ---------------------------
  // Small toast
  // ---------------------------
  let toastTimer = null;
  function flashToast(msg, ms = 2400) {
    clearTimeout(toastTimer);
    let toast = document.querySelector('.rbm-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'rbm-toast';
      Object.assign(toast.style, {
        position: 'fixed', right: '20px', bottom: '90px', padding: '12px 16px',
        background: '#111', color: '#fff', borderRadius: '8px', zIndex: 13000, boxShadow: '0 12px 30px rgba(0,0,0,0.4)'
      });
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = 1;
    toastTimer = setTimeout(()=> { toast.style.opacity = 0; }, ms);
  }

  // ---------------------------
  // Cart count init
  // ---------------------------
  document.querySelector('.cart-count').textContent = cart.reduce((s,i)=>s+i.qty,0);

  // ---------------------------
  // Simple smooth scroll for CTA
  // ---------------------------
  window.scrollToFabrics = function () {
    const el = document.getElementById('fabricCategories');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // ---------------------------
  // Simple filter by clicking map continents (optional)
  // ---------------------------
  document.querySelectorAll('.continent').forEach(c => {
    c.addEventListener('click', () => {
      // cheeky micro-interaction: highlight and animate routes
      c.style.fill = '#4b4b4b';
      c.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 450 });
    });
  });

  // ---------------------------
  // Small UX: reveal hero words more elegantly on load
  // ---------------------------
  window.addEventListener('load', () => {
    // reveal any reveal-text already on screen
    document.querySelectorAll('.reveal-text').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.85) el.classList.add('visible');
    });
  });

  // ---------------------------
  // Fabric micro ripple when hovering category images
  // ---------------------------
  document.querySelectorAll('.category-image').forEach(el => {
    el.addEventListener('mousemove', (ev) => {
      const rect = el.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      el.style.setProperty('--mx', `${x}px`);
      el.style.setProperty('--my', `${y}px`);
      // tiny transform
      const dx = (x - rect.width/2) / rect.width * 6;
      const dy = (y - rect.height/2) / rect.height * 6;
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    el.addEventListener('mouseleave', () => el.style.transform = '');
  });

  // ---------------------------
  // Load more: ensure products track left alignment on resize
  // ---------------------------
  window.addEventListener('resize', () => {
    // keep slider position correct for comparison
    if (slider) updateComparison(slider.value);
  });

  // ---------------------------
  // Init done
  // ---------------------------
  console.log('fabric.js initialized — interactive fabric experience ready ✅');})();
