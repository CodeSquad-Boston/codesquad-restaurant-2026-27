import 'dotenv/config';
import { ChatAnthropic } from '@langchain/anthropic';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';

/**
 * One place to choose the chat model, so every agent can run on Claude OR Gemini.
 * Switch with AI_PROVIDER=anthropic|google in server/.env and compare the answers.
 */
export function getChatModel({ temperature = 0.2 } = {}) {
  const provider = process.env.AI_PROVIDER ?? 'anthropic';
  if (provider === 'google') {
    if (!process.env.GOOGLE_API_KEY) throw new Error('GOOGLE_API_KEY is missing from server/.env');
    return new ChatGoogleGenerativeAI({ model: process.env.GOOGLE_MODEL, apiKey: process.env.GOOGLE_API_KEY, temperature });
  }
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is missing from server/.env');
  return new ChatAnthropic({ model: process.env.ANTHROPIC_MODEL, apiKey: process.env.ANTHROPIC_API_KEY, temperature });
}
