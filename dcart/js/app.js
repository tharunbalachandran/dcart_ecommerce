// ==================== DCART - ECOMMERCE APP ====================

// Default seed data
const DEFAULT_PRODUCTS = [
  { id: 1, productName: 'iPhone 15 Pro', price: 89999, stocks: 15, category: 'electronics', desc: 'Latest iPhone with titanium design, A17 Pro chip, and ProRAW camera system.', img: 'assets/Iphone.jpg' },
  { id: 2, productName: 'Laptop Pro X', price: 75000, stocks: 8, category: 'electronics', desc: 'High-performance laptop with 16GB RAM, 512GB SSD, perfect for professionals.', img: 'assets/laptop.jpg' },
  { id: 3, productName: 'Running Shoes', price: 3499, stocks: 30, category: 'footwear', desc: 'Lightweight running shoes with superior cushioning for long runs.', img: 'assets/shoe.jpg' },
  { id: 4, productName: 'Fashion Dress', price: 1899, stocks: 25, category: 'fashion', desc: 'Elegant and trendy dress perfect for all occasions.', img: 'assets/fashion_girl.jpg' },
  { id: 5, productName: 'Bunch Shirts', price: 999, stocks: 50, category: 'fashion', desc: 'Pack of 3 premium cotton shirts in assorted colors.', img: 'assets/bunch_shirt.jpg' },
  { id: 6, productName: 'Cooking Vessels Set', price: 2299, stocks: 20, category: 'kitchen', desc: 'Premium non-stick cooking vessels set of 5 pieces.', img: 'assets/cooking vessels.jpg' }
];

// ==================== STORAGE HELPERS ====================
function getUsers() { return JSON.parse(localStorage.getItem('dcart_users')) || []; }
function saveUsers(u) { localStorage.setItem('dcart_users', JSON.stringify(u)); }
function getProducts() { 
  let p = JSON.parse(localStorage.getItem('dcart_products'));
  if (!p || p.length === 0) { p = DEFAULT_PRODUCTS; saveProducts(p); }
  return p;
}
function saveProducts(p) { localStorage.setItem('dcart_products', JSON.stringify(p)); }
function getOrders() { return JSON.parse(localStorage.getItem('dcart_orders')) || []; }
function saveOrders(o) { localStorage.setItem('dcart_orders', JSON.stringify(o)); }
function getLoggedIn() { return localStorage.getItem('dcart_loggedIn'); }
function setLoggedIn(email) { localStorage.setItem('dcart_loggedIn', email); }
function clearLoggedIn() { localStorage.removeItem('dcart_loggedIn'); }

function getCurrentUser() {
  const email = getLoggedIn();
  if (!email) return null;
  return getUsers().find(u => u.email === email) || null;
}

// ==================== AUTH ====================
function signup() {
  const email = document.getElementById('signinput').value.trim();
  const name = document.getElementById('signUPname').value.trim();
  const phone = document.getElementById('signUpPhone').value.trim();
  const password = document.getElementById('signPassword').value.trim();
  const resultEl = document.getElementById('signResult');

  if (!email || !password || !name || !phone) {
    showError(resultEl, '⚠ Please fill all fields');
    return;
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) { showError(resultEl, '⚠ Enter a valid email'); return; }
  if (password.length < 4) { showError(resultEl, '⚠ Password must be at least 4 characters'); return; }

  let users = getUsers();
  if (users.some(u => u.email === email)) {
    showError(resultEl, '⚠ User already exists! Please login.');
    return;
  }

  const isFirstUser = users.length === 0;
  const newUser = { id: Date.now(), email, name, phone, password, role: isFirstUser ? 1 : 2, cart: [], orders: [] };
  users.push(newUser);
  saveUsers(users);
  setLoggedIn(email);

  showSuccess(resultEl, '✓ Account created! Redirecting...');
  setTimeout(() => {
    window.location.href = isFirstUser ? 'view/admin/admin.html' : 'view/user/userhome.html';
  }, 800);
}

function login() {
  const email = document.getElementById('logEmail').value.trim();
  const password = document.getElementById('logPassword').value.trim();
  const resultEl = document.getElementById('loginResult');

  if (!email || !password) { showError(resultEl, '⚠ Please fill all fields'); return; }

  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) { showError(resultEl, '⚠ Invalid email or password'); return; }

  setLoggedIn(email);
  showSuccess(resultEl, '✓ Login successful! Redirecting...');
  setTimeout(() => {
    window.location.href = user.role === 1 ? 'view/admin/admin.html' : 'view/user/userhome.html';
  }, 600);
}

function logout() {
  clearLoggedIn();
  window.location.href = '../../index.html';
}
function logoutFromView() {
  clearLoggedIn();
  window.location.href = '../login.html';
}

// ==================== ADMIN - STATS ====================
function loadAdminStats() {
  const users = getUsers();
  const products = getProducts();
  const orders = getOrders();
  const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  setElText('statUsers', users.filter(u => u.role !== 1).length);
  setElText('statProducts', products.length);
  setElText('statOrders', orders.length);
  setElText('statRevenue', '₹' + revenue.toLocaleString('en-IN'));

  // Recent orders
  const recentEl = document.getElementById('recentOrders');
  if (recentEl) {
    const recent = orders.slice(-5).reverse();
    if (recent.length === 0) { recentEl.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No orders yet</td></tr>'; return; }
    recentEl.innerHTML = recent.map(o => `
      <tr>
        <td><span class="badge-id">#${String(o.id).slice(-6)}</span></td>
        <td>${o.userName}</td>
        <td>${o.items.length} item(s)</td>
        <td><strong>₹${o.total.toLocaleString('en-IN')}</strong></td>
        <td><span class="status-badge status-${o.status}">${o.status}</span></td>
      </tr>`).join('');
  }
}

// ==================== ADMIN - PRODUCTS ====================
function loadAdminProducts() {
  const products = getProducts();
  const tbody = document.getElementById('adminProductTable');
  if (!tbody) return;

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">No products found</td></tr>';
    return;
  }

  tbody.innerHTML = products.map(p => `
    <tr>
      <td><img src="../../${p.img}" alt="${p.productName}" class="product-thumb" onerror="this.src='../../assets/shopping_box.jpg'"></td>
      <td><strong>${p.productName}</strong><br><small class="text-muted">${p.category}</small></td>
      <td><strong>₹${Number(p.price).toLocaleString('en-IN')}</strong></td>
      <td><span class="badge ${p.stocks > 10 ? 'bg-success' : p.stocks > 0 ? 'bg-warning' : 'bg-danger'}">${p.stocks}</span></td>
      <td class="desc-cell">${p.desc}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditModal(${p.id})"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`).join('');
}

function addProduct() {
  const name = document.getElementById('productName').value.trim();
  const price = document.getElementById('price').value;
  const stocks = document.getElementById('stocks').value;
  const category = document.getElementById('category').value.trim().toLowerCase();
  const desc = document.getElementById('desc').value.trim();
  const imgFile = document.getElementById('img').files[0];
  const resultEl = document.getElementById('productResult');

  if (!name || !price || !stocks || !category || !desc) {
    showError(resultEl, '⚠ Please fill all fields');
    return;
  }

  const products = getProducts();
  if (products.some(p => p.productName.toLowerCase() === name.toLowerCase())) {
    showError(resultEl, '⚠ Product already exists');
    return;
  }

  const processProduct = (imgSrc) => {
    const newProduct = { id: Date.now(), productName: name, price: Number(price), stocks: Number(stocks), category, desc, img: imgSrc };
    products.push(newProduct);
    saveProducts(products);
    showSuccess(resultEl, '✓ Product added successfully!');
    document.getElementById('addProductForm').reset();
    document.getElementById('imgPreview').style.display = 'none';
    setTimeout(() => window.location.href = 'showproduct.html', 1000);
  };

  if (imgFile) {
    const reader = new FileReader();
    reader.onload = e => processProduct(e.target.result);
    reader.readAsDataURL(imgFile);
  } else {
    processProduct('assets/shopping_box.jpg');
  }
}

function openEditModal(id) {
  const products = getProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;

  document.getElementById('editId').value = p.id;
  document.getElementById('editName').value = p.productName;
  document.getElementById('editPrice').value = p.price;
  document.getElementById('editStocks').value = p.stocks;
  document.getElementById('editCategory').value = p.category;
  document.getElementById('editDesc').value = p.desc;

  const modal = new bootstrap.Modal(document.getElementById('editModal'));
  modal.show();
}

function saveEdit() {
  const id = Number(document.getElementById('editId').value);
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return;

  const newImg = document.getElementById('editImg').files[0];
  const updateProduct = (imgSrc) => {
    products[idx] = {
      ...products[idx],
      productName: document.getElementById('editName').value.trim(),
      price: Number(document.getElementById('editPrice').value),
      stocks: Number(document.getElementById('editStocks').value),
      category: document.getElementById('editCategory').value.trim().toLowerCase(),
      desc: document.getElementById('editDesc').value.trim(),
      img: imgSrc || products[idx].img
    };
    saveProducts(products);
    bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
    loadAdminProducts();
    showToast('Product updated successfully!', 'success');
  };

  if (newImg) {
    const reader = new FileReader();
    reader.onload = e => updateProduct(e.target.result);
    reader.readAsDataURL(newImg);
  } else {
    updateProduct(null);
  }
}

function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  const products = getProducts().filter(p => p.id !== id);
  saveProducts(products);
  loadAdminProducts();
  showToast('Product deleted!', 'danger');
}

// ==================== ADMIN - USERS ====================
function loadAdminUsers() {
  const users = getUsers().filter(u => u.role !== 1);
  const tbody = document.getElementById('userTable');
  if (!tbody) return;

  if (users.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No customers yet</td></tr>';
    return;
  }

  tbody.innerHTML = users.map(u => `
    <tr>
      <td><div class="user-avatar">${u.name.charAt(0).toUpperCase()}</div></td>
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td>${u.phone || '-'}</td>
      <td><span class="badge bg-success">Active</span></td>
    </tr>`).join('');
}

// ==================== ADMIN - ORDERS ====================
function loadAdminOrders() {
  const orders = getOrders();
  const tbody = document.getElementById('orderTable');
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No orders yet</td></tr>';
    return;
  }

  tbody.innerHTML = orders.slice().reverse().map(o => `
    <tr>
      <td><span class="badge-id">#${String(o.id).slice(-6)}</span></td>
      <td>${o.userName}<br><small class="text-muted">${o.userEmail}</small></td>
      <td>${o.items.map(i => `${i.productName} (x${i.qty})`).join(', ')}</td>
      <td><strong>₹${o.total.toLocaleString('en-IN')}</strong></td>
      <td>${new Date(o.date).toLocaleDateString('en-IN')}</td>
      <td>
        <select class="form-select form-select-sm status-select" onchange="updateOrderStatus(${o.id}, this.value)">
          <option value="pending" ${o.status==='pending'?'selected':''}>Pending</option>
          <option value="processing" ${o.status==='processing'?'selected':''}>Processing</option>
          <option value="shipped" ${o.status==='shipped'?'selected':''}>Shipped</option>
          <option value="delivered" ${o.status==='delivered'?'selected':''}>Delivered</option>
          <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Cancelled</option>
        </select>
      </td>
    </tr>`).join('');
}

function updateOrderStatus(orderId, status) {
  const orders = getOrders();
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx !== -1) { orders[idx].status = status; saveOrders(orders); showToast('Order status updated!', 'success'); }
}

// ==================== USER - HOME ====================
function loadUserHome() {
  const products = getProducts();
  const box = document.getElementById('homeProductBox');
  if (!box) return;

  const featured = products.slice(0, 6);
  box.innerHTML = featured.map(p => `
    <div class="col-lg-4 col-md-6 mb-4">
      <div class="product-card">
        <div class="product-img-wrap">
          <img src="../../${p.img}" alt="${p.productName}" onerror="this.src='../../assets/shopping_box.jpg'">
          <div class="product-overlay">
            <button class="btn-cart" onclick="addToCart(${p.id})"><i class="fas fa-cart-plus"></i> Add to Cart</button>
          </div>
        </div>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h5 class="product-name">${p.productName}</h5>
          <div class="product-footer">
            <span class="product-price">₹${Number(p.price).toLocaleString('en-IN')}</span>
            <span class="stock-badge ${p.stocks > 0 ? 'in-stock' : 'out-stock'}">${p.stocks > 0 ? 'In Stock' : 'Out of Stock'}</span>
          </div>
        </div>
      </div>
    </div>`).join('');
  updateCartCount();
}

// ==================== USER - PRODUCTS PAGE ====================
function loadUserProducts(filter = '') {
  const products = getProducts();
  const box = document.getElementById('allProductBox');
  if (!box) return;

  const filtered = filter ? products.filter(p => p.category === filter || p.productName.toLowerCase().includes(filter.toLowerCase())) : products;

  if (filtered.length === 0) {
    box.innerHTML = '<div class="col-12 text-center py-5"><i class="fas fa-box-open fa-3x text-muted mb-3"></i><p class="text-muted">No products found</p></div>';
    return;
  }

  box.innerHTML = filtered.map(p => `
    <div class="col-lg-3 col-md-6 mb-4">
      <div class="product-card">
        <div class="product-img-wrap">
          <img src="../../${p.img}" alt="${p.productName}" onerror="this.src='../../assets/shopping_box.jpg'">
          <div class="product-overlay">
            <button class="btn-cart" onclick="addToCart(${p.id})" ${p.stocks===0?'disabled':''}>
              <i class="fas fa-cart-plus"></i> ${p.stocks===0?'Out of Stock':'Add to Cart'}
            </button>
          </div>
        </div>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <h5 class="product-name">${p.productName}</h5>
          <p class="product-desc">${p.desc}</p>
          <div class="product-footer">
            <span class="product-price">₹${Number(p.price).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>`).join('');
  updateCartCount();
}

function filterProducts(cat) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  loadUserProducts(cat);
}

function searchProducts() {
  const query = document.getElementById('searchInput').value;
  loadUserProducts(query);
}

// ==================== CART ====================
function getCart() {
  const user = getCurrentUser();
  if (!user) return [];
  return user.cart || [];
}

function addToCart(productId) {
  const userEmail = getLoggedIn();
  if (!userEmail) { showToast('Please login first!', 'warning'); return; }

  let users = getUsers();
  const userIdx = users.findIndex(u => u.email === userEmail);
  if (userIdx === -1) return;

  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;
  if (product.stocks <= 0) { showToast('Product out of stock!', 'danger'); return; }

  if (!users[userIdx].cart) users[userIdx].cart = [];
  const cartItem = users[userIdx].cart.find(c => c.id === productId);
  if (cartItem) {
    cartItem.qty = (cartItem.qty || 1) + 1;
  } else {
    users[userIdx].cart.push({ ...product, qty: 1 });
  }

  saveUsers(users);
  updateCartCount();
  showToast(`${product.productName} added to cart!`, 'success');
}

function loadCart() {
  const userEmail = getLoggedIn();
  if (!userEmail) return;
  const users = getUsers();
  const user = users.find(u => u.email === userEmail);
  const cart = user?.cart || [];
  const cartBox = document.getElementById('cartBox');
  const cartSummary = document.getElementById('cartSummary');
  if (!cartBox) return;

  if (cart.length === 0) {
    cartBox.innerHTML = `
      <div class="empty-cart text-center py-5">
        <i class="fas fa-shopping-cart fa-4x text-muted mb-3"></i>
        <h4 class="text-muted">Your cart is empty</h4>
        <a href="userproduct.html" class="btn btn-primary mt-3">Continue Shopping</a>
      </div>`;
    if (cartSummary) cartSummary.style.display = 'none';
    return;
  }

  cartBox.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="../../${item.img}" alt="${item.productName}" onerror="this.src='../../assets/shopping_box.jpg'">
      <div class="cart-item-info">
        <h5>${item.productName}</h5>
        <p class="text-muted small">${item.category}</p>
        <span class="cart-price">₹${Number(item.price).toLocaleString('en-IN')}</span>
      </div>
      <div class="cart-item-controls">
        <button onclick="updateQty(${idx}, -1)"><i class="fas fa-minus"></i></button>
        <span>${item.qty || 1}</span>
        <button onclick="updateQty(${idx}, 1)"><i class="fas fa-plus"></i></button>
      </div>
      <div class="cart-item-total">₹${(Number(item.price) * (item.qty || 1)).toLocaleString('en-IN')}</div>
      <button class="btn-remove" onclick="removeFromCart(${idx})"><i class="fas fa-times"></i></button>
    </div>`).join('');

  const total = cart.reduce((sum, item) => sum + Number(item.price) * (item.qty || 1), 0);
  const shipping = total > 500 ? 0 : 49;

  if (cartSummary) {
    cartSummary.style.display = 'block';
    setElText('cartSubtotal', '₹' + total.toLocaleString('en-IN'));
    setElText('cartShipping', shipping === 0 ? 'FREE' : '₹' + shipping);
    setElText('cartTotal', '₹' + (total + shipping).toLocaleString('en-IN'));
  }
  updateCartCount();
}

function updateQty(idx, delta) {
  const userEmail = getLoggedIn();
  let users = getUsers();
  const userIdx = users.findIndex(u => u.email === userEmail);
  if (userIdx === -1) return;
  users[userIdx].cart[idx].qty = Math.max(1, (users[userIdx].cart[idx].qty || 1) + delta);
  saveUsers(users);
  loadCart();
}

function removeFromCart(idx) {
  const userEmail = getLoggedIn();
  let users = getUsers();
  const userIdx = users.findIndex(u => u.email === userEmail);
  if (userIdx === -1) return;
  users[userIdx].cart.splice(idx, 1);
  saveUsers(users);
  loadCart();
  showToast('Item removed from cart', 'danger');
}

function updateCartCount() {
  const els = document.querySelectorAll('.cart-count');
  const userEmail = getLoggedIn();
  if (!userEmail) return;
  const users = getUsers();
  const user = users.find(u => u.email === userEmail);
  const count = (user?.cart || []).reduce((sum, i) => sum + (i.qty || 1), 0);
  els.forEach(el => { el.textContent = count; el.style.display = count > 0 ? 'inline' : 'none'; });
}

// ==================== CHECKOUT ====================
function placeOrder() {
  const userEmail = getLoggedIn();
  let users = getUsers();
  const userIdx = users.findIndex(u => u.email === userEmail);
  if (userIdx === -1) return;
  const user = users[userIdx];
  const cart = user.cart || [];
  if (cart.length === 0) { showToast('Your cart is empty!', 'warning'); return; }

  const total = cart.reduce((sum, i) => sum + Number(i.price) * (i.qty || 1), 0);
  const shipping = total > 500 ? 0 : 49;

  const order = {
    id: Date.now(),
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    items: cart.map(i => ({ productName: i.productName, qty: i.qty || 1, price: i.price })),
    total: total + shipping,
    date: new Date().toISOString(),
    status: 'pending'
  };

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);

  if (!users[userIdx].orders) users[userIdx].orders = [];
  users[userIdx].orders.push(order.id);
  users[userIdx].cart = [];
  saveUsers(users);

  showToast('Order placed successfully! 🎉', 'success');
  setTimeout(() => window.location.href = 'myorders.html', 1200);
}

// ==================== USER ORDERS ====================
function loadUserOrders() {
  const userEmail = getLoggedIn();
  const users = getUsers();
  const user = users.find(u => u.email === userEmail);
  const orders = getOrders().filter(o => o.userEmail === userEmail);
  const box = document.getElementById('ordersBox');
  if (!box) return;

  if (orders.length === 0) {
    box.innerHTML = `
      <div class="text-center py-5">
        <i class="fas fa-box-open fa-4x text-muted mb-3"></i>
        <h4 class="text-muted">No orders yet</h4>
        <a href="userproduct.html" class="btn btn-primary mt-3">Start Shopping</a>
      </div>`;
    return;
  }

  box.innerHTML = orders.slice().reverse().map(o => `
    <div class="order-card">
      <div class="order-header">
        <span class="order-id">#${String(o.id).slice(-6)}</span>
        <span class="order-date">${new Date(o.date).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'})}</span>
        <span class="status-badge status-${o.status}">${o.status}</span>
      </div>
      <div class="order-items">
        ${o.items.map(i => `<span class="order-item-tag">${i.productName} x${i.qty}</span>`).join('')}
      </div>
      <div class="order-total">Total: <strong>₹${o.total.toLocaleString('en-IN')}</strong></div>
    </div>`).join('');
}

// ==================== IMAGE PREVIEW ====================
function previewImage(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !input.files[0]) return;
  const reader = new FileReader();
  reader.onload = e => { preview.src = e.target.result; preview.style.display = 'block'; };
  reader.readAsDataURL(input.files[0]);
}

// ==================== UTILS ====================
function setElText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function showError(el, msg) { if (!el) return; el.className = 'feedback error'; el.textContent = msg; }
function showSuccess(el, msg) { if (!el) return; el.className = 'feedback success'; el.textContent = msg; }

function showToast(msg, type = 'success') {
  const colors = { success: '#22c55e', danger: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };
  const toast = document.createElement('div');
  toast.className = 'dcart-toast';
  toast.style.cssText = `position:fixed;bottom:24px;right:24px;background:${colors[type]||colors.success};color:#fff;padding:12px 22px;border-radius:10px;font-weight:600;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,0.2);transform:translateY(100px);transition:transform 0.3s ease;font-size:14px;`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.style.transform = 'translateY(0)', 50);
  setTimeout(() => { toast.style.transform = 'translateY(100px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ==================== AUTH GUARD ====================
function requireAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== 1) { window.location.href = '../login.html'; }
}
function requireUser() {
  const user = getCurrentUser();
  if (!user) { window.location.href = '../login.html'; }
}

// ==================== DISPLAY USER NAME ====================
function displayUserName() {
  const user = getCurrentUser();
  const el = document.getElementById('userName');
  if (el && user) el.textContent = user.name;
}
