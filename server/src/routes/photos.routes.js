import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Squad Rewards. Uploads go to server/uploads via multer (RWD-10).
const router = Router();
router.post('/', notBuiltYet('RWD-10')); // multipart: photo, restaurantId, menuItemId, caption
router.get('/mine', notBuiltYet('RWD-10'));
router.patch('/:id/feature', notBuiltYet('RWD-11')); // manager: feature + 50 Stars (once!)
router.patch('/:id/reject', notBuiltYet('RWD-11'));
export default router;
