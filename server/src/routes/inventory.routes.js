import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Back of House.
const router = Router();
router.get('/', notBuiltYet('BOH-12')); // ?low=true
router.post('/', notBuiltYet('BOH-12'));
router.patch('/:id', notBuiltYet('BOH-12')); // fix a count after a physical check
router.delete('/:id', notBuiltYet('BOH-12'));
export default router;
