import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

const PAGE = 20;

const dayLabel = (dateKey) => {
  const day = new Date(`${dateKey}T12:00:00`);
  return Number.isNaN(day.getTime()) ? dateKey : format(day, 'EEE, MMM d, yyyy');
};

// Every word the player has finished, newest first, so the page reads as a log
// of the habit rather than a table to study.
export default function EchoHistoryList({ scores }) {
  const [visible, setVisible] = useState(PAGE);

  if (!scores.length) {
    return (
      <div className="rounded-2xl border border-border bg-card px-4 py-8 text-center space-y-3">
        <p className="font-display text-base font-semibold">No words played yet</p>
        <p className="text-xs text-muted-foreground">
          Finish today&apos;s word and it will appear here, along with every one after it.
        </p>
        <Button asChild variant="outline" className="h-10 text-xs">
          <Link to="/no-ugh">Play today&apos;s word</Link>
        </Button>
      </div>
    );
  }

  const rows = scores.slice(0, visible);

  return (
    <section className="space-y-3">
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {rows.map((score) => (
          <div key={score.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{dayLabel(score.dateKey)}</p>
              <p className="text-xs text-muted-foreground">
                {score.puzzleNo ? `#${score.puzzleNo} · ` : ''}
                {String(score.slotKey || '').endsWith('-1') ? 'noon' : 'midnight'} word · {score.tries || 0}{' '}
                {score.tries === 1 ? 'try' : 'tries'}
                {score.hintLevel > 0
                  ? ` · ${score.hintLevel} hint${score.hintLevel === 1 ? '' : 's'}`
                  : ''}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className={`text-sm font-semibold ${score.solved ? 'text-success' : 'text-muted-foreground'}`}>
                {score.solved ? `+${Number(score.points) || 0}` : '0'}
              </p>
              <p className="text-[11px] text-muted-foreground">{score.solved ? 'Solved' : 'Missed'}</p>
            </div>
          </div>
        ))}
      </div>
      {scores.length > visible && (
        <Button
          variant="outline"
          onClick={() => setVisible((v) => v + PAGE)}
          className="h-10 w-full text-xs"
        >
          Show older words
        </Button>
      )}
    </section>
  );
}