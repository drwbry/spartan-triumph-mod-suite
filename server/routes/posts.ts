import { Router } from 'express';
import pLimit from 'p-limit';
import { getRedditClient } from '../lib/reddit';
import { analyzeSentiment } from '../lib/sentiment';
import type { RedditPost, SentimentResult } from '../../src/types';
import type { SessionData } from '../types/session';

const router = Router();
const SUBREDDIT_RE = /^[a-zA-Z0-9_]{2,21}$/;
const POST_ID_RE = /^[a-z0-9]{4,10}$/;

const sentimentCache = new Map<string, { result: SentimentResult; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60_000;
const limit = pLimit(5);

router.get('/posts/:subreddit', async (req, res) => {
  if (!SUBREDDIT_RE.test(req.params.subreddit)) {
    return res.status(400).json({ error: 'Invalid subreddit name' });
  }

  const { accessToken } = req.session as typeof req.session & SessionData;
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const r = getRedditClient(accessToken);
    const listing = await r.getSubreddit(req.params.subreddit).getNew({ limit: 25 });

    const settled = await Promise.allSettled(
      (listing as any[]).map(post =>
        limit(async () => {
          const text = `${post.title} ${post.selftext || ''}`.trim();

          let sentiment: SentimentResult | undefined;
          const cached = sentimentCache.get(post.id);
          if (cached && cached.expiresAt > Date.now()) {
            sentiment = cached.result;
          } else {
            try {
              const result = await analyzeSentiment(text);
              sentimentCache.set(post.id, { result, expiresAt: Date.now() + CACHE_TTL_MS });
              sentiment = result;
            } catch {
              // Leave sentiment undefined — frontend handles missing sentiment gracefully
            }
          }

          return {
            id: post.id,
            title: post.title,
            author: post.author.name,
            subreddit: post.subreddit.display_name,
            url: post.url,
            permalink: `https://reddit.com${post.permalink}`,
            score: post.score,
            created_utc: post.created_utc,
            body: post.selftext || undefined,
            sentiment,
          } satisfies RedditPost;
        })
      )
    );

    const posts = settled
      .filter((r): r is PromiseFulfilledResult<RedditPost> => r.status === 'fulfilled')
      .map(r => r.value);

    res.json({ posts });
  } catch {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

router.post('/moderate/:subreddit/:postId', async (req, res) => {
  if (!SUBREDDIT_RE.test(req.params.subreddit) || !POST_ID_RE.test(req.params.postId)) {
    return res.status(400).json({ error: 'Invalid parameters' });
  }

  const { action } = req.body as { action: string };
  if (action !== 'approve' && action !== 'remove') {
    return res.status(400).json({ error: 'Invalid action' });
  }

  const { accessToken } = req.session as typeof req.session & SessionData;
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const r = getRedditClient(accessToken);
    const sub = r.getSubmission(req.params.postId);
    if (action === 'approve') await sub.approve();
    else await sub.remove();
    res.json({ ok: true, action });
  } catch {
    res.status(500).json({ error: 'Mod action failed' });
  }
});

export default router;
