import { Party, Order } from '../models/Party.js';
import { parties, products, orders } from '../config/database.js';

export const createParty = (req, res) => {
    try {
        const partyData = req.body;
        const party = new Party(partyData);
        parties.push(party);
        
        res.status(201).json({
            success: true,
            data: party,
            message: 'Party created successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getParty = (req, res) => {
    try {
        const { id } = req.params;
        const party = parties.find(p => p.id === id);
        
        if (!party) {
            return res.status(404).json({
                success: false,
                error: 'Party not found'
            });
        }
        
        res.json({
            success: true,
            data: party
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

export const updateParty = (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const partyIndex = parties.findIndex(p => p.id === id);
        
        if (partyIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Party not found'
            });
        }
        
        parties[partyIndex] = { ...parties[partyIndex], ...updates };
        
        res.json({
            success: true,
            data: parties[partyIndex],
            message: 'Party updated successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getProducts = (req, res) => {
    try {
        const { theme } = req.query;
        let filteredProducts = products;
        
        if (theme) {
            filteredProducts = products.filter(p => 
                p.themes.includes(theme)
            );
        }
        
        res.json({
            success: true,
            data: filteredProducts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

export const createOrder = (req, res) => {
    try {
        const { partyId, customerInfo } = req.body;
        const party = parties.find(p => p.id === partyId);
        
        if (!party) {
            return res.status(404).json({
                success: false,
                error: 'Party not found'
            });
        }
        
        const order = new Order(party, customerInfo);
        orders.push(order);
        
        // Update party status
        party.status = 'ordered';
        
        res.status(201).json({
            success: true,
            data: order,
            message: 'Order created successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};