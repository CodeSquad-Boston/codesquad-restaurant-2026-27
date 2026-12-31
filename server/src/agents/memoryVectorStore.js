import 'dotenv/config';
import { embed, cosineSimilarity } from './embeddings.js';

/**
 * The smallest possible vector store, so you can SEE what RAG retrieval is:
 * embed every document once, embed the question, return the closest documents.
 * Sprint 4 uses this. Sprint 7 (FOH-18) swaps it for MongoDB Atlas Vector Search.
 */
export class MemoryVectorStore {
  constructor() {
    this.docs = []; // [{ text, metadata, vector }]
  }

  async addDocuments(docs) {
    const vectors = await embed(docs.map((d) => d.text));
    docs.forEach((doc, i) => this.docs.push({ ...doc, vector: vectors[i] }));
  }

  async search(query, k = 5) {
    const [queryVector] = await embed(query);
    return this.docs
      .map((doc) => ({ ...doc, score: cosineSimilarity(queryVector, doc.vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
}
