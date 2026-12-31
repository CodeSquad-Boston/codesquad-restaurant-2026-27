import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Back of House. Writes become manager-only in BOH-17.
const router = Router();
router.post('/', notBuiltYet('BOH-13')); // create a dish
router.put('/:id', notBuiltYet('BOH-13')); // edit a dish
router.patch('/:id/availability', notBuiltYet('BOH-13')); // 86 it / bring it back
export default router;
