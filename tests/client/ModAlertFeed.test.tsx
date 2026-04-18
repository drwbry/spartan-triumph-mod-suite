import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModAlertFeed } from '../../src/components/ModAlertFeed';
import type { Alert } from '../../src/types';

vi.mock('../../src/api/hooks', () => ({
  useAlerts: vi.fn(),
  useModeratePost: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
}));

import { useAlerts } from '../../src/api/hooks';

const toxicAlert: Alert = {
  reason: 'high_toxicity',
  post: {
    id: 'a1', title: 'Toxic post', author: 'baduser', subreddit: 'MSUSpartans',
    url: '', permalink: 'https://reddit.com/r/MSUSpartans/a1',
    score: 5, created_utc: 0,
    sentiment: { label: 'negative', toxicity: 0.95, flagged_keywords: [] },
  },
};

function wrap(ui: React.ReactElement) {
  return render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);
}

describe('ModAlertFeed', () => {
  it('shows "No alerts" when list is empty', () => {
    (useAlerts as ReturnType<typeof vi.fn>).mockReturnValue([]);
    wrap(<ModAlertFeed subreddit="MSUSpartans" />);
    expect(screen.getByText(/No alerts/)).toBeInTheDocument();
  });

  it('renders alert with High Toxicity label', () => {
    (useAlerts as ReturnType<typeof vi.fn>).mockReturnValue([toxicAlert]);
    wrap(<ModAlertFeed subreddit="MSUSpartans" />);
    expect(screen.getByText('High Toxicity')).toBeInTheDocument();
    expect(screen.getByText('Toxic post')).toBeInTheDocument();
  });

  it('shows alert count in header', () => {
    (useAlerts as ReturnType<typeof vi.fn>).mockReturnValue([toxicAlert]);
    wrap(<ModAlertFeed subreddit="MSUSpartans" />);
    expect(screen.getByText(/Mod Alerts \(1\)/)).toBeInTheDocument();
  });
});
