# Sandbox vendors

Three pretend companies that run inside our server. Treat them like real third-party APIs: call them over HTTP with their key, verify their webhooks, and don't edit their code to make a feature work. `server/src/services/vendors.js` has ready-made clients.

## DashSim

A last-mile delivery company, like DoorDash Drive. Base URL `/sandbox/dashsim/v1`. Header `x-dashsim-key: $DASHSIM_API_KEY`.

| Call | Body | Answer |
| --- | --- | --- |
| `POST /quotes` | `{ pickup: {lat,lng}, dropoff: {lat,lng} }` | `{ id, feeCents, etaMinutes, distanceMiles, expiresAt }` |
| `POST /deliveries` | `{ quoteId?, pickup, dropoff, externalId, webhookUrl }` | `{ id, status: "assigned", driver: { name, vehicle, location } }` |
| `GET /deliveries/:id` | | live `status` and `driver.location` |

The driver moves every `DASHSIM_TICK_MS` (2 s): about 20 s to the restaurant, 20 s to the diner. Each status change (`assigned → picked_up → delivered`) POSTs `{ type: "delivery.updated", eventId, delivery }` to your `webhookUrl`, signed in `x-dashsim-signature` (HMAC-SHA256 of the raw body with `DASHSIM_WEBHOOK_SECRET`). Use `externalId` for your order id. Fee: $2.99 + $0.99 a mile.

## FreshCo

A food distributor, like Sysco. Base URL `/sandbox/freshco/v1`. Header `x-freshco-key: $FRESHCO_API_KEY`.

| Call | Body | Answer |
| --- | --- | --- |
| `GET /catalog` | | `{ items: [{ sku, name, unit, caseSize, priceCentsPerCase }] }` |
| `POST /orders` | `{ externalId, webhookUrl, lines: [{ sku, cases }] }` | `{ id, status, totalCents, lines }` |
| `POST /orders/:id/pay` | `{ paymentReference }` | `{ status: "confirmed" }` |
| `GET /orders/:id` | | the order |

With `FRESHCO_REQUIRE_PAYMENT=false` (Sprint 6) new orders are `confirmed` at once. BOH-15 sets it to `true`: orders wait in `awaiting_payment` until `/pay`. `FRESHCO_DELIVERY_SECONDS` after confirmation, FreshCo sends `{ type: "order.delivered", eventId, order }` signed in `x-freshco-signature`, **and sends the same event again 2 seconds later**, because real vendors retry. Ignore repeats by `eventId`.

## MockPay

Stripe Checkout's stand-in when `STRIPE_SECRET_KEY` is empty. You never call it directly: `createCheckoutSession()` in `services/payments.service.js` picks Stripe or MockPay for you and returns `{ id, url }`. Send the diner to `url`. They see a test checkout page; "Pay" sends `checkout.session.completed` to `/api/webhooks/payments` (signed in `x-mockpay-signature`) and redirects to your `successUrl`.

**Real Stripe test mode:** paste an `sk_test_...` key into `STRIPE_SECRET_KEY`, run `stripe listen --forward-to localhost:4000/api/webhooks/payments`, put the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`, and pay with card `4242 4242 4242 4242`, any future date, any CVC.
