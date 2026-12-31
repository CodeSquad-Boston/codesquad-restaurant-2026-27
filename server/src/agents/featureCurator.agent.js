import 'dotenv/config';
import { z } from 'zod';
import { samplePhotos } from '@codesquad/shared/seed-data';
import { getChatModel } from './llm.js';

// ===================================================================
// RWD-07 · Feature Curator (structured output). Run: npm run agent:curator -w server
// Instead of free text, the model must return data that matches a zod schema,
// so the manager's screen (R5) can render it without guessing.
// ===================================================================

// TODO(RWD-07): finish the schema. Each suggestion needs: photoIndex, score (1-10), reason, promoBlurb.
//   Also return `flagged`: photos that are off-topic or inappropriate, with a reason, NOT ranked.
const CuratorResult = z.object({
  suggestions: z.array(z.object({ photoIndex: z.number().int() })).max(3),
});

export async function curate(restaurantSlug = 'halsted-smokehouse') {
  const pending = samplePhotos.filter((p) => p.restaurant === restaurantSlug && p.status === 'pending');
  const list = pending.map((p, i) => `${i}. dish="${p.dish}" caption="${p.caption}"`).join('\n');

  const model = getChatModel().withStructuredOutput(CuratorResult, { name: 'curator_result' });
  const result = await model.invoke([
    ['system', 'You help a restaurant manager choose diner photos to feature. TODO(RWD-07): write the rules.'],
    ['human', `Pending photos:\n${list}`],
  ]);

  // The model's output is untrusted input too: validate before anything is shown or saved.
  const checked = CuratorResult.safeParse(result);
  if (!checked.success) throw new Error('Curator returned something unexpected');
  return { pending, ...checked.data };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.dir(await curate(), { depth: 5 });
}
