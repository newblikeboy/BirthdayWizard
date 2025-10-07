const BASE_URL = window.location.origin;

export default class AdminAPI {
    constructor() {
        this.token = localStorage.getItem('adminToken');
    }

    async request(endpoint, options = {}) {
        const url = `${BASE_URL}/api/admin${endpoint}`;
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add authorization header if token exists
        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`;
        }

        // Convert body to JSON if it's an object
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        console.log('Making request to:', url, config); // Debug log

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            console.log('Response:', response.status, data); // Debug log
            
            if (!response.ok) {
                throw new Error(data.error || `Request failed with status ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('Admin API request failed:', error);
            throw error;
        }
    }

    async login(credentials) {
        const response = await this.request('/login', {
            method: 'POST',
            body: credentials
        });
        
        // Store the token for future requests
        if (response.token) {
            this.token = response.token;
            localStorage.setItem('adminToken', this.token);
        }
        
        return response;
    }

    async getDashboardStats() {
        return this.request('/stats');
    }

    async getOrders() {
        return this.request('/orders');
    }

    async updateOrderStatus(orderId, status) {
        return this.request(`/orders/${orderId}/status`, {
            method: 'PUT',
            body: { status }
        });
    }

    async getProducts() {
        return this.request('/products');
    }

    async createProduct(productData) {
        return this.request('/products', {
            method: 'POST',
            body: productData
        });
    }

    // Clear token on logout
    logout() {
        this.token = null;
        localStorage.removeItem('adminToken');
    }
}