import { Router } from 'express';
import { auth, sellerOnly } from '../middleware/auth';
import {
  listProducts, getProduct, createProductHandler,
  updateProductHandler, updateProductStatusHandler,
  myProducts, hotProducts, getCategories,
} from '../controllers/productController';

const router = Router();

router.get('/hot', hotProducts);
router.get('/categories', getCategories);
router.get('/my', auth, sellerOnly, myProducts);
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/', auth, sellerOnly, createProductHandler);
router.put('/:id', auth, sellerOnly, updateProductHandler);
router.patch('/:id/status', auth, sellerOnly, updateProductStatusHandler);

export default router;
