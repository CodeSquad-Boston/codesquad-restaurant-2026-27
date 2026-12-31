import 'dotenv/config';
import { pipeline } from '@huggingface/transformers';

// Local, free embeddings with transformers.js (the "Xenova" models from the RAG unit).
// The first run downloads the model (~25 MB) and caches it. 384 numbers per text.
let extractorPromise;

export async function embed(texts) {
  extractorPromise ??= pipeline('feature-extraction', process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2');
  const extractor = await extractorPromise;
  const output = await extractor(Array.isArray(texts) ? texts : [texts], { pooling: 'mean', normalize: true });
  return output.tolist(); // number[][]
}

/** How similar are two vectors? 1 = same direction, 0 = unrelated. (Vectors are normalized, so this is a dot product.) */
export function cosineSimilarity(a, b) {
  let dot = 0;
  for (let i = 0; i < a.length; i += 1) dot += a[i] * b[i];
  return dot;
}
