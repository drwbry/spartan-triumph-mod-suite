export interface SentimentResult {
  label: 'positive' | 'negative' | 'neutral';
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
