import React from 'react';
import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';

// Shown once the puzzle is over: the rating, what the word was, the streak and
// stats, and the emoji result the player can paste to a friend.
export default function EchoResultCard({ won, answer, streak, stats, puzzleNo, score, nextWord, onShare }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-2 shadow-card">
      <p className="font-display text-lg font-semibold">{won ? score : 'Ugh!'}</p>
      <p className="text-sm text-muted-foreground">
        Today&apos;s word was <span className="font-semibold uppercase tracking-wide text-foreground">{answer}</span>
      </p>
      <p className="text-xs text-muted-foreground">
        No Ugh #{puzzleNo} · {streak.count} day{streak.count === 1 ? '' : 's'} in a row ·{' '}
        {stats.solved} of {stats.played} solved
      </p>
      <Button onClick={onShare} variant="outline" className="w-full">
        <Share2 size={14} /> Share your result
      </Button>
      {nextWord && <p className="text-xs text-muted-foreground">{nextWord}</p>}
    </div>
  );
}