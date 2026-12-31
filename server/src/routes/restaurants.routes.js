import 'dotenv/config';
import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { notBuiltYet } from '../middleware/errors.js';
import { listRestaurants, getRestaurant } from '../controllers/restaurants.controller.js';

const router = Router();

const listQuery = z.object({
  cuisine: z.string().optional(),
  q: z.string().max(60).optional(),
  open: z.enum(['true', 'false']).optional(),
});

router.get('/', validate(listQuery, 'query'), listRestaurants); // ✅ worked example (filters: FOH-13)
router.get('/:slug', getRestaurant); // ✅ worked example
router.get('/:slug/menu', notBuiltYet('FOH-13')); // available items grouped by category
router.get('/:slug/photos', notBuiltYet('RWD-15')); // ?status=featured gallery

export default router;
