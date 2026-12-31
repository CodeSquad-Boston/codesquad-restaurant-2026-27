import 'dotenv/config';
import express from 'express';
import { formatCents } from '@codesquad/shared';
import { sessions } from '../../services/payments.service.js';
import { randomId, sendWebhook } from '../../utils/signing.js';

// ===================================================================
// MockPay: a stand-in for Stripe Checkout when there's no STRIPE_SECRET_KEY.
// payments.service.js creates a session and sends the diner here.
// "Pay" fires a signed checkout.session.completed webhook, just like Stripe,
// then redirects to the success page.
// ===================================================================
const router = express.Router();

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

router.get('/checkout/:sessionId', (req, res) => {
  const session = sessions.get(req.params.sessionId);
  if (!session) return res.status(404).send('Checkout session not found or expired.');
  const rows = session.lineItems.map((l) => `<tr><td>${l.qty} × ${escapeHtml(l.name)}</td><td>${formatCents(l.unitAmountCents * l.qty)}</td></tr>`).join('');
  res.send(`<!doctype html><html><head><meta charset="utf-8"><title>MockPay test checkout</title>
  <style>body{font-family:system-ui;background:#f6f7fb;display:grid;place-items:center;min-height:100vh;margin:0}
  .card{background:#fff;padding:32px;border-radius:16px;box-shadow:0 8px 30px #0001;width:360px}
  .badge{background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:700}
  table{width:100%;margin:16px 0;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #eee}td:last-child{text-align:right}
  button{width:100%;padding:14px;border:0;border-radius:10px;background:#4f46e5;color:#fff;font-size:16px;font-weight:700;cursor:pointer}
  a{display:block;text-align:center;margin-top:12px;color:#666}</style></head><body><form class="card" method="post">
  <span class="badge">TEST MODE · no real money</span><h2>MockPay</h2><table>${rows}</table>
  <p><strong>Total ${formatCents(session.amountCents)}</strong></p>
  <button type="submit">Pay ${formatCents(session.amountCents)}</button><a href="${escapeHtml(session.cancelUrl)}">Cancel</a></form></body></html>`);
});

router.post('/checkout/:sessionId', async (req, res) => {
  const session = sessions.get(req.params.sessionId);
  if (!session) return res.status(404).send('Checkout session not found or expired.');
  session.status = 'complete';
  await sendWebhook(
    `${process.env.SERVER_URL || 'http://localhost:4000'}/api/webhooks/payments`,
    { id: randomId('evt'), type: 'checkout.session.completed', data: { object: { id: session.id, metadata: session.metadata, amount_total: session.amountCents } } },
    { secret: process.env.MOCKPAY_WEBHOOK_SECRET, header: 'x-mockpay-signature' },
  );
  res.redirect(session.successUrl.replace('{CHECKOUT_SESSION_ID}', session.id));
});

export default router;
