import 'dotenv/config';
import Stripe from 'stripe';
import { randomId, verifySignature } from '../utils/signing.js';

// ===================================================================
// One payments interface, two adapters:
//   - Stripe TEST MODE when STRIPE_SECRET_KEY is set (sk_test_...)
//   - MockPay otherwise, so nobody is blocked waiting on a Stripe account
// FOH-15 and BOH-15 call these functions. They never touch Stripe directly.
// ===================================================================
export const sessions = new Map(); // MockPay's in-memory sessions

const usingStripe = () => Boolean(process.env.STRIPE_SECRET_KEY);
let stripeClient;
const stripe = () => (stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY));

export const paymentsProvider = () => (usingStripe() ? 'stripe' : 'mockpay');

/**
 * Hosted checkout for a diner's order (FOH-15).
 * @param {{ lineItems: {name:string, unitAmountCents:number, qty:number}[], metadata: object, successUrl: string, cancelUrl: string }} input
 *   successUrl may contain {CHECKOUT_SESSION_ID}. Line items must include tax/fees/tip lines so the total matches the order.
 * @returns {Promise<{ id: string, url: string }>}
 */
export async function createCheckoutSession({ lineItems, metadata, successUrl, cancelUrl }) {
  if (usingStripe()) {
    const session = await stripe().checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems.map((l) => ({ quantity: l.qty, price_data: { currency: 'usd', unit_amount: l.unitAmountCents, product_data: { name: l.name } } })),
      metadata,
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
    return { id: session.id, url: session.url };
  }
  const id = randomId('cs_mock');
  const amountCents = lineItems.reduce((sum, l) => sum + l.unitAmountCents * l.qty, 0);
  sessions.set(id, { id, lineItems, metadata, successUrl, cancelUrl, amountCents, status: 'open' });
  return { id, url: `${process.env.SERVER_URL || 'http://localhost:4000'}/sandbox/mockpay/checkout/${id}` };
}

/**
 * Charge for a supplier purchase order (BOH-15). Uses Stripe's test card, so no card numbers touch our code.
 * @returns {Promise<{ id: string, status: 'succeeded' | 'requires_action' | string }>}
 */
export async function chargeSupplierInvoice({ amountCents, description, metadata }) {
  if (usingStripe()) {
    const intent = await stripe().paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      description,
      metadata,
      payment_method: 'pm_card_visa', // Stripe's built-in test card (4242...), test mode only
      confirm: true,
      automatic_payment_methods: { enabled: true, allow_redirects: 'never' },
    });
    return { id: intent.id, status: intent.status };
  }
  return { id: randomId('pi_mock'), status: 'succeeded' };
}

/**
 * Turn a webhook request into a trusted event, or throw if the signature is wrong.
 * Call with the RAW body (a Buffer), which app.js provides on /api/webhooks.
 */
export function parsePaymentWebhook(rawBody, headers) {
  if (headers['stripe-signature']) {
    return stripe().webhooks.constructEvent(rawBody, headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  }
  if (!verifySignature(rawBody, headers['x-mockpay-signature'], process.env.MOCKPAY_WEBHOOK_SECRET)) {
    const err = new Error('Bad webhook signature');
    err.status = 400;
    throw err;
  }
  return JSON.parse(rawBody.toString('utf8'));
}
