import { parties, orders, products } from '../config/database.js';
import { adminUsers } from '../config/database.js';

export const adminLogin = (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = adminUsers.find(u => u.username === username && u.password === password);
        
        if (!admin) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }
        
        res.json({
            success: true,
            message: 'Login successful',
            token: btoa(JSON.stringify({ username, timestamp: Date.now() }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

export const getDashboardStats = (req, res) => {
    try {
        const totalParties = parties.length;
        const totalOrders = orders.length;
        const revenue = orders.reduce((sum, order) => sum + order.total, 0);
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        
        res.json({
            success: true,
            data: {
                totalParties,
                totalOrders,
                revenue,
                pendingOrders
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

export const getAllOrders = (req, res) => {
    try {
        res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

export const updateOrderStatus = (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const order = orders.find(o => o.id === id);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }
        
        order.status = status;
        order.updatedAt = new Date().toISOString();
        
        res.json({
            success: true,
            data: order,
            message: 'Order status updated successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getAllProducts = (req, res) => {
    try {
        res.json({
            success: true,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

export const createProduct = (req, res) => {
    try {
        const productData = req.body;
        const newProduct = {
            id: `prod-${Date.now()}`,
            ...productData
        };
        
        products.push(newProduct);
        
        res.status(201).json({
            success: true,
            data: newProduct,
            message: 'Product created successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};