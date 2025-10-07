import express from 'express';
import {
    createParty,
    getParty,
    updateParty,
    getProducts,
    createOrder
} from '../controllers/partyController.js';

const router = express.Router();

router.post('/', createParty);
router.get('/:id', getParty);
router.put('/:id', updateParty);
router.get('/products/list', getProducts);
router.post('/orders', createOrder);

export default router;