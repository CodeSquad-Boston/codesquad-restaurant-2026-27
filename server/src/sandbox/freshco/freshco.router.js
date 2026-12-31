import 'dotenv/config';
import express from 'express';
import { z } from 'zod';
import { supplierCatalog } from '@codesquad/shared/seed-data';
import { requireKey } from '../requireKey.js';
import { randomId, sendWebhook } from '../../utils/signing.js';

// ===================================================================
// FreshCo: a pretend food distributor (think Sysco or US Foods).
// Restaurants browse the catalog, place an order, pay it, and FreshCo
// "delivers" it a few seconds later with a signed webhook.
// ===================================================================
const router = express.Router();
router.use(requireKey('x-freshco-key', 'FRESHCO_API_KEY'));
const orders = new Map();

// GET /v1/catalog -> [{ sku, name, unit, caseSize, priceCentsPerCase }]
router.get('/catalog', (req, res) => res.json({ items: supplierCatalog }));

// POST /v1/orders  { externalId, webhookUrl, lines: [{ sku, cases }] }
router.post('/orders', (req, res) => {
  const schema = z.object({
    externalId: z.string(),
    webhookUrl: z.string().url(),
    lines: z.array(z.object({ sku: z.string(), cases: z.number().int().min(1).max(50) })).min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid order', details: parsed.error.flatten() });

  const lines = [];
  for (const { sku, cases } of parsed.data.lines) {
    const item = supplierCatalog.find((c) => c.sku === sku);
    if (!item) return res.status(422).json({ error: `Unknown SKU ${sku}` });
    lines.push({ sku, name: item.name, unit: item.unit, cases, units: cases * item.caseSize, priceCentsPerCase: item.priceCentsPerCase });
  }
  const order = {
    id: randomId('fco'),
    externalId: parsed.data.externalId,
    webhookUrl: parsed.data.webhookUrl,
    lines,
    totalCents: lines.reduce((sum, l) => sum + l.cases * l.priceCentsPerCase, 0),
    status: process.env.FRESHCO_REQUIRE_PAYMENT === 'true' ? 'awaiting_payment' : 'confirmed',
    createdAt: new Date().toISOString(),
  };
  orders.set(order.id, order);
  if (order.status === 'confirmed') scheduleDelivery(order);
  res.status(201).json(publicView(order));
});

// POST /v1/orders/:id/pay  { paymentReference }  (BOH-15: the Stripe PaymentIntent id)
router.post('/orders/:id/pay', (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status !== 'awaiting_payment') return res.status(409).json({ error: `Order is already ${order.status}` });
  if (!req.body?.paymentReference) return res.status(400).json({ error: 'paymentReference is required' });
  order.status = 'confirmed';
  order.paymentReference = req.body.paymentReference;
  scheduleDelivery(order);
  res.json(publicView(order));
});

router.get('/orders/:id', (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(publicView(order));
});

function publicView({ webhookUrl, ...rest }) {
  void webhookUrl;
  return rest;
}

function scheduleDelivery(order) {
  const ms = (Number(process.env.FRESHCO_DELIVERY_SECONDS) || 15) * 1000;
  const timer = setTimeout(async () => {
    order.status = 'delivered';
    const payload = { type: 'order.delivered', eventId: randomId('evt'), order: publicView(order) };
    const options = { secret: process.env.FRESHCO_WEBHOOK_SECRET, header: 'x-freshco-signature' };
    await sendWebhook(order.webhookUrl, payload, options);
    // Real vendors retry. So does FreshCo: the SAME event arrives twice. BOH-14 must ignore the repeat.
    setTimeout(() => sendWebhook(order.webhookUrl, payload, options), 2000).unref();
  }, ms);
  timer.unref();
}

export default router;
