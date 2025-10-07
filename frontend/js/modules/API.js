const BASE_URL = window.location.origin;

export default class API {
    async request(endpoint, options = {}) {
        const url = `${BASE_URL}/api${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        console.log('API Request:', url, config); // Debug log

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || `Request failed with status ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    async createParty(partyData) {
        return this.request('/parties', {
            method: 'POST',
            body: partyData
        });
    }

    async getParty(partyId) {
        return this.request(`/parties/${partyId}`);
    }

    async updateParty(partyId, updates) {
        return this.request(`/parties/${partyId}`, {
            method: 'PUT',
            body: updates
        });
    }

    async getProducts(theme = null) {
        const endpoint = theme ? `/parties/products/list?theme=${theme}` : '/parties/products/list';
        return this.request(endpoint);
    }

    async createOrder(partyId, customerInfo) {
        return this.request('/parties/orders', {
            method: 'POST',
            body: {
                partyId,
                customerInfo
            }
        });
    }
}