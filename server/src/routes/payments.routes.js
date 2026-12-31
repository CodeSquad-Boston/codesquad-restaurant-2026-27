import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Front of House. Use createCheckoutSession() from services/payments.service.js.
const router = Router();
router.post('/checkout', notBuiltYet('FOH-15')); // { orderId } -> { url } to redirect the diner to
export default router;
