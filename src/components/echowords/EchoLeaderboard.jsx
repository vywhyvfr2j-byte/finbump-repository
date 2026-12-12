import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, Trophy } from 'lucide-react';
import { puzzleSlot } from '@/lib/echoWords/logic';

// The day's board for the player's groups: everyone in one of their groups who
// has played today's words, ranked by the points those words earned. The names
// are the preferred names the player saved for those connections.
export default function EchoLeaderboard() {
  const [dateKey, setDateKey] = useState(() => puzzleSlot(new Date()).dateKey);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    base44.functions
      .invoke('get-echo-leaderboard', { dateKey })
      .then((res) => {
        if (cancelled) return;
        setEntries(res?.data?.entries || []);
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  // The board is a daily one: when the Eastern puzzle day turns over at midnight it
  // reloads, so a screen left open never shows yesterday's ranking.
  useEffect(() => {
    const id = setInterval(() => {
      const next = puzzleSlot(new Date()).dateKey;
      setDateKey((current) => (current === next ? current : next));
    }, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="px-5 mt-3 space-y-3">
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-primary" />
          <p className="font-display text-sm font-semibold">Your groups today</p>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Points from today&apos;s two words plus your Ugh Mode rounds. The board starts fresh each day at midnight Eastern.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10 text-muted-foreground">
          <Loader2 size={18} className="" />
        </div>
      ) : failed ? (
        <p className="text-xs text-center text-muted-foreground py-8">
          Could not load the leaderboard just now.
        </p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-center text-muted-foreground py-8 leading-relaxed">
          Nobody in your groups has played today yet.
          <br />
          Finish a word and you&apos;ll be first on the board.
        </p>
      ) : (
        <ol className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden">
          {entries.map((entry, i) => (
            <li
              key={entry.userId}
              className={`flex items-center gap-3 px-4 py-3 ${entry.isMe ? 'bg-secondary/25' : ''}`}
            >
              <span className="w-6 shrink-0 text-sm font-semibold text-muted-foreground">{i + 1}</span>
              <span className="flex-1 min-w-0 truncate text-sm font-medium">
                {entry.name}
                {entry.isMe ? ' (you)' : ''}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">{entry.solved} of 2 solved</span>
              <span className="shrink-0 w-10 text-right text-sm font-semibold">{entry.points}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}