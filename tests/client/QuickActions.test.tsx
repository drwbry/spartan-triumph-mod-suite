import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { QuickActions } from '../../src/components/QuickActions';

vi.mock('../../src/api/hooks', () => ({
  useModeratePost: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
  })),
}));

import { useModeratePost } from '../../src/api/hooks';

function wrap(ui: React.ReactElement) {
  const qc = new QueryClient();
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('QuickActions', () => {
  it('renders Approve, Remove, and Open buttons', () => {
    wrap(<QuickActions postId="abc" permalink="https://reddit.com/r/t/abc" subreddit="MSUSpartans" />);
    expect(screen.getByText('Approve')).toBeInTheDocument();
    expect(screen.getByText('Remove')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
  });

  it('calls mutate with approve when Approve clicked', async () => {
    const mockMutate = vi.fn();
    (useModeratePost as ReturnType<typeof vi.fn>).mockReturnValue({ mutate: mockMutate, isPending: false });
    wrap(<QuickActions postId="abc" permalink="https://reddit.com/r/t/abc" subreddit="MSUSpartans" />);

    await userEvent.click(screen.getByText('Approve'));
    expect(mockMutate).toHaveBeenCalledWith({ postId: 'abc', action: 'approve' });
  });

  it('disables buttons when isPending', () => {
    (useModeratePost as ReturnType<typeof vi.fn>).mockReturnValue({ mutate: vi.fn(), isPending: true });
    wrap(<QuickActions postId="abc" permalink="https://reddit.com/r/t/abc" subreddit="MSUSpartans" />);

    expect(screen.getByText('Approve').closest('button')).toBeDisabled();
    expect(screen.getByText('Remove').closest('button')).toBeDisabled();
  });
});
