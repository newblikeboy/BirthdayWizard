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
            this.ui.showAdminPanel();
            await this.loadDashboardData();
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
    }

    async handleLogin() {
        const formData = new FormData(document.getElementById('login-form'));
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password')
        };

        try {
            const response = await this.api.login(credentials);
            this.token = response.token;
            localStorage.setItem('adminToken', this.token);
            this.ui.showAdminPanel();
            await this.loadDashboardData();
        } catch (error) {
            this.ui.showError('Login failed: ' + error.message);
        }
    }

    handleLogout() {
        this.token = null;
        localStorage.removeItem('adminToken');
        this.ui.showLogin();
    }

    async loadDashboardData() {
        try {
            const [stats, orders] = await Promise.all([
                this.api.getDashboardStats(),
                this.api.getOrders()
            ]);
            
            this.ui.updateDashboard(stats.data, orders.data.slice(0, 5));
            this.ui.updateOrdersTable(orders.data);
            this.ui.updateProductsGrid(await this.loadProducts());
        } catch (error) {
            this.ui.showError('Failed to load dashboard data: ' + error.message);
        }
    }

    async loadProducts() {
        try {
            const response = await this.api.getProducts();
            return response.data;
        } catch (error) {
            this.ui.showError('Failed to load products: ' + error.message);
            return [];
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

        try {
            await this.api.createProduct(productData);
            this.ui.hideAddProductModal();
            this.ui.showSuccess('Product added successfully!');
            document.getElementById('add-product-form').reset();
            await this.loadDashboardData(); // Refresh data
        } catch (error) {
            this.ui.showError('Failed to add product: ' + error.message);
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