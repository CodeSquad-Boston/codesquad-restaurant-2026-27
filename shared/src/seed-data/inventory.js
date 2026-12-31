import { menuItems } from './menuItems.js';

// Inventory is generated from the recipes, so every ingredient a dish uses exists in its kitchen.
// Numbers are deterministic (no Math.random) so every student's seed looks the same.
function stableNumber(text, min, max) {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return min + (hash % (max - min + 1));
}

export const inventory = [];
const seen = new Set();
for (const item of menuItems) {
  for (const { name, unit } of item.ingredients) {
    const key = `${item.restaurant}|${name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const parLevel = stableNumber(name, 10, 40);
    // Roughly 1 in 4 ingredients starts LOW and a couple start OUT, so BOH-03/BOH-07 have something to show.
    const roll = stableNumber(key, 0, 11);
    const onHand = roll === 0 ? 0 : roll <= 3 ? Math.floor(parLevel * 0.4) : parLevel + stableNumber(key + 'x', 0, 20);
    inventory.push({ restaurant: item.restaurant, name, unit, onHand, parLevel, supplierSku: skuFor(name) });
  }
}

export function skuFor(name) {
  return 'FC-' + name.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6) + '-' + stableNumber(name, 100, 999);
}
