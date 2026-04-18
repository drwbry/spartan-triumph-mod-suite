import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PostCard } from '../../src/components/PostCard';
import type { RedditPost } from '../../src/types';

vi.mock('../../src/api/hooks', () => ({
  useModeratePost: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
}));

const base: RedditPost = {
  id: 'p1',
  title: 'Test Post Title',
  author: 'testuser',
  subreddit: 'MSUSpartans',
  url: 'https://reddit.com',
  permalink: 'https://reddit.com/r/MSUSpartans/p1',
  score: 99,
  created_utc: 1700000000,
};

function wrap(ui: React.ReactElement) {
  return render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
}

describe('PostCard', () => {
  it('renders post title and author', () => {
    wrap(<PostCard post={base} subreddit="MSUSpartans" />);
    expect(screen.getByText('Test Post Title')).toBeInTheDocument();
    expect(screen.getByText(/u\/testuser/)).toBeInTheDocument();
  });

  it('shows sentiment badge when sentiment is present', () => {
    const post = { ...base, sentiment: { label: 'negative' as const, toxicity: 0.8, flagged_keywords: [] } };
    wrap(<PostCard post={post} subreddit="MSUSpartans" />);
    expect(screen.getByText('negative')).toBeInTheDocument();
  });

  it('shows flagged keywords when present', () => {
    const post = { ...base, sentiment: { label: 'negative' as const, toxicity: 0.5, flagged_keywords: ['spam'] } };
    wrap(<PostCard post={post} subreddit="MSUSpartans" />);
    expect(screen.getByText(/spam/)).toBeInTheDocument();
  });
});
