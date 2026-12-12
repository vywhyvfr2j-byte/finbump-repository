import React from 'react';

// The words the player ran out of time on, oldest first. Only the six most
// recent are kept, so the list stays short as the rounds go by.
export default function MissedWordsList({ words }) {
  if (!words || words.length === 0) return null;
  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-3 space-y-2">
      <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
        Missed words · {words.length}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="font-display text-sm font-semibold uppercase tracking-wider rounded-lg bg-muted px-2.5 py-1 text-muted-foreground"
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}