import { Router } from 'express';
import { registerHandler, loginHandler, meHandler } from '../controllers/authController';
import { auth } from '../middleware/auth';

const router = Router();

router.post('/register', registerHandler);
router.post('/login', loginHandler);
router.get('/me', auth, meHandler);

export default router;
