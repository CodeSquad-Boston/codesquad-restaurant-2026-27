import 'dotenv/config';
import crypto from 'node:crypto';

// Webhook signatures: the sender signs the raw body with a shared secret, the receiver recomputes it.
// If they match, the webhook really came from the vendor and nobody changed it on the way.
export function sign(rawBody, secret) {
  return crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
}

export function verifySignature(rawBody, signature, secret) {
  if (!signature) return false;
  const expected = Buffer.from(sign(rawBody, secret));
  const received = Buffer.from(String(signature));
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

/** Random id like "dls_9f2c...". crypto.randomBytes, never Math.random, for anything that must be unguessable. */
export const randomId = (prefix, bytes = 8) => `${prefix}_${crypto.randomBytes(bytes).toString('hex')}`;

/** POST a signed JSON webhook. Sandbox vendors use this to call our /api/webhooks routes. */
export async function sendWebhook(url, payload, { secret, header }) {
  const body = JSON.stringify(payload);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', [header]: sign(body, secret) }, body });
    if (!res.ok) console.warn(`[webhook] ${url} answered ${res.status}`);
  } catch (err) {
    console.warn(`[webhook] could not reach ${url}: ${err.message}`);
  }
}
