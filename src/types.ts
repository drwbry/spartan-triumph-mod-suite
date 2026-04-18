export interface SentimentResult {
  label: 'positive' | 'negative' | 'neutral';
  /** Float in [0.0, 1.0]. Values outside this range break the toxicity bar in PostCard. */
  toxicity: number;
  flagged_keywords: string[];
}

export interface RedditPost {
  id: string;
  title: string;
  author: string;
  subreddit: string;
  url: string;
  permalink: string;
  score: number;
  created_utc: number;
  body?: string;
  sentiment?: SentimentResult;
}

export type ModAction = 'approve' | 'remove';

export interface Alert {
  post: RedditPost;
  reason: 'high_toxicity' | 'keyword_match';
}
