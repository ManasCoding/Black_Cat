import express from 'express';
const router = express.Router();
import { 
    getCart, 
    addToCart, 
    updateCartItem, 
    removeFromCart, 
    clearCart,
    syncCart
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

router.use(protect); // All cart routes are protected

router.route('/')
    .get(getCart)
    .post(addToCart)
    .delete(clearCart);

router.post('/sync', syncCart);

router.route('/:itemId')
    .put(updateCartItem)
    .delete(removeFromCart);

export default router;
