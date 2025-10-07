import { v4 as uuidv4 } from 'uuid';

export class Party {
    constructor(data) {
        this.id = uuidv4();
        this.createdAt = new Date().toISOString();
        this.status = 'draft';
        this.ageGroup = data.ageGroup;
        this.childName = data.childName;
        this.theme = data.theme;
        this.location = data.location;
        this.style = data.style;
        this.items = data.items || [];
        this.total = data.total || 0;
        this.customerInfo = data.customerInfo || {};
    }
}

export class Order {
    constructor(party, customerInfo) {
        this.id = uuidv4();
        this.partyId = party.id;
        this.createdAt = new Date().toISOString();
        this.status = 'pending';
        this.total = party.total;
        this.customerInfo = customerInfo;
        this.partyDetails = party;
    }
}