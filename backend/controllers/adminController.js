import { parties, orders, products, adminUsers } from '../config/database.js';

export const adminLogin = (req, res) => {
    try {
        const { username, password } = req.body;
        console.log('Login attempt:', username, password); // Debug log
        
        const admin = adminUsers.find(u => u.username === username && u.password === password);
        
        if (!admin) {
            console.log('Invalid credentials'); // Debug log
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }
        
        // Create a simple token (in production, use JWT)
        const token = Buffer.from(JSON.stringify({ 
            username, 
            timestamp: Date.now(),
            role: 'admin'
        })).toString('base64');
        
        console.log('Login successful, token:', token); // Debug log
        
        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: { username }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Simple token verification middleware
export const verifyAdminToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'No token provided'
            });
        }
        
        const token = authHeader.split(' ')[1];
        
        try {
            const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
            
            // Check if token is expired (24 hours)
            if (Date.now() - decoded.timestamp > 24 * 60 * 60 * 1000) {
                return res.status(401).json({
                    success: false,
                    error: 'Token expired'
                });
            }
            
            req.user = decoded;
            next();
        } catch (parseError) {
            return res.status(401).json({
                success: false,
                error: 'Invalid token'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Authentication error'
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
            ...productData,
            createdAt: new Date().toISOString()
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