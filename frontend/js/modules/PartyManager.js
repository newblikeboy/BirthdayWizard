export default class PartyManager {
    constructor() {
        this.currentParty = {
            ageGroup: null,
            childName: '',
            theme: null,
            location: null,
            style: null,
            items: [],
            total: 0
        };
        
        this.loadFromStorage();
        
        // Listen for location and style selections
        document.addEventListener('partyLocationSelected', (e) => {
            this.setLocation(e.detail);
        });
        
        document.addEventListener('partyStyleSelected', (e) => {
            this.setStyle(e.detail);
        });
    }

    setAgeGroup(ageGroup) {
        this.currentParty.ageGroup = ageGroup;
        this.saveToStorage();
    }

    setChildName(name) {
        this.currentParty.childName = name;
        this.saveToStorage();
    }

    setTheme(theme) {
        this.currentParty.theme = theme;
        this.saveToStorage();
    }

    setLocation(location) {
        this.currentParty.location = location;
        this.saveToStorage();
    }

    setStyle(style) {
        this.currentParty.style = style;
        this.saveToStorage();
    }

    addItem(item) {
        const existingItem = this.currentParty.items.find(i => i.id === item.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.currentParty.items.push({
                ...item,
                quantity: 1
            });
        }
        
        this.currentParty.total += item.price;
        this.saveToStorage();
    }

    removeItem(itemId) {
        const itemIndex = this.currentParty.items.findIndex(i => i.id === itemId);
        
        if (itemIndex !== -1) {
            const item = this.currentParty.items[itemIndex];
            this.currentParty.total -= item.price * item.quantity;
            this.currentParty.items.splice(itemIndex, 1);
            this.saveToStorage();
        }
    }

    getCurrentParty() {
        return this.currentParty;
    }

    getPartyBox() {
        return {
            items: this.currentParty.items,
            total: this.currentParty.total
        };
    }

    clearParty() {
        this.currentParty = {
            ageGroup: null,
            childName: '',
            theme: null,
            location: null,
            style: null,
            items: [],
            total: 0
        };
        this.clearStorage();
    }

    saveToStorage() {
        localStorage.setItem('birthdayWizard_party', JSON.stringify(this.currentParty));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('birthdayWizard_party');
        if (saved) {
            this.currentParty = JSON.parse(saved);
        }
    }

    clearStorage() {
        localStorage.removeItem('birthdayWizard_party');
    }
}