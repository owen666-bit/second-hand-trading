import { Router } from 'express';
import { auth } from '../middleware/auth';
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart, getCartCount } from '../controllers/cartController';

const router = Router();

router.use(auth);
router.get('/count', getCartCount);
router.delete('/clear', clearCart);
router.get('/', getCart);
router.post('/', addToCart);
router.put('/:id', updateCartItem);
router.delete('/:id', removeCartItem);

export default router;
