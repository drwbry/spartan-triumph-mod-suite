import { usePosts } from '../api/hooks';
import { PostCard } from './PostCard';

interface Props { subreddit: string }

export function SentimentFeed({ subreddit }: Props) {
  const { data, isPending, isError } = usePosts(subreddit);

  if (isPending) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="border border-zinc-100 rounded-lg p-4 animate-pulse bg-zinc-50 h-24" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <p className="text-sm text-red-500 py-4">Failed to load posts. Check your Reddit connection.</p>;
  }

  return (
    <div className="space-y-3">
      {(data?.posts ?? []).map(post => (
        <PostCard key={post.id} post={post} subreddit={subreddit} />
      ))}
    </div>
  );
}
