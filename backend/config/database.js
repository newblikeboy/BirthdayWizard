// In-memory database simulation
let parties = [];
let products = [
    {
        id: 'pd-cake',
        name: 'Dinosaur Volcano Cake',
        price: 55,
        category: 'cakes',
        icon: '🍰',
        description: 'Epic volcano cake with dinosaur figures',
        themes: ['preschool-dinosaurs'],
        createdAt: new Date().toISOString()
    },
    {
        id: 'pd-decor',
        name: 'Dino Den Decor Kit',
        price: 45,
        category: 'decorations',
        icon: '🦕',
        description: 'Complete prehistoric scene setup',
        themes: ['preschool-dinosaurs'],
        createdAt: new Date().toISOString()
    },
    {
        id: 'ta-cake',
        name: 'Jungle Animal Cake',
        price: 45,
        category: 'cakes',
        icon: '🍰',
        description: 'Delicious cake with jungle animal decorations',
        themes: ['toddler-animals'],
        createdAt: new Date().toISOString()
    },
    {
        id: 'gs-cake',
        name: 'Sports Jersey Cake',
        price: 60,
        category: 'cakes',
        icon: '🍰',
        description: 'Custom cake shaped like a sports jersey',
        themes: ['gradeschool-sports'],
        createdAt: new Date().toISOString()
    }
];

let orders = [
    {
        id: 'order-1',
        partyId: 'party-1',
        createdAt: new Date().toISOString(),
        status: 'pending',
        total: 145,
        customerInfo: {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '555-0123',
            address: '123 Main St'
        },
        partyDetails: {
            childName: 'Emma',
            theme: 'preschool-dinosaurs',
            ageGroup: 'preschool'
        }
    }
];

let adminUsers = [
    { 
        username: 'admin', 
        password: 'admin123',
        role: 'admin'
    },
    { 
        username: 'manager', 
        password: 'manager123',
        role: 'manager'
    }
];

export { parties, products, orders, adminUsers };