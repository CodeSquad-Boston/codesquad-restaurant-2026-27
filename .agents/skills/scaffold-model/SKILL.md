---
name: scaffold-model
description: Database layer for CodeSquad Restaurant. Use when a story needs a new MongoDB collection, a new field, index or virtual on an existing Mongoose model, or new seed records. Creates or edits the model in server/src/models, exports it, adds realistic seed data in shared/src/seed-data and updates docs/API.md.
---

# Scaffold a model (database layer)

Follow AGENTS.md. Models are a **shared contract**: every change here needs a Platform Guild review, so keep it as small as the story allows.

## 1. Check what exists first

Nine models already exist: `User`, `Restaurant`, `MenuItem`, `Order`, `InventoryItem`, `PurchaseOrder`, `Photo`, `PointsEntry`, `Promo` (see `server/src/models/index.js`). Most stories need a **field or index**, not a new model. Read the closest model before proposing anything, and tell the student which one you picked and why.

## 2. Model file shape

Copy the shape of `server/src/models/InventoryItem.js`:

```js
import 'dotenv/config';
import mongoose from 'mongoose';

// <Resource>: one sentence on what a document represents. Story: <ID>.
const <resource>Schema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    // owner fields are set from req.user.userId in the controller, never from the request body
    diner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    priceCents: { type: Number, required: true, min: 0 },          // money: integer cents, name ends in Cents
    status: { type: String, enum: [/* from shared/src/constants.js */], default: '...' },
  },
  { timestamps: true },
);

// Indexes match the queries the routes will run (filter fields first, then sort fields).
<resource>Schema.index({ restaurant: 1, createdAt: -1 });

// Computed values go in virtuals, not stored fields, so they can never be out of date.
// <resource>Schema.virtual('isLate').get(function isLate() { ... });
<resource>Schema.set('toJSON', { virtuals: true });

export const <Resource> = mongoose.model('<Resource>', <resource>Schema);
```

Rules:
- File name is `PascalCase.js`; add one line to `server/src/models/index.js`.
- References use `ObjectId` + `ref`. Enums come from `shared/src/constants.js` so the client uses the same list; add the list there if it's new.
- Money is integer cents (`...Cents`). Percentages use basis points (`...Bps`), like `TAX_RATE_BPS`.
- Add `required`, `min`/`max`, `maxlength` and `enum` so bad data can't be saved even if a route forgets to validate.
- Unguessable codes (promo codes, share tokens) are made with `crypto.randomBytes` in the controller or a static method, never `Math.random`.
- **Learning mode:** write the schema and indexes. Leave a non-trivial virtual, static or instance method as a stub with `// TODO(<ID>): ...` and a hint.

## 3. Seed data

1. Add records to the matching file in `shared/src/seed-data/` (or a new file exported from its `index.js`). Aim for **25–40 realistic records** that use the existing restaurants, dishes and people (Halsted Street Smokehouse, Taquería La Fuerza, `maya@diner.test`...). Include edge cases the acceptance criteria mention: a low item, an empty state, a late order.
2. Reference other records by slug or email in seed data; `server/src/seed/seed.js` turns those into ObjectIds. Add the insert step there, in dependency order.
3. If the client mocks need the data, the mock routes in `client/src/api/mocks.js` read from the same seed files.

## 4. Contract and check

- Add or update the type in `docs/API.md` so other squads see the new field.
- Run `npm test`. If Mongo is available, run `npm run seed` and confirm the count it prints.
- Tell the student which reviewer group the PR needs (Platform Guild) and suggest a commit: `<ID> add <field> to <Model> with seed data`.
