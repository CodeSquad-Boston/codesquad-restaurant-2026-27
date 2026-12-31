import { TAX_RATE_BPS } from './constants.js';

// RULE: money is ALWAYS an integer number of cents. 1250 means $12.50.
// 0.1 + 0.2 !== 0.3 in JavaScript, and nobody wants to be charged $12.499999.

/** 1250 -> "$12.50" */
export function formatCents(cents) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

/** Sum of price x qty for cart or order lines: [{ priceCents, qty }] */
export function subtotalCents(lines) {
  return lines.reduce((sum, line) => sum + line.priceCents * line.qty, 0);
}

/**
 * Everything the cart page (FOH-08) and the order API (FOH-14) need, computed ONE way.
 * The server calls this too, with prices it looked up itself -- never prices from the client.
 */
export function calcTotals({ lines, deliveryFeeCents = 0, tipPercent = 0, discountCents = 0 }) {
  const subtotal = subtotalCents(lines);
  const discount = Math.min(discountCents, subtotal); // a promo can't make food negative
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * TAX_RATE_BPS) / 10000);
  const tip = Math.round((subtotal * tipPercent) / 100);
  const total = taxable + tax + deliveryFeeCents + tip;
  return { subtotal, discount, tax, deliveryFee: deliveryFeeCents, tip, total };
}
