import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// One route per squad's agent. Each squad builds its agent as a CLI first (Sprint 4), then wires it here (Sprint 7).
const router = Router();
router.post('/concierge', notBuiltYet('FOH-18')); // diner: "spicy, under $15, no nuts"
router.post('/sous-chef', notBuiltYet('BOH-18')); // manager: draft a purchase order (never places it)
router.post('/curator', notBuiltYet('RWD-14')); // manager: rank pending photos + promo blurbs
export default router;
