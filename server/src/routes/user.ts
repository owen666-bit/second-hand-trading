import { Router } from 'express';
import { auth } from '../middleware/auth';
import {
  getProfile, updateProfile, changePassword,
  listAddresses, createAddress, updateAddress, deleteAddress,
} from '../controllers/userController';

const router = Router();

router.use(auth);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.get('/addresses', listAddresses);
router.post('/addresses', createAddress);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);

export default router;
