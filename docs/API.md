# API contract

**The contract between squads.** Change it in a small PR *before* building, and tag the squads it affects.
All responses are JSON: `{ "data": ... }` on success, `{ "error": "message", "details"?, "story"? }` on failure.
Money is integer cents. Dates are ISO strings.

Status: ✅ built in the starter · 🚧 story to build

## Restaurants & menu (FOH, BOH)

| Method | Path | Who | Body / query | Returns | Story |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/restaurants` | anyone | `?cuisine=&q=&open=true` | `Restaurant[]` with `isOpen` | ✅ list · 🚧 filters FOH-13 |
| GET | `/api/restaurants/:slug` | anyone | | `Restaurant` | ✅ |
| GET | `/api/restaurants/:slug/menu` | anyone | | `MenuItem[]` where `isAvailable` | 🚧 FOH-13 |
| GET | `/api/restaurants/:slug/photos` | anyone | `?status=featured` | `Photo[]` | 🚧 RWD-15 |
| POST | `/api/menu` | manager | `{ name, description, category, priceCents, tags[], photoUrl }` | `MenuItem` | 🚧 BOH-13 |
| PUT | `/api/menu/:id` | manager | same as POST | `MenuItem` | 🚧 BOH-13 |
| PATCH | `/api/menu/:id/availability` | manager | `{ isAvailable }` | `MenuItem` | 🚧 BOH-13 |

## Orders, payments, delivery (FOH)

| Method | Path | Who | Body | Returns | Story |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/orders/quote` | diner | `{ restaurantId, dropoff: {lat,lng} }` | `{ feeCents, etaMinutes, quoteId }` | 🚧 FOH-16 |
| POST | `/api/orders` | diner | `{ restaurantId, lines: [{ menuItemId, qty, options[], notes }], dropoff, tipPercent, quoteId?, promoCode? }` | `Order` (status `pending_payment`) | 🚧 FOH-14 |
| GET | `/api/orders/mine` | diner | | `Order[]` newest first | 🚧 FOH-17 |
| GET | `/api/orders/:id` | the order's diner | | `Order` + `driver: {lat,lng,name}` | 🚧 FOH-17 |
| POST | `/api/payments/checkout` | diner | `{ orderId }` | `{ url }` to redirect to | 🚧 FOH-15 |

`lines[].priceCents` is **never** accepted from the client. The server looks prices up.

## Kitchen (BOH) · manager only, scoped to `req.user.restaurantId`

| Method | Path | Body / query | Returns | Story |
| --- | --- | --- | --- | --- |
| GET | `/api/kitchen/orders` | `?status=placed,cooking` | `Order[]` oldest first | 🚧 BOH-11 |
| PATCH | `/api/kitchen/orders/:id/status` | `{ status }` | `Order` · `422` if not in `ORDER_FLOW` | 🚧 BOH-11 |
| GET | `/api/kitchen/stream` | | SSE: `order.created`, `order.updated` | 🚧 BOH-16 |
| GET | `/api/inventory` | `?low=true` | `InventoryItem[]` with `status` ok/low/out | 🚧 BOH-12 |
| PATCH | `/api/inventory/:id` | `{ onHand?, parLevel? }` | `InventoryItem` | 🚧 BOH-12 |
| GET | `/api/purchase-orders/catalog` | | FreshCo catalog | ✅ |
| POST | `/api/purchase-orders` | `{ lines: [{ sku, cases }] }` | `PurchaseOrder` (status `submitted`) | 🚧 BOH-14 |
| POST | `/api/purchase-orders/:id/pay` | | `PurchaseOrder` (status `paid`) | 🚧 BOH-15 |

## Rewards & photos (RWD)

| Method | Path | Who | Body | Returns | Story |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/rewards/promos` | anyone | | promo catalog | ✅ |
| GET | `/api/rewards/me` | diner | | `{ passport[], badges[], stars }` | 🚧 RWD-09 |
| GET | `/api/rewards/leaderboard` | anyone | `?by=stars\|badges\|photos` | top 10 + me | 🚧 RWD-06 |
| POST | `/api/rewards/redeem` | diner | `{ catalogId }` | `Promo` | 🚧 RWD-12 |
| PUT | `/api/rewards/best-meal` | diner | `{ restaurantId, menuItemId }` | `User.bestMeals` | 🚧 RWD-05 |
| POST | `/api/photos` | diner | multipart `photo`, `restaurantId`, `menuItemId`, `caption` | `Photo` (pending) | 🚧 RWD-10 |
| GET | `/api/kitchen/photos` | manager | `?status=pending` | `Photo[]` | 🚧 RWD-11 |
| PATCH | `/api/photos/:id/feature` | manager | | `Photo` + 50 Stars once | 🚧 RWD-11 |

## Agents

| Method | Path | Who | Body | Returns | Story |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/agents/concierge` | diner | `{ question }` | `{ answer, items[] }` | 🚧 FOH-18 |
| POST | `/api/agents/sous-chef` | manager | `{ message }` | `{ reply, draft: PurchaseOrder }` | 🚧 BOH-18 |
| POST | `/api/agents/curator` | manager | | `{ suggestions[], flagged[] }` | 🚧 RWD-14 |

## Auth (Platform Guild)

| Method | Path | Body | Returns | Story |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | `{ name, email, password }` | `{ token, user }` | 🚧 PLT-05 |
| POST | `/api/auth/login` | `{ email, password }` | `{ token, user }` | 🚧 PLT-05 |
| GET | `/api/auth/me` | | `req.user` or `null` | ✅ |

Send the token as `Authorization: Bearer <token>`. Until PLT-05 ships, requests without a token act as `DEV_USER_EMAIL`. To act as a manager while testing, add the header `x-dev-user: ray@halsted.test`.
