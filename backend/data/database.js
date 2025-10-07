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
        themes: ['preschool-dinosaurs']
    },
    {
        id: 'pd-decor',
        name: 'Dino Den Decor Kit',
        price: 45,
        category: 'decorations',
        icon: '🦕',
        description: 'Complete prehistoric scene setup',
        themes: ['preschool-dinosaurs']
    },
    {
        id: 'ta-cake',
        name: 'Jungle Animal Cake',
        price: 45,
        category: 'cakes',
        icon: '🍰',
        description: 'Delicious cake with jungle animal decorations',
        themes: ['toddler-animals']
    }
];

let orders = [];
let adminUsers = [{ username: 'admin', password: 'admin123' }];

export { parties, products, orders, adminUsers };