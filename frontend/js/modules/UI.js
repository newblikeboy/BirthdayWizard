export default class UI {
    constructor() {
        this.sections = {
            hero: document.getElementById('hero-section'),
            quiz: document.getElementById('quiz-section'),
            marketplace: document.getElementById('marketplace-section'),
            checkout: document.getElementById('checkout-section'),
            confirmation: document.getElementById('confirmation-section')
        };
        
        this.quizSteps = {
            age: document.getElementById('step-age'),
            name: document.getElementById('step-name'),
            theme: document.getElementById('step-theme'),
            location: document.getElementById('step-location'),
            style: document.getElementById('step-style')
        };
        
        this.partyBoxSidebar = document.getElementById('party-box-sidebar');
        this.overlay = document.getElementById('overlay');
        this.wizardText = document.getElementById('wizard-text');
    }

    init() {
        this.renderQuizSteps();
        this.setupLocationSelection();
        this.setupStyleSelection();
        this.renderPartyBoxSidebar();
    }

    renderQuizSteps() {
        // Steps are already in HTML, just ensure they're properly set up
    }

    setupLocationSelection() {
        document.querySelectorAll('#step-location .option-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('#step-location .option-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                document.getElementById('next-to-style').disabled = false;
                
                // Dispatch event to update party data
                document.dispatchEvent(new CustomEvent('partyLocationSelected', {
                    detail: card.getAttribute('data-value')
                }));
            });
        });
    }

    setupStyleSelection() {
        document.querySelectorAll('#step-style .option-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('#step-style .option-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                document.getElementById('go-to-marketplace').disabled = false;
                
                // Dispatch event to update party data
                document.dispatchEvent(new CustomEvent('partyStyleSelected', {
                    detail: card.getAttribute('data-value')
                }));
            });
        });
    }

    renderPartyBoxSidebar() {
        const sidebar = `
            <div class="party-box-header">
                <h3 class="party-box-title">
                    <span>🎁</span>
                    <span id="party-box-name">My Party Box</span>
                </h3>
                <button class="close-sidebar" id="close-sidebar">×</button>
            </div>
            
            <div class="party-box-items" id="party-box-items">
                <p class="empty-message">Your party box is empty</p>
            </div>
            
            <div class="party-box-total">
                <span>Total:</span>
                <span id="party-box-total">$0.00</span>
            </div>
            
            <div class="party-box-actions">
                <button class="btn btn-primary" style="width: 100%;" id="checkout-from-sidebar">
                    Proceed to Checkout <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        `;
        
        this.partyBoxSidebar.innerHTML = sidebar;
    }

    showHero() {
        this.hideAllSections();
        this.sections.hero.classList.remove('hidden');
    }

    showQuiz() {
        this.hideAllSections();
        this.sections.quiz.classList.remove('hidden');
        this.showQuizStep('age');
    }

    showQuizStep(step) {
        // Hide all quiz steps
        Object.values(this.quizSteps).forEach(stepEl => {
            if (stepEl) stepEl.classList.add('hidden');
        });
        
        // Show current step
        if (this.quizSteps[step]) {
            this.quizSteps[step].classList.remove('hidden');
        }
        
        // Update wizard message
        this.updateWizardMessage(step);
    }

    showMarketplace(partyData) {
        this.hideAllSections();
        this.sections.marketplace.classList.remove('hidden');
        
        // Update marketplace title
        document.getElementById('child-name-display').textContent = partyData.childName;
        document.getElementById('theme-display').textContent = this.getThemeName(partyData.theme);
        document.getElementById('party-box-name').textContent = `${partyData.childName}'s Adventure Box`;
    }

    showCheckout(partyData) {
        this.hideAllSections();
        this.sections.checkout.classList.remove('hidden');
        this.renderCheckout(partyData);
    }

    showConfirmation(orderData) {
        this.hideAllSections();
        this.sections.confirmation.classList.remove('hidden');
        this.renderConfirmation(orderData);
    }

    hideAllSections() {
        Object.values(this.sections).forEach(section => {
            section.classList.add('hidden');
        });
    }

    updateWizardMessage(step) {
        const messages = {
            'age': "Hello! I'm your Birthday Wizard. Let's conjure up something amazing for your little star. It'll only take a moment!",
            'name': "Excellent choice! Let's build a party they'll never forget.",
            'theme': "Now, let's pick a magical theme that will make their eyes sparkle!",
            'location': "Perfect theme! Where will the magic happen?",
            'style': "Great location! Now let's choose the party style that matches your vision."
        };
        
        if (messages[step] && this.wizardText) {
            this.wizardText.textContent = messages[step];
        }
    }

    renderProducts(products, theme) {
        const marketplaceContent = document.getElementById('marketplace-content');
        
        if (!products || products.length === 0) {
            marketplaceContent.innerHTML = `
                <div class="no-products">
                    <i class="fas fa-box-open"></i>
                    <h3>No products available for this theme</h3>
                    <p>Please check back later or try a different theme.</p>
                </div>
            `;
            return;
        }

        // Group products by category
        const categories = {};
        products.forEach(product => {
            if (!categories[product.category]) {
                categories[product.category] = [];
            }
            categories[product.category].push(product);
        });

        let html = '';
        for (const [category, categoryProducts] of Object.entries(categories)) {
            html += `
                <div class="category-section">
                    <div class="category-header">
                        <div class="category-icon">${this.getCategoryIcon(category)}</div>
                        <h3 class="category-title">${this.getCategoryTitle(category)}</h3>
                    </div>
                    <div class="product-grid">
                        ${categoryProducts.map(product => `
                            <div class="product-card">
                                <div class="product-image">${product.icon}</div>
                                <div class="product-details">
                                    <h4 class="product-title">${product.name}</h4>
                                    <p class="product-description">${product.description}</p>
                                    <div class="product-price">$${product.price}</div>
                                    <button class="add-to-cart" 
                                            data-id="${product.id}"
                                            data-name="${product.name}" 
                                            data-price="${product.price}">
                                        Add to Party Box
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        marketplaceContent.innerHTML = html;

        // Add event listeners to add-to-cart buttons
        marketplaceContent.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const product = {
                    id: e.target.getAttribute('data-id'),
                    name: e.target.getAttribute('data-name'),
                    price: parseFloat(e.target.getAttribute('data-price'))
                };
                
                document.dispatchEvent(new CustomEvent('addToPartyBox', {
                    detail: product
                }));
                
                // Visual feedback
                e.target.textContent = 'Added!';
                e.target.classList.add('added');
                
                setTimeout(() => {
                    e.target.textContent = 'Add to Party Box';
                    e.target.classList.remove('added');
                }, 2000);
            });
        });
    }

    renderCheckout(partyData) {
        const checkoutSection = document.getElementById('checkout-section');
        checkoutSection.innerHTML = `
            <div class="checkout-container">
                <div class="checkout-header">
                    <h2>Complete Your Order</h2>
                    <p>Almost there! Just fill in your details to complete the magic.</p>
                </div>
                
                <div class="checkout-content">
                    <div class="order-summary">
                        <h3>Order Summary</h3>
                        <div class="summary-items">
                            ${partyData.items.map(item => `
                                <div class="summary-item">
                                    <span>${item.name} x${item.quantity}</span>
                                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="summary-total">
                            <strong>Total: $${partyData.total.toFixed(2)}</strong>
                        </div>
                    </div>
                    
                    <form class="checkout-form" id="checkout-form">
                        <h3>Your Information</h3>
                        <div class="form-grid">
                            <div class="input-group">
                                <label for="customer-name">Full Name</label>
                                <input type="text" id="customer-name" name="name" required>
                            </div>
                            <div class="input-group">
                                <label for="customer-email">Email</label>
                                <input type="email" id="customer-email" name="email" required>
                            </div>
                            <div class="input-group">
                                <label for="customer-phone">Phone</label>
                                <input type="tel" id="customer-phone" name="phone" required>
                            </div>
                            <div class="input-group">
                                <label for="customer-address">Delivery Address</label>
                                <textarea id="customer-address" name="address" required></textarea>
                            </div>
                            <div class="input-group">
                                <label for="party-date">Party Date</label>
                                <input type="date" id="party-date" name="partyDate" required>
                            </div>
                        </div>
                        
                        <div class="checkout-actions">
                            <button type="button" class="btn btn-outline" id="back-to-marketplace">
                                Back to Marketplace
                            </button>
                            <button type="submit" class="btn btn-primary">
                                Complete Order <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Set minimum date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('party-date').min = tomorrow.toISOString().split('T')[0];

        // Form submission
        document.getElementById('checkout-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const customerInfo = {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                address: formData.get('address'),
                partyDate: formData.get('partyDate')
            };
            
            document.dispatchEvent(new CustomEvent('completeOrder', {
                detail: customerInfo
            }));
        });

        // Back to marketplace
        document.getElementById('back-to-marketplace').addEventListener('click', () => {
            this.showMarketplace(partyData);
        });
    }

    renderConfirmation(orderData) {
        const confirmationSection = document.getElementById('confirmation-section');
        confirmationSection.innerHTML = `
            <div class="confirmation-container">
                <div class="confirmation-content">
                    <div class="confirmation-icon">🎉</div>
                    <h2>It's Official! The Magic Has Begun!</h2>
                    <p class="confirmation-message">
                        Thank you for your order! We're busy preparing everything for your magical celebration.
                    </p>
                    
                    <div class="order-details">
                        <h3>Order Details</h3>
                        <div class="detail-item">
                            <strong>Order ID:</strong> ${orderData.id.slice(0, 8)}...
                        </div>
                        <div class="detail-item">
                            <strong>Total:</strong> $${orderData.total.toFixed(2)}
                        </div>
                        <div class="detail-item">
                            <strong>Status:</strong> <span class="status-confirmed">Confirmed</span>
                        </div>
                    </div>
                    
                    <div class="next-steps">
                        <h3>What Happens Next?</h3>
                        <ol>
                            <li>You'll receive a confirmation email with all details</li>
                            <li>Our Party Wizard will call you within 24 hours to confirm everything</li>
                            <li>Your magic box will be delivered 2 days before the party</li>
                        </ol>
                    </div>
                    
                    <div class="confirmation-actions">
                        <button class="btn btn-primary" id="create-new-party">
                            <i class="fas fa-magic"></i> Create Another Magic Party
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('create-new-party').addEventListener('click', () => {
            this.showHero();
        });
    }

    updatePartyBox(partyBox) {
        const partyBoxItems = document.getElementById('party-box-items');
        const partyBoxTotal = document.getElementById('party-box-total');
        
        if (partyBox.items.length === 0) {
            partyBoxItems.innerHTML = '<p class="empty-message">Your party box is empty</p>';
        } else {
            partyBoxItems.innerHTML = partyBox.items.map(item => `
                <div class="party-box-item">
                    <div class="item-image">${this.getItemIcon(item.id)}</div>
                    <div class="item-details">
                        <div class="item-name">${item.name}</div>
                        <div class="item-price">$${item.price} x ${item.quantity}</div>
                    </div>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('');
            
            // Add remove event listeners
            partyBoxItems.querySelectorAll('.remove-item').forEach(button => {
                button.addEventListener('click', (e) => {
                    const itemId = e.target.closest('.remove-item').getAttribute('data-id');
                    document.dispatchEvent(new CustomEvent('removeFromPartyBox', {
                        detail: itemId
                    }));
                });
            });
        }
        
        partyBoxTotal.textContent = `$${partyBox.total.toFixed(2)}`;
    }

    openPartyBox() {
        this.partyBoxSidebar.classList.add('open');
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closePartyBox() {
        this.partyBoxSidebar.classList.remove('open');
        this.overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    getThemeName(themeId) {
        const themes = {
            'preschool-dinosaurs': 'Dinosaur Discovery',
            'toddler-animals': 'Jungle Safari',
            'gradeschool-sports': 'Sports Arena',
            'preschool-princess': 'Princess Castle',
            'toddler-ocean': 'Under the Sea',
            'gradeschool-science': 'Mad Scientist'
        };
        return themes[themeId] || 'Birthday';
    }

    getCategoryIcon(category) {
        const icons = {
            'cakes': '🍰',
            'decorations': '🎉',
            'activities': '🎮',
            'tableware': '🍽️'
        };
        return icons[category] || '🎁';
    }

    getCategoryTitle(category) {
        const titles = {
            'cakes': 'The Centerpiece - Cakes & Treats',
            'decorations': 'The Scene - Backdrops & Decorations',
            'activities': 'The Fun - Activities & Entertainment',
            'tableware': 'The Details - Tableware & Stationery'
        };
        return titles[category] || category;
    }

    getItemIcon(itemId) {
        if (itemId.includes('cake')) return '🍰';
        if (itemId.includes('decor')) return '🎉';
        if (itemId.includes('activity')) return '🎮';
        if (itemId.includes('tableware')) return '🍽️';
        return '🎁';
    }

    showError(message) {
        alert('Error: ' + message); // Simple alert for now
    }

    showSuccess(message) {
        alert('Success: ' + message); // Simple alert for now
    }
}