import AdminAPI from './modules/AdminAPI.js';
import AdminUI from './modules/AdminUI.js';

class AdminApp {
    constructor() {
        this.api = new AdminAPI();
        this.ui = new AdminUI();
        this.token = null;
        
        this.init();
    }

    async init() {
        this.ui.init();
        this.setupEventListeners();
        
        // Check if already logged in
        const savedToken = localStorage.getItem('adminToken');
        if (savedToken) {
            this.token = savedToken;
            this.api.token = savedToken;
            
            // Verify token is still valid by making a test request
            try {
                await this.api.getDashboardStats();
                this.ui.showAdminPanel();
                await this.loadDashboardData();
            } catch (error) {
                console.error('Token invalid:', error);
                this.handleLogout();
            }
        } else {
            this.ui.showLogin();
        }
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleLogin();
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.ui.showSection(section);
                
                // Load section-specific data
                if (section === 'orders') {
                    this.loadOrders();
                } else if (section === 'products') {
                    this.loadProducts();
                }
            });
        });

        // Add product
        document.getElementById('add-product-btn').addEventListener('click', () => {
            this.ui.showAddProductModal();
        });

        document.getElementById('add-product-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleAddProduct();
        });

        // Modal close
        document.getElementById('close-product-modal').addEventListener('click', () => {
            this.ui.hideAddProductModal();
        });

        document.getElementById('cancel-product').addEventListener('click', () => {
            this.ui.hideAddProductModal();
        });

        // Order status changes
        document.addEventListener('orderStatusChange', async (e) => {
            await this.handleOrderStatusChange(e.detail.orderId, e.detail.newStatus);
        });
    }

    async handleLogin() {
        const formData = new FormData(document.getElementById('login-form'));
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password')
        };

        // Basic validation
        if (!credentials.username || !credentials.password) {
            this.ui.showError('Please enter both username and password');
            return;
        }

        try {
            this.ui.showLoading('Logging in...');
            const response = await this.api.login(credentials);
            this.ui.hideLoading();
            
            if (response.success) {
                this.token = response.token;
                this.ui.showAdminPanel();
                this.ui.showSuccess('Login successful!');
                await this.loadDashboardData();
            } else {
                this.ui.showError(response.error || 'Login failed');
            }
        } catch (error) {
            this.ui.hideLoading();
            this.ui.showError('Login failed: ' + error.message);
            console.error('Login error:', error);
        }
    }

    handleLogout() {
        this.api.logout();
        this.token = null;
        this.ui.showLogin();
        this.ui.showSuccess('Logged out successfully');
    }

    async loadDashboardData() {
        try {
            this.ui.showLoading('Loading dashboard...');
            const [stats, orders] = await Promise.all([
                this.api.getDashboardStats(),
                this.api.getOrders()
            ]);
            this.ui.hideLoading();
            
            this.ui.updateDashboard(stats.data, orders.data.slice(0, 5));
        } catch (error) {
            this.ui.hideLoading();
            this.ui.showError('Failed to load dashboard data: ' + error.message);
            
            // If unauthorized, logout
            if (error.message.includes('401') || error.message.includes('token')) {
                this.handleLogout();
            }
        }
    }

    async loadOrders() {
        try {
            const response = await this.api.getOrders();
            this.ui.updateOrdersTable(response.data);
        } catch (error) {
            this.ui.showError('Failed to load orders: ' + error.message);
        }
    }

    async loadProducts() {
        try {
            const response = await this.api.getProducts();
            this.ui.updateProductsGrid(response.data);
        } catch (error) {
            this.ui.showError('Failed to load products: ' + error.message);
        }
    }

    async handleAddProduct() {
        const formData = new FormData(document.getElementById('add-product-form'));
        const productData = {
            name: formData.get('name'),
            price: parseFloat(formData.get('price')),
            category: formData.get('category'),
            description: formData.get('description'),
            themes: Array.from(formData.getAll('themes')),
            icon: this.getIconForCategory(formData.get('category'))
        };

        // Validation
        if (!productData.name || !productData.price || !productData.category) {
            this.ui.showError('Please fill in all required fields');
            return;
        }

        try {
            await this.api.createProduct(productData);
            this.ui.hideAddProductModal();
            this.ui.showSuccess('Product added successfully!');
            document.getElementById('add-product-form').reset();
            
            // Reload products if we're on the products page
            if (document.getElementById('products-section').classList.contains('active')) {
                await this.loadProducts();
            }
        } catch (error) {
            this.ui.showError('Failed to add product: ' + error.message);
        }
    }

    async handleOrderStatusChange(orderId, newStatus) {
        try {
            await this.api.updateOrderStatus(orderId, newStatus);
            this.ui.showSuccess('Order status updated successfully!');
            
            // Reload orders data
            await this.loadOrders();
            
            // Update dashboard if we're on that page
            if (document.getElementById('dashboard-section').classList.contains('active')) {
                await this.loadDashboardData();
            }
        } catch (error) {
            this.ui.showError('Failed to update order status: ' + error.message);
        }
    }

    getIconForCategory(category) {
        const icons = {
            'cakes': '🍰',
            'decorations': '🎉',
            'activities': '🎮',
            'tableware': '🍽️'
        };
        return icons[category] || '🎁';
    }
}

// Initialize admin app
document.addEventListener('DOMContentLoaded', () => {
    new AdminApp();
});