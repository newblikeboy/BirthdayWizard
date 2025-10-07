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
        
        console.log('Birthday Wizard App Initialized');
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
            if (partyData.items.length === 0) {
                alert('Please add some items to your party box before checkout.');
                return;
            }
            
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
                this.partyManager.clearParty();
            } catch (error) {
                console.error('Error creating order:', error);
                alert('Failed to place order. Please try again.');
            }
        });

        // View party box
        document.getElementById('view-party-box').addEventListener('click', () => {
            this.ui.openPartyBox();
        });

        // Close sidebar
        document.getElementById('close-sidebar').addEventListener('click', () => {
            this.ui.closePartyBox();
        });

        document.getElementById('overlay').addEventListener('click', () => {
            this.ui.closePartyBox();
        });

        // Checkout from sidebar
        document.getElementById('checkout-from-sidebar').addEventListener('click', () => {
            document.dispatchEvent(new CustomEvent('proceedToCheckout'));
        });

        // Setup quiz navigation
        this.setupQuizNavigation();
    }

    setupQuizNavigation() {
        // Age group selection
        document.querySelectorAll('#step-age .option-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('#step-age .option-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.partyManager.setAgeGroup(card.getAttribute('data-value'));
                document.getElementById('next-to-name').disabled = false;
                
                // Populate theme options
                this.populateThemeOptions(card.getAttribute('data-value'));
            });
        });

        // Name input
        document.getElementById('child-name').addEventListener('input', (e) => {
            this.partyManager.setChildName(e.target.value);
            document.getElementById('next-to-theme').disabled = !e.target.value.trim();
        });

        // Navigation buttons
        document.getElementById('next-to-name').addEventListener('click', () => this.ui.showQuizStep('name'));
        document.getElementById('back-to-age').addEventListener('click', () => this.ui.showQuizStep('age'));
        document.getElementById('next-to-theme').addEventListener('click', () => this.ui.showQuizStep('theme'));
        document.getElementById('back-to-name').addEventListener('click', () => this.ui.showQuizStep('name'));
        document.getElementById('next-to-location').addEventListener('click', () => this.ui.showQuizStep('location'));
        document.getElementById('back-to-theme').addEventListener('click', () => this.ui.showQuizStep('theme'));
        document.getElementById('next-to-style').addEventListener('click', () => this.ui.showQuizStep('style'));
        document.getElementById('back-to-location').addEventListener('click', () => this.ui.showQuizStep('location'));
        document.getElementById('go-to-marketplace').addEventListener('click', () => this.goToMarketplace());
        document.getElementById('back-to-style').addEventListener('click', () => this.ui.showQuizStep('style'));
        document.getElementById('back-to-hero').addEventListener('click', () => this.ui.showHero());
    }

    populateThemeOptions(ageGroup) {
        const themes = {
            toddler: [
                { id: 'toddler-animals', name: 'Jungle Safari', icon: '🦁', description: 'Wild adventure with friendly animals' },
                { id: 'toddler-ocean', name: 'Under the Sea', icon: '🐠', description: 'Colorful ocean exploration' }
            ],
            preschool: [
                { id: 'preschool-dinosaurs', name: 'Dinosaur Discovery', icon: '🦖', description: 'Prehistoric adventure with dinosaurs' },
                { id: 'preschool-princess', name: 'Princess Castle', icon: '👑', description: 'Royal celebration in a magical castle' }
            ],
            gradeschool: [
                { id: 'gradeschool-sports', name: 'Sports Arena', icon: '⚽', description: 'Active games and team challenges' },
                { id: 'gradeschool-science', name: 'Mad Scientist', icon: '🔬', description: 'Fun experiments and discoveries' }
            ]
        };

        const container = document.getElementById('theme-options');
        container.innerHTML = themes[ageGroup].map(theme => `
            <div class="option-card" data-value="${theme.id}">
                <div class="option-icon">${theme.icon}</div>
                <h4>${theme.name}</h4>
                <p>${theme.description}</p>
            </div>
        `).join('');

        // Add theme selection listeners
        container.querySelectorAll('.option-card').forEach(card => {
            card.addEventListener('click', () => {
                container.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.partyManager.setTheme(card.getAttribute('data-value'));
                document.getElementById('next-to-location').disabled = false;
            });
        });
    }

    async goToMarketplace() {
        const partyData = this.partyManager.getCurrentParty();
        if (!partyData.theme) {
            alert('Please select a theme first.');
            return;
        }
        
        this.ui.showMarketplace(partyData);
        await this.loadMarketplaceProducts(partyData.theme);
    }

    async loadMarketplaceProducts(theme) {
        try {
            const response = await this.api.getProducts(theme);
            this.ui.renderProducts(response.data, theme);
        } catch (error) {
            console.error('Error loading products:', error);
            this.ui.showError('Failed to load products. Please try again.');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BirthdayWizardApp();
});