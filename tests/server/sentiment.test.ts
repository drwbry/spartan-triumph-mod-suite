import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@anthropic-ai/sdk', () => {
  const mockCreate = vi.fn();
  return {
    default: vi.fn().mockImplementation(function() {
      return { messages: { create: mockCreate } };
    }),
    __mockCreate: mockCreate,
  };
});

import Anthropic from '@anthropic-ai/sdk';
import * as AnthropicMod from '@anthropic-ai/sdk';
import { analyzeSentiment } from '../../server/lib/sentiment';

const mockCreate = (AnthropicMod as any).__mockCreate as ReturnType<typeof vi.fn>;

beforeEach(() => vi.clearAllMocks());

describe('analyzeSentiment', () => {
  it('parses Claude response into SentimentResult', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [{ type: 'text', text: '{"label":"negative","toxicity":0.8}' }],
    });

    const result = await analyzeSentiment('this post is awful');

    expect(result.label).toBe('negative');
    expect(result.toxicity).toBeCloseTo(0.8);
    expect(result.flagged_keywords).toEqual([]);
  });

  it('detects banned keywords', async () => {
    mockCreate.mockResolvedValueOnce({
      content: [{ type: 'text', text: '{"label":"negative","toxicity":0.9}' }],
    });

    const result = await analyzeSentiment('this is spam and hate');

    expect(result.flagged_keywords).toContain('spam');
    expect(result.flagged_keywords).toContain('hate');
  });
});
