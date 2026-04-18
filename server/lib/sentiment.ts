import Anthropic from '@anthropic-ai/sdk';
import type { SentimentResult } from '../../src/types';

const BANNED_KEYWORDS = ['spam', 'ban', 'hate', 'slur', 'doxx', 'harass'];
const VALID_LABELS = ['positive', 'negative', 'neutral'] as const;

function getClient() {
  return new Anthropic();
}

export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  const safeText = text.slice(0, 500);
  const response = await getClient().messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 128,
    system: 'You are a moderation assistant. Respond with JSON only, no markdown.',
    messages: [{
      role: 'user',
      content: `Analyze this Reddit post for toxicity and overall sentiment.
Respond with ONLY valid JSON: {"label":"positive"|"negative"|"neutral","toxicity":0.0-1.0}

---
${safeText}`,
    }],
  });

  const raw = (response.content[0] as { type: 'text'; text: string }).text.trim();

  let rawParsed: { label: unknown; toxicity: unknown } = { label: 'neutral', toxicity: 0 };
  try {
    const cleaned = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    rawParsed = JSON.parse(cleaned);
  } catch {
    // Claude returned non-JSON; fall back to neutral/0
  }

  const label = VALID_LABELS.includes(rawParsed.label as SentimentResult['label'])
    ? (rawParsed.label as SentimentResult['label'])
    : 'neutral';
  const toxicity = typeof rawParsed.toxicity === 'number'
    ? Math.min(1, Math.max(0, rawParsed.toxicity))
    : 0;

  const lower = text.toLowerCase();
  const flagged_keywords = BANNED_KEYWORDS.filter(kw => lower.includes(kw));

  return { label, toxicity, flagged_keywords };
}
