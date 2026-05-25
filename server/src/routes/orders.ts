import { Router } from 'express';
import { auth } from '../middleware/auth';
import { createOrder, listOrders, getOrder, updateOrderStatusHandler, cancelOrder } from '../controllers/orderController';

const router = Router();

router.use(auth);
router.post('/', createOrder);
router.get('/', listOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', updateOrderStatusHandler);
router.patch('/:id/cancel', cancelOrder);

export default router;
