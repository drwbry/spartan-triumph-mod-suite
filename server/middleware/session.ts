import session from 'express-session';

const secret = process.env.SESSION_SECRET;
if (!secret && process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test') {
  throw new Error('SESSION_SECRET env var is required in non-development environments');
}

export const sessionMiddleware = session({
  secret: secret || 'dev-secret-local-only',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
});
