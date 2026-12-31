import { inventory, skuFor } from './inventory.js';

// FreshCo is our pretend food distributor (see server/src/sandbox/freshco).
// One catalog line per ingredient name. A "case" is how many units you must buy at once.
const caseSizeByUnit = { lb: 10, oz: 32, each: 24, slice: 40 };
const priceByUnit = { lb: 450, oz: 40, each: 90, slice: 15 }; // cents per unit, before case math

const byName = new Map();
for (const row of inventory) {
  if (byName.has(row.name)) continue;
  const caseSize = caseSizeByUnit[row.unit] ?? 10;
  byName.set(row.name, {
    sku: skuFor(row.name),
    name: row.name,
    unit: row.unit,
    caseSize,
    priceCentsPerCase: (priceByUnit[row.unit] ?? 100) * caseSize,
  });
}
export const supplierCatalog = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
