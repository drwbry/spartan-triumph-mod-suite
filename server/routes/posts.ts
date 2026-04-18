import { Router } from 'express';
import { getRedditClient } from '../lib/reddit';
import { analyzeSentiment } from '../lib/sentiment';
import type { RedditPost } from '../../src/types';
import type { SessionData } from '../types/session';

const router = Router();

router.get('/posts/:subreddit', async (req, res) => {
  const { accessToken } = req.session as typeof req.session & SessionData;
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const r = getRedditClient(accessToken);
    const listing = await r.getSubreddit(req.params.subreddit).getNew({ limit: 25 });

    const posts: RedditPost[] = await Promise.all(
      (listing as any[]).map(async (post) => {
        const text = `${post.title} ${post.selftext || ''}`.trim();
        const sentiment = await analyzeSentiment(text);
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
        };
      })
    );

    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

router.post('/moderate/:subreddit/:postId', async (req, res) => {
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
