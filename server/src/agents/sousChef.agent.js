import 'dotenv/config';
import { z } from 'zod';
import { createAgent, tool } from 'langchain';
import { inventory, sampleOrders, supplierCatalog } from '@codesquad/shared/seed-data';
import { getChatModel } from './llm.js';

// ===================================================================
// BOH-09 · Sous-Chef (tool-calling agent). Run: npm run agent:sous-chef -w server
// The agent decides WHICH tools to call. The tools decide WHAT is true.
// Golden rule: it can only DRAFT a purchase order. A human approves it (BOH-18).
// Sprint 4 tools read seed data. Sprint 7 swaps them to Mongo queries.
// ===================================================================
const RESTAURANT = 'halsted-smokehouse';

const getLowStock = tool(
  async () => {
    const low = inventory.filter((i) => i.restaurant === RESTAURANT && i.onHand < i.parLevel);
    return JSON.stringify(low.map(({ name, unit, onHand, parLevel, supplierSku }) => ({ name, unit, onHand, parLevel, supplierSku })));
  },
  { name: 'getLowStock', description: 'List ingredients at or below par level in this kitchen.', schema: z.object({}) },
);

const getRecentDemand = tool(
  async () => {
    // TODO(BOH-09): add up how much of each ingredient the recent orders used.
    //   Hint: sampleOrders -> lines -> menu item recipe (menuItems[].ingredients) x qty
    void sampleOrders;
    return JSON.stringify({ note: 'not implemented yet' });
  },
  { name: 'getRecentDemand', description: 'How much of each ingredient recent orders used.', schema: z.object({}) },
);

const draftPurchaseOrder = tool(
  async ({ lines }) => {
    // TODO(BOH-09): look up each sku in supplierCatalog, compute the total in cents,
    //   and RETURN a draft. Never call FreshCo here. Never pay. Drafts only.
    void supplierCatalog;
    return JSON.stringify({ status: 'draft', lines });
  },
  {
    name: 'draftPurchaseOrder',
    description: 'Draft (do not place) a supplier order. A manager must approve it.',
    schema: z.object({ lines: z.array(z.object({ sku: z.string(), cases: z.number().int().min(1).max(20), reason: z.string() })).min(1) }),
  },
);

export function buildSousChef() {
  return createAgent({
    model: getChatModel(),
    tools: [getLowStock, getRecentDemand, draftPurchaseOrder],
    // TODO(BOH-09): improve this prompt. Say what a good reorder looks like (par x 2 - onHand, whole cases).
    systemPrompt: 'You are a sous-chef managing inventory. Use your tools. You may only draft orders, never place them.',
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const agent = buildSousChef();
  const result = await agent.invoke({ messages: [{ role: 'user', content: 'What are we low on, and what should I reorder for the weekend?' }] });
  console.log(result.messages.at(-1).content);
}
