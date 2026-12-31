import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { attachUser } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errors.js';

import authRoutes from './routes/auth.routes.js';
import restaurantRoutes from './routes/restaurants.routes.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/orders.routes.js';
import kitchenRoutes from './routes/kitchen.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import purchaseOrderRoutes from './routes/purchaseOrders.routes.js';
import paymentRoutes from './routes/payments.routes.js';
import webhookRoutes from './routes/webhooks.routes.js';
import rewardRoutes from './routes/rewards.routes.js';
import photoRoutes from './routes/photos.routes.js';
import agentRoutes from './routes/agents.routes.js';

import dashsim from './sandbox/dashsim/dashsim.router.js';
import freshco from './sandbox/freshco/freshco.router.js';
import mockpay from './sandbox/mockpay/mockpay.router.js';

const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

// createApp() builds the app without starting it, so tests can use it too.
export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  // Webhooks need the RAW body to verify signatures, so they're mounted BEFORE express.json().
  app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false })); // MockPay's checkout form posts a form
  app.use('/uploads', express.static(uploadsDir)); // RWD-10 saves meal photos here

  app.get('/api/health', (req, res) => res.json({ ok: true, service: 'codesquad-restaurant', time: new Date().toISOString() }));

  // Who is calling? Sets req.user when there's a valid token (or the dev user, until PLT-05).
  app.use('/api', attachUser);

  // ----- Our API (see docs/API.md for who owns what) -----
  app.use('/api/auth', authRoutes); // PLT
  app.use('/api/restaurants', restaurantRoutes); // FOH (+ RWD gallery)
  app.use('/api/menu', menuRoutes); // BOH
  app.use('/api/orders', orderRoutes); // FOH
  app.use('/api/kitchen', kitchenRoutes); // BOH
  app.use('/api/inventory', inventoryRoutes); // BOH
  app.use('/api/purchase-orders', purchaseOrderRoutes); // BOH
  app.use('/api/payments', paymentRoutes); // FOH
  app.use('/api/rewards', rewardRoutes); // RWD
  app.use('/api/photos', photoRoutes); // RWD
  app.use('/api/agents', agentRoutes); // all three squads

  // ----- Sandbox "third-party" vendors. Treat these like someone else's API: don't edit them for features. -----
  app.use('/sandbox/dashsim/v1', dashsim);
  app.use('/sandbox/freshco/v1', freshco);
  app.use('/sandbox/mockpay', mockpay);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
