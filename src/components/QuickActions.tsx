import { Check, Trash2, ExternalLink } from 'lucide-react';
import { useModeratePost } from '../api/hooks';

interface Props {
  postId: string;
  permalink: string;
  subreddit: string;
}

export function QuickActions({ postId, permalink, subreddit }: Props) {
  const { mutate, isPending } = useModeratePost(subreddit);

  return (
    <div className="flex items-center gap-2 pt-1">
      <button
        disabled={isPending}
        onClick={() => mutate({ postId, action: 'approve' })}
        className="flex items-center gap-1 text-xs px-2 py-1 rounded border border-emerald-300 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 transition-colors"
      >
        <Check size={11} />
        Approve
      </button>
      <button
        disabled={isPending}
        onClick={() => mutate({ postId, action: 'remove' })}
        className="flex items-center gap-1 text-xs px-2 py-1 rounded border border-red-300 text-red-700 hover:bg-red-50 disabled:opacity-40 transition-colors"
      >
        <Trash2 size={11} />
        Remove
      </button>
      <a
        href={permalink}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center gap-1 text-xs px-2 py-1 rounded border border-zinc-300 text-zinc-600 hover:bg-zinc-50 transition-colors${isPending ? ' pointer-events-none opacity-40' : ''}`}
      >
        <ExternalLink size={11} />
        Open
      </a>
    </div>
  );
}
