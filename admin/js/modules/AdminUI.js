export default class AdminUI {
    constructor() {
        this.sections = {
            dashboard: document.getElementById('dashboard-section'),
            orders: document.getElementById('orders-section'),
            products: document.getElementById('products-section'),
            parties: document.getElementById('parties-section')
        };
        
        this.modals = {
            addProduct: document.getElementById('add-product-modal')
        };
    }

    init() {
        this.setupNavigation();
        this.setupModals();
    }

    setupNavigation() {
        // Navigation is handled in the main admin.js
    }

    setupModals() {
        // Modal event listeners are set up in main admin.js
    }

    showLogin() {
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('admin-panel').classList.add('hidden');
    }

    showAdminPanel() {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('admin-panel').classList.remove('hidden');
    }

    showSection(sectionName) {
        // Hide all sections
        Object.values(this.sections).forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Show target section
        if (this.sections[sectionName]) {
            this.sections[sectionName].classList.add('active');
        }
        
        // Activate corresponding nav item
        const navItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (navItem) {
            navItem.classList.add('active');
        }
    }

    showLoading(message = 'Loading...') {
        // Remove existing loading
        this.hideLoading();
        
        const loading = document.createElement('div');
        loading.id = 'global-loading';
        loading.className = 'global-loading';
        loading.innerHTML = `
            <div class="loading-content">
                <i class="fas fa-spinner fa-spin"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(loading);
    }

    hideLoading() {
        const existing = document.getElementById('global-loading');
        if (existing) {
            existing.remove();
        }
    }

    updateDashboard(stats, recentOrders) {
        const statsGrid = document.getElementById('stats-grid');
        const recentOrdersContainer = document.getElementById('recent-orders');
        
        // Update stats
        statsGrid.innerHTML = `
            <div class="stat-card">
                <div class="stat-value">${stats.totalParties}</div>
                <div class="stat-label">Total Parties</div>
            </div>
            <div class="stat-card warning">
                <div class="stat-value">${stats.totalOrders}</div>
                <div class="stat-label">Total Orders</div>
            </div>
            <div class="stat-card success">
                <div class="stat-value">$${stats.revenue.toFixed(2)}</div>
                <div class="stat-label">Total Revenue</div>
            </div>
            <div class="stat-card error">
                <div class="stat-value">${stats.pendingOrders}</div>
                <div class="stat-label">Pending Orders</div>
            </div>
        `;
        
        // Update recent orders
        if (recentOrders.length === 0) {
            recentOrdersContainer.innerHTML = '<p class="no-data">No recent orders</p>';
        } else {
            recentOrdersContainer.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recentOrders.map(order => `
                            <tr>
                                <td>${order.id.slice(0, 8)}...</td>
                                <td>${order.customerInfo?.name || 'N/A'}</td>
                                <td>$${order.total}</td>
                                <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                                <td>${new Date(order.createdAt).toLocaleDateString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    }

    updateOrdersTable(orders) {
        const ordersTable = document.getElementById('orders-table');
        const tbody = ordersTable.querySelector('tbody');
        
        if (!orders || orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="no-data">No orders found</td></tr>';
        } else {
            tbody.innerHTML = orders.map(order => `
                <tr>
                    <td>${order.id.slice(0, 8)}...</td>
                    <td>${order.customerInfo?.name || 'N/A'}</td>
                    <td>${this.getThemeName(order.partyDetails?.theme)}</td>
                    <td>$${order.total}</td>
                    <td>
                        <select class="status-select" data-order-id="${order.id}">
                            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                            <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </td>
                    <td>${new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-outline view-order" data-order-id="${order.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
            
            // Add event listeners for status changes
            tbody.querySelectorAll('.status-select').forEach(select => {
                select.addEventListener('change', (e) => {
                    const orderId = e.target.getAttribute('data-order-id');
                    const newStatus = e.target.value;
                    this.onOrderStatusChange(orderId, newStatus);
                });
            });
        }
    }

    updateProductsGrid(products) {
        const productsGrid = document.getElementById('products-grid');
        
        if (!products || products.length === 0) {
            productsGrid.innerHTML = '<p class="no-data">No products found</p>';
        } else {
            productsGrid.innerHTML = products.map(product => `
                <div class="product-admin-card">
                    <div class="product-admin-header">
                        <div class="product-admin-icon">${product.icon}</div>
                        <div class="product-admin-info">
                            <h4>${product.name}</h4>
                            <div class="product-admin-price">$${product.price}</div>
                        </div>
                    </div>
                    <div class="product-admin-category">${product.category}</div>
                    <p class="product-admin-description">${product.description}</p>
                    <div class="product-admin-themes">
                        <small>Themes: ${product.themes ? product.themes.join(', ') : 'All'}</small>
                    </div>
                </div>
            `).join('');
        }
    }

    showAddProductModal() {
        this.modals.addProduct.classList.remove('hidden');
    }

    hideAddProductModal() {
        this.modals.addProduct.classList.add('hidden');
    }

    showError(message) {
        this.showAlert(message, 'error');
    }

    showSuccess(message) {
        this.showAlert(message, 'success');
    }

    showAlert(message, type) {
        // Remove existing alerts
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }
        
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <div class="alert-content">
                <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'}"></i>
                <span>${message}</span>
            </div>
            <button class="alert-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        const adminContent = document.querySelector('.admin-content');
        if (adminContent) {
            adminContent.insertBefore(alert, adminContent.firstChild);
        }
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 5000);
    }

    getThemeName(themeId) {
        const themes = {
            'preschool-dinosaurs': 'Dinosaur Discovery',
            'toddler-animals': 'Jungle Safari',
            'gradeschool-sports': 'Sports Arena'
        };
        return themes[themeId] || themeId || 'Custom';
    }

    onOrderStatusChange(orderId, newStatus) {
        document.dispatchEvent(new CustomEvent('orderStatusChange', {
            detail: { orderId, newStatus }
        }));
    }
}