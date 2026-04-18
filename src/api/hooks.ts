import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { RedditPost, Alert, ModAction } from '../types';

interface PostsResponse { posts: RedditPost[] }

export function useAuthStatus() {
  return useQuery<{ authenticated: boolean }>({
    queryKey: ['auth'],
    queryFn: () => apiClient.get<{ authenticated: boolean }>('/auth/status').then(r => r.data),
    staleTime: 30_000,
  });
}

export function usePosts(subreddit: string) {
  return useQuery<PostsResponse>({
    queryKey: ['posts', subreddit],
    queryFn: () => apiClient.get<PostsResponse>(`/api/posts/${subreddit}`).then(r => r.data),
    refetchInterval: 60_000,
    enabled: !!subreddit,
  });
}

export function useAlerts(subreddit: string): Alert[] {
  const { data } = usePosts(subreddit);
  return (data?.posts ?? [])
    .filter(p => (p.sentiment?.toxicity ?? 0) > 0.7 || (p.sentiment?.flagged_keywords?.length ?? 0) > 0)
    .map(p => ({
      post: p,
      reason: (p.sentiment?.toxicity ?? 0) > 0.7 ? 'high_toxicity' : 'keyword_match',
    })) as Alert[];
}

export function useModeratePost(subreddit: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, action }: { postId: string; action: ModAction }) =>
      apiClient.post(`/api/moderate/${subreddit}/${postId}`, { action }).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts', subreddit] }),
  });
}
