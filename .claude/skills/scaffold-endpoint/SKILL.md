---
name: scaffold-endpoint
description: Backend layer for CodeSquad Restaurant. Use when a story builds or changes an Express API route, replaces a notBuiltYet('<ID>') stub, or needs zod validation, auth, a controller or an API test. Follows the restaurants worked example and docs/API.md.
---

# Scaffold an endpoint (backend layer)

Follow AGENTS.md. The pattern to copy is `server/src/routes/restaurants.routes.js` + `server/src/controllers/restaurants.controller.js`. Open both and point the student at them before you start.

## 1. Find the stub and the contract

1. `grep -rn "notBuiltYet('<ID>')" server/src/routes` shows the route(s) this story builds.
2. Find the same row in `docs/API.md`: who may call it, the body or query, what it returns. **The contract wins.** If the story needs a different shape, stop: the student proposes the change to `docs/API.md` in its own small PR and tags the squads it affects.

## 2. Route file

Replace the stub, keep the comment that names the story:

```js
import 'dotenv/config';
import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listInventory } from '../controllers/inventory.controller.js';

const router = Router();

// zod schemas sit next to the route that uses them. Query strings arrive as strings.
const listQuery = z.object({ low: z.enum(['true', 'false']).optional() });

router.get('/', requireRole('manager'), validate(listQuery, 'query'), listInventory); // BOH-12
```

- Order is always **auth → validate → controller**.
- `requireAuth` for any signed-in user, `requireRole('manager')` for kitchen routes. Public routes have neither.
- Body schemas use `.strict()` so unknown keys (like `priceCents` or `diner` from a client) are rejected.
- Ids in params: `z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) })` with `validate(schema, 'params')`.
- The router file must already be mounted in `server/src/app.js`. If it isn't, that's a Platform Guild change: say so.

## 3. Controller file

`server/src/controllers/<resource>.controller.js`, same three steps as the worked example:

```js
import 'dotenv/config';
import { InventoryItem } from '../models/index.js';
import { HttpError } from '../middleware/errors.js';

/** GET /api/inventory?low=true · BOH-12 */
export async function listInventory(req, res) {
  // 1. read validated input
  const { low } = req.validatedQuery;
  // 2. ask the database, scoped to the caller. Never trust an id from the body.
  const filter = { restaurant: req.user.restaurantId };
  // TODO(BOH-12): when low === 'true', only return items below par.
  //   Hint: status is a virtual, so filter with $expr comparing onHand and parLevel.
  const items = await InventoryItem.find(filter).sort({ name: 1 });
  // 3. shape the response
  res.json({ data: items });
}
```

Rules to apply every time:
- Owner and scope come from `req.user` (`userId`, `restaurantId`), never `req.body`.
- Look up anything that costs money on the server (`MenuItem.priceCents`), then use `calcTotals()` from `@codesquad/shared`.
- Missing document → `throw new HttpError(404, ...)`. Wrong owner → 404 too (don't reveal it exists). Illegal status change → 422 (use `canTransition` from `@codesquad/shared`).
- Agent routes return a **draft** for a human to approve. Nothing is sent, paid or published by the agent.
- **Learning mode:** write steps 1 and 3 and the scoped base query. Leave the rule the story is about as `TODO(<ID>)` with a hint.

## 4. Tests

- **API test** (needs Mongo + seed): `e2e/tests/api/<resource>.api.spec.js`, same style as `restaurants.api.spec.js`. One test per acceptance criterion: happy path, validation 400, auth 401/403, not found 404. Kitchen routes can act as a manager with header `x-dev-user: ray@halsted.test` while `ALLOW_DEV_USER=true`, or log in once PLT-05 ships.
- **Unit test** (no DB) for pure logic you moved into `shared/`: `shared/test/<name>.test.js` with `node:test`, like `money.test.js`.
- Write the tests **before** the TODO is filled, so the student watches them go from red to green. Mark tests that need the TODO with a comment, not `test.skip`.

## 5. Finish

- Change the row in `docs/API.md` from 🚧 to ✅.
- Run `npm test` and `npm run test:e2e -- --project=api` if Mongo is up; report results honestly.
- Show how to try it by hand: `curl -s localhost:4000/api/inventory?low=true -H 'x-dev-user: ray@halsted.test' | jq`.
- Suggest a commit: `<ID> add <METHOD> <path>`.
