// State Management
let products = JSON.parse(localStorage.getItem('esoko_products')) || [
    { id: 1, name: "Premium Rwandan Coffee", price: 12000, image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80" },
    { id: 2, name: "Handcrafted Basket", price: 8500, image: "https://images.unsplash.com/photo-1590736910118-209489430e52?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80" },
    { id: 3, name: "Organic Honey", price: 5000, image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80" }
];

let currentUser = JSON.parse(localStorage.getItem('esoko_user')) || null;
let currentRole = 'buyer';
let purchaseRequests = JSON.parse(localStorage.getItem('esoko_requests')) || [];
let pendingUsers = JSON.parse(localStorage.getItem('esoko_pending_users')) || [];
let admins = JSON.parse(localStorage.getItem('esoko_admins')) || ['Super Admin'];
let isAdminAuthenticated = localStorage.getItem('esoko_admin_auth') === 'true';
let paymentRecords = JSON.parse(localStorage.getItem('esoko_payments')) || [];

const ADMIN_CREDENTIALS = {
    email: "mushinzimanareuben@gmail.com",
    password: "norbert4423"
};

// DOM Elements
const productList = document.getElementById('product-list');
const purchaseList = document.getElementById('purchase-requests');
const regModal = document.getElementById('reg-modal');
const userDisplay = document.getElementById('user-display');
const buyerSection = document.getElementById('buyer-section');
const adminSection = document.getElementById('admin-section');

// Initialize
function init() {
    if (currentUser) {
        regModal.style.display = 'none';
        userDisplay.innerText = `Hello, ${currentUser.firstName}`;
    }
    renderProducts();
    renderRequests();
    renderPendingUsers();
    renderAdmins();
    if (typeof renderPayments === 'function') renderPayments();
}

// Render Products
function renderProducts() {
    productList.innerHTML = products.map(p => `
        <div class="product-card fade-in">
            <div class="product-image">
                <img src="${p.image || 'https://via.placeholder.com/300'}" alt="${p.name}">
            </div>
            <h3>${p.name}</h3>
            <p style="color: var(--accent-gray); font-weight: 700; margin-bottom: 1rem;">${p.price.toLocaleString()} RWF</p>
            <div style="display: flex; gap: 0.5rem;">
                <button onclick="contactAdmin(${p.id}, 'whatsapp')" class="btn btn-primary" style="flex: 1; font-size: 0.8rem;">
                    <i class="fab fa-whatsapp"></i> WhatsApp
                </button>
                <button onclick="contactAdmin(${p.id}, 'email')" class="btn btn-secondary" style="flex: 1; font-size: 0.8rem;">
                    <i class="fas fa-envelope"></i> Email
                </button>
            </div>
        </div>
    `).join('');
}

// Role Management
window.setRole = (role) => {
    if (role === 'admin' && !isAdminAuthenticated) {
        document.getElementById('admin-login-modal').style.display = 'flex';
        return;
    }

    currentRole = role;
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${role}`).classList.add('active');

    if (role === 'admin') {
        buyerSection.style.display = 'none';
        adminSection.style.display = 'block';
        document.getElementById('admin-logout-btn').style.display = 'inline-flex';
    } else {
        buyerSection.style.display = 'block';
        adminSection.style.display = 'none';
        document.getElementById('admin-logout-btn').style.display = 'none';
    }
};

// Admin Login
window.handleAdminLogin = (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email').value;
    const pass = document.getElementById('admin-pass').value;

    if (email === ADMIN_CREDENTIALS.email && pass === ADMIN_CREDENTIALS.password) {
        isAdminAuthenticated = true;
        localStorage.setItem('esoko_admin_auth', 'true');
        document.getElementById('admin-login-modal').style.display = 'none';
        setRole('admin');
        e.target.reset();
    } else {
        alert("Invalid Admin Credentials!");
    }
};

window.adminLogout = () => {
    isAdminAuthenticated = false;
    localStorage.removeItem('esoko_admin_auth');
    setRole('buyer');
    alert("Admin Logged Out");
};

// Registration
document.getElementById('reg-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const firstName = document.getElementById('first-name').value;
    const lastName = document.getElementById('last-name').value;
    
    currentUser = { firstName, lastName };
    localStorage.setItem('esoko_user', JSON.stringify(currentUser));
    
    regModal.style.display = 'none';
    userDisplay.innerText = `Hello, ${firstName}`;
});

// Add Product
document.getElementById('add-product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('prod-name').value;
    const price = document.getElementById('prod-price').value;
    const image = document.getElementById('prod-image').value;

    const newProduct = {
        id: Date.now(),
        name,
        price: parseInt(price),
        image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"
    };

    products.push(newProduct);
    localStorage.setItem('esoko_products', JSON.stringify(products));
    
    renderProducts();
    document.getElementById('add-product-modal').style.display = 'none';
    e.target.reset();
});

// Contact Admin
window.contactAdmin = (productId, method) => {
    const product = products.find(p => p.id === productId);
    const message = `Hello Super Admin, I am ${currentUser.firstName} ${currentUser.lastName}. I am interested in purchasing "${product.name}" for ${product.price} RWF.`;
    
    // Save request for Admin side
    const request = {
        id: Date.now(),
        userName: `${currentUser.firstName} ${currentUser.lastName}`,
        productName: product.name,
        price: product.price,
        time: new Date().toLocaleString()
    };
    purchaseRequests.push(request);
    localStorage.setItem('esoko_requests', JSON.stringify(purchaseRequests));
    renderRequests();

    if (method === 'whatsapp') {
        const url = `https://wa.me/250785037571?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    } else {
        const url = `mailto:mushinzimanareuben@gmail.com?subject=Product Inquiry - ${product.name}&body=${encodeURIComponent(message)}`;
        window.location.href = url;
    }

    alert("Your message has been sent. Please wait for a response from the Super Admin.");
};

// Render Admin Requests
function renderRequests() {
    if (purchaseRequests.length === 0) {
        purchaseList.innerHTML = '<p style="color: var(--accent-gray);">No recent messages.</p>';
        return;
    }

    purchaseList.innerHTML = purchaseRequests.map(r => `
        <div style="padding: 1rem; border-bottom: 1px solid var(--bg-secondary); font-size: 0.9rem;">
            <p><strong>${r.userName}</strong> wants to buy <strong>${r.productName}</strong></p>
            <p style="color: var(--accent-gray); font-size: 0.8rem;">${r.time} - ${r.price.toLocaleString()} RWF</p>
            <button class="btn btn-secondary" style="padding: 0.3rem 0.8rem; font-size: 0.7rem; margin-top: 0.5rem;">Reply</button>
        </div>
    `).reverse().join('');
}

// User Approval Logic
window.approveUser = (userId) => {
    pendingUsers = pendingUsers.filter(u => u.id !== userId);
    localStorage.setItem('esoko_pending_users', JSON.stringify(pendingUsers));
    renderPendingUsers();
    alert("User access approved!");
};

function renderPendingUsers() {
    const userList = document.getElementById('user-approvals');
    if (pendingUsers.length === 0) {
        userList.innerHTML = '<p style="color: var(--accent-gray);">All users approved.</p>';
        return;
    }

    userList.innerHTML = pendingUsers.map(u => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--bg-secondary);">
            <span>${u.name}</span>
            <div style="display: flex; gap: 0.5rem;">
                <button onclick="approveUser(${u.id})" class="btn btn-primary" style="padding: 0.2rem 0.5rem; font-size: 0.7rem;">Approve</button>
            </div>
        </div>
    `).join('');
}

// Admin Management Logic
window.addAdmin = (e) => {
    e.preventDefault();
    const adminName = document.getElementById('new-admin-name').value;
    if (!admins.includes(adminName)) {
        admins.push(adminName);
        localStorage.setItem('esoko_admins', JSON.stringify(admins));
        renderAdmins();
        document.getElementById('new-admin-name').value = '';
        alert(`${adminName} added as Admin!`);
    }
};

window.removeAdmin = (adminName) => {
    if (adminName === 'Super Admin') {
        alert("Cannot remove the primary Super Admin!");
        return;
    }
    if (confirm(`Are you sure you want to remove ${adminName}?`)) {
        admins = admins.filter(a => a !== adminName);
        localStorage.setItem('esoko_admins', JSON.stringify(admins));
        renderAdmins();
    }
};

function renderAdmins() {
    const adminList = document.getElementById('admin-list-display');
    adminList.innerHTML = admins.map(a => `
        <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--bg-secondary); display: flex; justify-content: space-between; align-items: center;">
            <span>${a}</span>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span class="admin-badge">ADMIN</span>
                ${a !== 'Super Admin' ? `<button onclick="removeAdmin('${a}')" style="background: none; border: none; color: #ff4444; cursor: pointer;"><i class="fas fa-trash"></i></button>` : ''}
            </div>
        </div>
    `).join('');
}

// Handle Quick Payment
window.handlePayment = (numberOrCode, method) => {
    const amount = prompt(`Enter the amount you want to pay via ${method} (${numberOrCode}):`);
    if (amount) {
        const record = {
            id: Date.now(),
            userName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Unknown User",
            amount: amount,
            method: method,
            time: new Date().toLocaleString()
        };
        paymentRecords.push(record);
        localStorage.setItem('esoko_payments', JSON.stringify(paymentRecords));
        if (typeof renderPayments === 'function') renderPayments();

        alert(`You have initiated a payment of ${amount} RWF to ${numberOrCode}. Please remember to send the screenshot to the Admin.`);
    }
};

function renderPayments() {
    const paymentList = document.getElementById('payment-history');
    if (!paymentList) return;
    
    if (paymentRecords.length === 0) {
        paymentList.innerHTML = '<p style="color: var(--accent-gray);">No recent payments.</p>';
        return;
    }

    paymentList.innerHTML = paymentRecords.map(r => `
        <div style="padding: 1rem; border-bottom: 1px solid var(--bg-secondary); font-size: 0.9rem;">
            <p><strong>${r.userName}</strong> paid <strong>${r.amount} RWF</strong> via ${r.method}</p>
            <p style="color: var(--accent-gray); font-size: 0.8rem;">${r.time}</p>
        </div>
    `).reverse().join('');
}

init();
