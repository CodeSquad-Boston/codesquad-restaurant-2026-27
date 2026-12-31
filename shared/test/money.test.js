import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcTotals, formatCents, canTransition } from '../src/index.js';

test('formatCents renders dollars', () => {
  assert.equal(formatCents(1250), '$12.50');
});

test('calcTotals applies Chicago tax after discount, tip on subtotal', () => {
  const t = calcTotals({ lines: [{ priceCents: 1000, qty: 2 }], deliveryFeeCents: 399, tipPercent: 20, discountCents: 500 });
  assert.deepEqual(t, { subtotal: 2000, discount: 500, tax: 154, deliveryFee: 399, tip: 400, total: 2453 });
});

test('a discount can never push the food total below zero', () => {
  assert.equal(calcTotals({ lines: [{ priceCents: 300, qty: 1 }], discountCents: 1000 }).discount, 300);
});

test('order flow only allows listed transitions', () => {
  assert.equal(canTransition('placed', 'cooking'), true);
  assert.equal(canTransition('placed', 'delivered'), false);
});
