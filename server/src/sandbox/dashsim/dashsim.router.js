import 'dotenv/config';
import express from 'express';
import { z } from 'zod';
import { haversineMiles, interpolate } from '@codesquad/shared';
import { requireKey } from '../requireKey.js';
import { randomId, sendWebhook } from '../../utils/signing.js';

// ===================================================================
// DashSim: a pretend last-mile delivery company (think DoorDash Drive).
// Quotes a fee + ETA, assigns a driver, moves the driver on a timer,
// and sends signed webhooks as the delivery changes status.
// State lives in memory: restart the server and deliveries are gone (it's a sandbox).
// ===================================================================
const router = express.Router();
router.use(requireKey('x-dashsim-key', 'DASHSIM_API_KEY'));

const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });
const quotes = new Map();
const deliveries = new Map();
const DRIVERS = [
  { name: 'Keisha', vehicle: 'Red Honda Civic' },
  { name: 'Tomasz', vehicle: 'Blue e-bike' },
  { name: 'Marcus', vehicle: 'Silver Prius' },
  { name: 'Ana', vehicle: 'Green scooter' },
];

function priceFor(pickup, dropoff) {
  const miles = haversineMiles(pickup, dropoff);
  return {
    distanceMiles: Number(miles.toFixed(2)),
    feeCents: 299 + Math.round(miles * 99), // $2.99 base + $0.99 a mile
    etaMinutes: Math.round(8 + miles * 4),
  };
}

// POST /v1/quotes  { pickup: {lat,lng}, dropoff: {lat,lng} }
router.post('/quotes', (req, res) => {
  const parsed = z.object({ pickup: point, dropoff: point }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'pickup and dropoff need lat and lng', details: parsed.error.flatten() });
  const { pickup, dropoff } = parsed.data;
  const quote = { id: randomId('qte'), pickup, dropoff, ...priceFor(pickup, dropoff), expiresAt: new Date(Date.now() + 10 * 60_000).toISOString() };
  quotes.set(quote.id, quote);
  res.status(201).json(quote);
});

// POST /v1/deliveries  { quoteId? , pickup, dropoff, externalId, webhookUrl }
router.post('/deliveries', (req, res) => {
  const schema = z.object({ quoteId: z.string().optional(), pickup: point, dropoff: point, externalId: z.string(), webhookUrl: z.string().url() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid delivery request', details: parsed.error.flatten() });
  const { quoteId, pickup, dropoff, externalId, webhookUrl } = parsed.data;
  const quote = quoteId ? quotes.get(quoteId) : null;
  if (quoteId && !quote) return res.status(404).json({ error: 'Quote not found or expired' });

  const driver = { ...DRIVERS[deliveries.size % DRIVERS.length], location: { lat: pickup.lat + 0.012, lng: pickup.lng - 0.012 } };
  const delivery = {
    id: randomId('dlv'),
    externalId,
    status: 'assigned', // assigned -> picked_up -> delivered
    pickup,
    dropoff,
    driver,
    ...priceFor(pickup, dropoff),
    progress: 0,
    webhookUrl,
    createdAt: new Date().toISOString(),
  };
  deliveries.set(delivery.id, delivery);
  startDriving(delivery);
  res.status(201).json(publicView(delivery));
});

// GET /v1/deliveries/:id  -> live status + driver location (FOH-17 polls this through our API)
router.get('/deliveries/:id', (req, res) => {
  const delivery = deliveries.get(req.params.id);
  if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
  res.json(publicView(delivery));
});

function publicView({ webhookUrl, progress, ...rest }) {
  void webhookUrl;
  void progress;
  return rest;
}

// Drive to the restaurant (leg 1), then to the diner (leg 2). 10 ticks per leg.
function startDriving(delivery) {
  const start = { ...delivery.driver.location };
  const timer = setInterval(async () => {
    delivery.progress = Math.min(2, delivery.progress + 0.1);
    if (delivery.progress <= 1) {
      delivery.driver.location = interpolate(start, delivery.pickup, delivery.progress);
    } else {
      delivery.driver.location = interpolate(delivery.pickup, delivery.dropoff, delivery.progress - 1);
    }
    const nextStatus = delivery.progress >= 2 ? 'delivered' : delivery.progress > 1 ? 'picked_up' : 'assigned';
    if (nextStatus !== delivery.status) {
      delivery.status = nextStatus;
      await sendWebhook(
        delivery.webhookUrl,
        { type: 'delivery.updated', eventId: randomId('evt'), delivery: publicView(delivery) },
        { secret: process.env.DASHSIM_WEBHOOK_SECRET, header: 'x-dashsim-signature' },
      );
    }
    if (delivery.status === 'delivered') clearInterval(timer);
  }, Number(process.env.DASHSIM_TICK_MS) || 2000);
  timer.unref(); // don't keep tests or the process alive just for a pretend driver
}

export default router;
