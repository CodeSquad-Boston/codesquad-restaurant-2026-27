import 'dotenv/config';
import { Router } from 'express';
import { parsePaymentWebhook } from '../services/payments.service.js';
import { verifySignature } from '../utils/signing.js';

// ===================================================================
// Vendors call these. req.body is a RAW Buffer here (see app.js) so signatures can be checked.
// Signature checks are done for you. The business logic is the story.
// Always answer 200 quickly once the signature is good, or the vendor will retry.
// ===================================================================
const router = Router();

// Stripe or MockPay -> checkout.session.completed
router.post('/payments', async (req, res) => {
  const event = parsePaymentWebhook(req.body, req.headers); // throws 400 on a bad signature
  console.log(`[webhook] payments: ${event.type}`);
  // TODO(FOH-15): on checkout.session.completed, find the order by event.data.object.metadata.orderId,
  //   move it pending_payment -> placed, set payment.paidAt and placedAt.
  // TODO(RWD-13): ...and mark its promo code used.
  res.json({ received: true });
});

// DashSim -> delivery.updated
router.post('/dashsim', async (req, res) => {
  if (!verifySignature(req.body, req.get('x-dashsim-signature'), process.env.DASHSIM_WEBHOOK_SECRET)) {
    return res.status(400).json({ error: 'Bad signature' });
  }
  const event = JSON.parse(req.body.toString('utf8'));
  console.log(`[webhook] dashsim: ${event.delivery.status} for order ${event.delivery.externalId}`);
  // TODO(FOH-16): picked_up -> order out_for_delivery, delivered -> order delivered.
  res.json({ received: true });
});

// FreshCo -> order.delivered (sent TWICE on purpose)
router.post('/freshco', async (req, res) => {
  if (!verifySignature(req.body, req.get('x-freshco-signature'), process.env.FRESHCO_WEBHOOK_SECRET)) {
    return res.status(400).json({ error: 'Bad signature' });
  }
  const event = JSON.parse(req.body.toString('utf8'));
  console.log(`[webhook] freshco: ${event.type} ${event.eventId}`);
  // TODO(BOH-14): find the PurchaseOrder by event.order.externalId. If event.eventId is already in
  //   processedEventIds, stop. Otherwise $inc inventory for every line (units) and mark it delivered.
  res.json({ received: true });
});

export default router;
