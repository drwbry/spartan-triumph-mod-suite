import { Router } from 'express';
import crypto from 'crypto';
import type { SessionData } from '../types/session';

const router = Router();

const REDDIT_CLIENT_ID = process.env.REDDIT_CLIENT_ID!;
const REDDIT_CLIENT_SECRET = process.env.REDDIT_CLIENT_SECRET!;
const REDIRECT_URI = process.env.REDIRECT_URI || 'http://localhost:5173/auth/callback';

router.get('/login', (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  (req.session as typeof req.session & SessionData).oauthState = state;
  const params = new URLSearchParams({
    client_id: REDDIT_CLIENT_ID,
    response_type: 'code',
    state,
    redirect_uri: REDIRECT_URI,
    duration: 'permanent',
    scope: 'read modposts modflair',
  });
  res.redirect(`https://www.reddit.com/api/v1/authorize?${params}`);
});

router.get('/callback', async (req, res) => {
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect('/login?error=denied');
  }

  const session = req.session as typeof req.session & SessionData;

  if (!state || state !== session.oauthState) {
    return res.status(400).json({ error: 'Invalid state' });
  }
  delete session.oauthState;

  if (!code || typeof code !== 'string') {
    return res.status(400).json({ error: 'Missing code' });
  }

  try {
    const tokenRes = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${REDDIT_CLIENT_ID}:${REDDIT_CLIENT_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    if (!tokenRes.ok) {
      return res.status(502).json({ error: 'Token exchange failed' });
    }

    const tokens = await tokenRes.json() as Record<string, unknown>;
    if (typeof tokens.access_token !== 'string' || !tokens.access_token) {
      return res.status(502).json({ error: (tokens.error as string) ?? 'No access token returned' });
    }

    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ error: 'Session error' });
      const newSession = req.session as typeof req.session & SessionData;
      newSession.accessToken = tokens.access_token as string;
      newSession.refreshToken = typeof tokens.refresh_token === 'string' ? tokens.refresh_token : undefined;
      res.redirect('/');
    });
  } catch {
    res.status(500).json({ error: 'Auth failed' });
  }
});

router.get('/status', (req, res) => {
  const { accessToken } = req.session as typeof req.session & SessionData;
  res.json({ authenticated: !!accessToken });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

export default router;
