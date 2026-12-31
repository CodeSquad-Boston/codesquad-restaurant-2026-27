import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Back of House. Every route becomes requireRole('manager') + scoped by req.user.restaurantId in BOH-17.
const router = Router();
router.get('/orders', notBuiltYet('BOH-11')); // ?status=placed,cooking  oldest first
router.patch('/orders/:id/status', notBuiltYet('BOH-11')); // only transitions in ORDER_FLOW, else 422
router.get('/stream', notBuiltYet('BOH-16')); // Server-Sent Events: order.created / order.updated
router.get('/photos', notBuiltYet('RWD-11')); // the photo review queue lives in the kitchen app (R5)
export default router;
