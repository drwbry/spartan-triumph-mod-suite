import Anthropic from '@anthropic-ai/sdk';
import type { SentimentResult } from '../../src/types';

const client = new Anthropic();

const BANNED_KEYWORDS = ['spam', 'ban', 'hate', 'slur', 'doxx', 'harass'];

export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 128,
    system: 'You are a moderation assistant. Respond with JSON only, no markdown.',
    messages: [{
      role: 'user',
      content: `Analyze this Reddit post for toxicity and overall sentiment.
Respond with ONLY valid JSON: {"label":"positive"|"negative"|"neutral","toxicity":0.0-1.0}

Post: "${text.slice(0, 500)}"`,
    }],
  });

  const raw = (response.content[0] as { type: 'text'; text: string }).text.trim();
  const parsed = JSON.parse(raw) as { label: SentimentResult['label']; toxicity: number };

  const lower = text.toLowerCase();
  const flagged_keywords = BANNED_KEYWORDS.filter(kw => lower.includes(kw));

  return { label: parsed.label, toxicity: parsed.toxicity, flagged_keywords };
}
