import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('../../server/lib/reddit', () => ({
  getRedditClient: vi.fn().mockReturnValue({
    getSubreddit: vi.fn().mockReturnValue({
      getNew: vi.fn().mockResolvedValue([
        {
          id: 'abc123',
          title: 'Go Spartans!',
          author: { name: 'user1' },
          subreddit: { display_name: 'MSUSpartans' },
          url: 'https://reddit.com/r/MSUSpartans/abc',
          permalink: '/r/MSUSpartans/comments/abc',
          score: 42,
          created_utc: 1700000000,
          selftext: '',
        },
      ]),
    }),
    getSubmission: vi.fn().mockReturnValue({
      approve: vi.fn().mockResolvedValue(undefined),
      remove: vi.fn().mockResolvedValue(undefined),
    }),
  }),
}));

vi.mock('../../server/lib/sentiment', () => ({
  analyzeSentiment: vi.fn().mockResolvedValue({
    label: 'positive',
    toxicity: 0.1,
    flagged_keywords: [],
  }),
}));

import request from 'supertest';
import app from '../../server/index';

beforeEach(() => vi.clearAllMocks());

describe('GET /api/posts/:subreddit', () => {
  it('returns 401 when not authenticated', async () => {
    const res = await request(app).get('/api/posts/MSUSpartans');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/moderate/:subreddit/:postId', () => {
  it('returns 400 for invalid action', async () => {
    const res = await request(app)
      .post('/api/moderate/MSUSpartans/abc123')
      .send({ action: 'delete' });
    expect(res.status).toBe(400);
  });
});
