import Snoowrap from 'snoowrap';

export function getRedditClient(accessToken: string): Snoowrap {
  return new Snoowrap({
    userAgent: 'spartan-triumph-mod-suite/1.0',
    clientId: process.env.REDDIT_CLIENT_ID!,
    clientSecret: process.env.REDDIT_CLIENT_SECRET!,
    accessToken,
  });
}
