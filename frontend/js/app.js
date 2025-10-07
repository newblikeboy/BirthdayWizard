import PartyManager from './modules/PartyManager.js';
import UI from './modules/UI.js';
import API from './modules/API.js';

class BirthdayWizardApp {
    constructor() {
        this.partyManager = new PartyManager();
        this.ui = new UI();
        this.api = new API();
        this.currentPartyId = null;
        
        this.init();
    }

    async init() {
        // Initialize UI
        this.ui.init();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Load initial data if needed
        await this.loadInitialData();
    }

    setupEventListeners() {
        // Start quiz button
        document.getElementById('start-quiz-btn').addEventListener('click', () => {
            this.ui.showQuiz();
        });

        // Navigation
        document.getElementById('nav-home').addEventListener('click', (e) => {
            e.preventDefault();
            this.ui.showHero();
        });

        // Party box events
        document.addEventListener('addToPartyBox', (e) => {
            this.partyManager.addItem(e.detail);
            this.ui.updatePartyBox(this.partyManager.getPartyBox());
        });

        document.addEventListener('removeFromPartyBox', (e) => {
            this.partyManager.removeItem(e.detail);
            this.ui.updatePartyBox(this.partyManager.getPartyBox());
        });

        document.addEventListener('proceedToCheckout', async () => {
            const partyData = this.partyManager.getCurrentParty();
            try {
                const response = await this.api.createParty(partyData);
                this.currentPartyId = response.data.id;
                this.ui.showCheckout(partyData);
            } catch (error) {
                console.error('Error creating party:', error);
                alert('Failed to create party. Please try again.');
            }
        });

        document.addEventListener('completeOrder', async (e) => {
            const customerInfo = e.detail;
            try {
                const response = await this.api.createOrder(this.currentPartyId, customerInfo);
                this.ui.showConfirmation(response.data);
            } catch (error) {
                console.error('Error creating order:', error);
                alert('Failed to place order. Please try again.');
            }
        });
    }

    async loadInitialData() {
        // Load any initial data needed
        console.log('App initialized successfully');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BirthdayWizardApp();
});