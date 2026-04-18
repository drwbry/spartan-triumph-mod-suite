import type { RedditPost } from '../types';
import { QuickActions } from './QuickActions';

const BADGE: Record<'positive' | 'negative' | 'neutral', string> = {
  positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  negative: 'bg-red-50 text-red-700 border-red-200',
  neutral: 'bg-zinc-100 text-zinc-600 border-zinc-200',
};

interface Props {
  post: RedditPost;
  subreddit: string;
}

export function PostCard({ post, subreddit }: Props) {
  const label = post.sentiment?.label ?? 'neutral';

  return (
    <article className="border border-zinc-200 rounded-lg p-4 space-y-2 bg-white">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-medium leading-snug line-clamp-2">{post.title}</h3>
          <p className="text-xs text-zinc-400">u/{post.author} · {post.score} pts</p>
        </div>
        {post.sentiment && (
          <span className={`shrink-0 text-xs font-medium px-1.5 py-0.5 rounded border ${BADGE[label]}`}>
            {label}
          </span>
        )}
      </div>

      {post.sentiment?.toxicity !== undefined && (
        <div className="space-y-0.5">
          <div className="h-1 w-full bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-400 rounded-full transition-all"
              style={{ width: `${post.sentiment.toxicity * 100}%` }}
            />
          </div>
        </div>
      )}

      {(post.sentiment?.flagged_keywords?.length ?? 0) > 0 && (
        <p className="text-xs text-red-600 font-medium">
          Flagged: {post.sentiment?.flagged_keywords?.join(', ')}
        </p>
      )}

      <QuickActions postId={post.id} permalink={post.permalink} subreddit={subreddit} />
    </article>
  );
}
