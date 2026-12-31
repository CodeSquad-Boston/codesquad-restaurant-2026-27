import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Front of House.
const router = Router();
router.post('/quote', notBuiltYet('FOH-16')); // DashSim delivery fee + ETA for the cart
router.post('/', notBuiltYet('FOH-14')); // place an order: zod safeParse, re-price on the server, 409 on sold-out
router.get('/mine', notBuiltYet('FOH-17')); // the logged-in diner's orders
router.get('/:id', notBuiltYet('FOH-17')); // tracking: status timeline + driver location, owner only
export default router;
