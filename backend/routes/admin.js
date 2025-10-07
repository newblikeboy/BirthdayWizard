import express from 'express';
import {
    adminLogin,
    verifyAdminToken,
    getDashboardStats,
    getAllOrders,
    updateOrderStatus,
    getAllProducts,
    createProduct
} from '../controllers/adminController.js';

const router = express.Router();

// Public routes
router.post('/login', adminLogin);

// Protected routes (require token)
router.get('/stats', verifyAdminToken, getDashboardStats);
router.get('/orders', verifyAdminToken, getAllOrders);
router.put('/orders/:id/status', verifyAdminToken, updateOrderStatus);
router.get('/products', verifyAdminToken, getAllProducts);
router.post('/products', verifyAdminToken, createProduct);

export default router;