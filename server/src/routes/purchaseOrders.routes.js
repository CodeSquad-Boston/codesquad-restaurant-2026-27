import 'dotenv/config';
import { Router } from 'express';
import { notBuiltYet } from '../middleware/errors.js';
import { freshco } from '../services/vendors.js';

// Owned by Back of House.
const router = Router();

// ✅ Worked example of calling a vendor: our API proxies FreshCo so the API key never reaches the browser.
router.get('/catalog', async (req, res) => {
  const { items } = await freshco.catalog();
  res.json({ data: items });
});

router.get('/', notBuiltYet('BOH-14'));
router.post('/', notBuiltYet('BOH-14')); // forward to FreshCo with x-freshco-key, save freshcoOrderId
router.post('/:id/pay', notBuiltYet('BOH-15')); // Stripe test-mode PaymentIntent via services/payments.service.js
export default router;
