import { AlertTriangle } from 'lucide-react';
import { useAlerts } from '../api/hooks';
import { PostCard } from './PostCard';

interface Props { subreddit: string }

export function ModAlertFeed({ subreddit }: Props) {
  const alerts = useAlerts(subreddit);

  return (
    <aside className="space-y-3">
      <div className="flex items-center gap-2 pb-2 border-b border-zinc-200">
        <AlertTriangle size={14} className="text-amber-500" />
        <h2 className="text-sm font-semibold">Mod Alerts ({alerts.length})</h2>
      </div>

      {alerts.length === 0 ? (
        <p className="text-xs text-zinc-400 py-2">No alerts at this time.</p>
      ) : (
        <div className="space-y-4">
          {alerts.map(({ post, reason }) => (
            <div key={post.id} className="space-y-1.5">
              <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide">
                {reason === 'high_toxicity' ? 'High Toxicity' : 'Keyword Match'}
              </p>
              <PostCard post={post} subreddit={subreddit} />
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
