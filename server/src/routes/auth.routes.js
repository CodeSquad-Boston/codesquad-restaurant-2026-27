import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';

// Owned by the Platform Guild. signToken() is ready in middleware/auth.js. Hash passwords with bcryptjs.
const router = Router();
router.post('/register', notBuiltYet('PLT-05'));
router.post('/login', notBuiltYet('PLT-05'));
router.get('/me', (req, res) => res.json({ data: req.user ?? null })); // ✅ who am I? (shows the dev user until PLT-05)
export default router;
