import 'dotenv/config';
import { z } from 'zod';
import { menuItems, restaurants } from '@codesquad/shared/seed-data';
import { formatCents } from '@codesquad/shared';
import { MemoryVectorStore } from './memoryVectorStore.js';
import { getChatModel } from './llm.js';

// ===================================================================
// FOH-10 · Menu Concierge (RAG). Run: npm run agent:concierge -w server -- "something spicy under $15, no nuts"
// Retrieval is wired up for you. Your job is the parts marked TODO.
// ===================================================================
const questionSchema = z.string().trim().min(3, 'Ask a real question').max(300, 'Keep it under 300 characters');

// Turn each dish into one searchable sentence. Better text in = better matches out.
function toDocument(item) {
  const restaurant = restaurants.find((r) => r.slug === item.restaurant);
  return {
    text: `${item.name} at ${restaurant.name} (${restaurant.cuisine}, ${restaurant.neighborhood}). ${item.description} Tags: ${item.tags.join(', ') || 'none'}. Price ${formatCents(item.priceCents)}.`,
    metadata: { name: item.name, restaurant: restaurant.name, priceCents: item.priceCents, tags: item.tags },
  };
}

export async function askConcierge(question) {
  const parsed = questionSchema.safeParse(question); // safeParse BEFORE any AI call
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);

  const store = new MemoryVectorStore();
  await store.addDocuments(menuItems.map(toDocument));
  const matches = await store.search(parsed.data, 5);

  // TODO(FOH-10): Retrieval alone can't do math or rules. Filter `matches` so that:
  //   - a price limit in the question ("under $15") is respected
  //   - a dish whose tags conflict with the request ("no nuts" vs contains-nuts) is NEVER suggested
  //   Do it in code, not in the prompt: code is a guarantee, a prompt is a suggestion.
  const safeMatches = matches;

  const context = safeMatches.map((m, i) => `${i + 1}. ${m.text}`).join('\n');
  const model = getChatModel();
  // TODO(FOH-10): write a system prompt. Rules to include: only recommend dishes from CONTEXT,
  //   always name the dish, restaurant and price, say so honestly when nothing fits.
  const response = await model.invoke([
    ['system', 'You are a helpful food concierge.'],
    ['human', `CONTEXT:\n${context}\n\nQUESTION: ${parsed.data}`],
  ]);
  return { answer: response.content, items: safeMatches.map((m) => m.metadata) };
}

// Run from the command line
if (import.meta.url === `file://${process.argv[1]}`) {
  const question = process.argv.slice(2).join(' ') || 'Something spicy under $15 with no nuts';
  console.log(`\n🧑 ${question}\n`);
  const { answer, items } = await askConcierge(question);
  console.log(`🤖 ${typeof answer === 'string' ? answer : JSON.stringify(answer)}\n`);
  console.table(items.map((i) => ({ dish: i.name, restaurant: i.restaurant, price: formatCents(i.priceCents) })));
}
