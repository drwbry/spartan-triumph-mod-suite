import { useState } from 'react';
import { SentimentFeed } from './SentimentFeed';
import { ModAlertFeed } from './ModAlertFeed';

const SUBREDDITS = ['MSUSpartans', 'Triumph'] as const;

export function Dashboard() {
  const [active, setActive] = useState<string>(SUBREDDITS[0]);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      <header className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center gap-6 sticky top-0 z-10">
        <h1 className="font-semibold text-sm tracking-tight text-zinc-900">Mod Suite</h1>
        <nav className="flex gap-1.5">
          {SUBREDDITS.map(sub => (
            <button
              key={sub}
              onClick={() => setActive(sub)}
              className={`text-xs px-3 py-1.5 rounded-md border font-medium transition-colors ${
                active === sub
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:bg-white bg-transparent'
              }`}
            >
              r/{sub}
            </button>
          ))}
        </nav>
      </header>
      <main className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 p-6 max-w-7xl mx-auto">
        <section>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            r/{active} — Latest Posts
          </h2>
          <SentimentFeed subreddit={active} />
        </section>
        <ModAlertFeed subreddit={active} />
      </main>
    </div>
  );
}
