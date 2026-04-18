import { Router } from 'express';

const router = Router();

interface SessionData {
  accessToken?: string;
  refreshToken?: string;
}

const REDDIT_CLIENT_ID = process.env.REDDIT_CLIENT_ID!;
const REDDIT_CLIENT_SECRET = process.env.REDDIT_CLIENT_SECRET!;
const REDIRECT_URI = process.env.REDIRECT_URI || 'http://localhost:5173/auth/callback';

router.get('/login', (_req, res) => {
  const params = new URLSearchParams({
    client_id: REDDIT_CLIENT_ID,
    response_type: 'code',
    state: 'modsuite',
    redirect_uri: REDIRECT_URI,
    duration: 'permanent',
    scope: 'read modposts modflair',
  });
  res.redirect(`https://www.reddit.com/api/v1/authorize?${params}`);
});

router.get('/callback', async (req, res) => {
  const { code } = req.query;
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
    const tokens = (await tokenRes.json()) as { access_token: string; refresh_token: string };
    (req.session as typeof req.session & SessionData).accessToken = tokens.access_token;
    (req.session as typeof req.session & SessionData).refreshToken = tokens.refresh_token;
    res.redirect('/');
  } catch {
    res.status(500).json({ error: 'Auth failed' });
  }
});

router.get('/status', (req, res) => {
  const { accessToken } = req.session as typeof req.session & SessionData;
  res.json({ authenticated: !!accessToken });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

export default router;
