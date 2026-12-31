import 'dotenv/config';
import { Router } from 'express';
import { promoCatalog } from '@codesquad/shared/seed-data';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by Squad Rewards.
const router = Router();
router.get('/promos', (req, res) => res.json({ data: promoCatalog })); // ✅ static catalog
router.get('/me', notBuiltYet('RWD-09')); // { passport, badges, stars } via computeBadges() from @codesquad/shared
router.get('/leaderboard', notBuiltYet('RWD-06'));
router.post('/redeem', notBuiltYet('RWD-12')); // ledger + single-use promo in ONE transaction
router.put('/best-meal', notBuiltYet('RWD-05'));
export default router;
