import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';

// No Ugh, one tap from Home: the day's word, and the board of how the player's
// groups are doing.
export default function NoUghCard() {
  return (
    <div className="px-5 mt-3">
      <div className="rounded-2xl border border-border px-4 py-3 shadow-card ks-card-tint">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-primary" />
          <p className="font-display text-sm font-semibold flex-1">No Ugh</p>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Today&apos;s word, and how your groups are doing.
        </p>
        <div className="flex gap-2 mt-2.5">
          <Link
            to="/no-ugh"
            className="flex-1 inline-flex items-center justify-center min-h-[2.75rem] rounded-md bg-primary text-primary-foreground text-sm font-medium"
          >
            Play
          </Link>
          <Link
            to="/no-ugh?tab=leaderboard"
            className="flex-1 inline-flex items-center justify-center min-h-[2.75rem] rounded-md border border-border text-sm font-medium"
          >
            Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}