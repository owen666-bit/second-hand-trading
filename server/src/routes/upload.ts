import { Router } from 'express';
import { auth } from '../middleware/auth';
import { uploadImage as uploadMiddleware } from '../middleware/upload';
import { uploadImage } from '../controllers/uploadController';

const router = Router();

router.post('/image', auth, uploadMiddleware, uploadImage);
router.post('/avatar', auth, uploadMiddleware, uploadImage);

export default router;
