import 'dotenv/config';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

// These tests need no database: they hit the health check and the sandbox vendors.
// Run: npm test -w server
let server;
let base;
before(async () => {
  process.env.ALLOW_DEV_USER = 'false';
  process.env.DASHSIM_API_KEY = 'test-dash';
  process.env.FRESHCO_API_KEY = 'test-fresh';
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('health check answers', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});

test('DashSim rejects a missing API key', async () => {
  const res = await fetch(`${base}/sandbox/dashsim/v1/quotes`, { method: 'POST' });
  assert.equal(res.status, 401);
});

test('DashSim quotes a Bridgeport to Pilsen delivery', async () => {
  const res = await fetch(`${base}/sandbox/dashsim/v1/quotes`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-dashsim-key': 'test-dash' },
    body: JSON.stringify({ pickup: { lat: 41.8366, lng: -87.6462 }, dropoff: { lat: 41.8574, lng: -87.6603 } }),
  });
  const quote = await res.json();
  assert.equal(res.status, 201);
  assert.ok(quote.feeCents > 299 && quote.etaMinutes > 8, JSON.stringify(quote));
});

test('FreshCo catalog lists supplies', async () => {
  const res = await fetch(`${base}/sandbox/freshco/v1/catalog`, { headers: { 'x-freshco-key': 'test-fresh' } });
  const { items } = await res.json();
  assert.ok(items.length > 50);
});

test('unbuilt routes point to their story', async () => {
  const res = await fetch(`${base}/api/orders`, { method: 'POST' });
  assert.equal(res.status, 501);
  assert.equal((await res.json()).story, 'FOH-14');
});
