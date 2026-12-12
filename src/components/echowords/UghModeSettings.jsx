import React from 'react';

// The difficulty ladder for Ugh Mode: a harder round simply gives less time,
// and the speed bonus window shortens with it, so the bonus stays earned rather
// than free. Medium (60 seconds) is the default round.
export const DIFFICULTIES = [
  { key: 'beginner', label: 'Fun Level', seconds: 90, speedWindow: 60 },
  { key: 'medium', label: 'Really Good', seconds: 60, speedWindow: 40 },
  { key: 'expert', label: 'Master', seconds: 45, speedWindow: 30 },
];

const LENGTHS = [4, 5, 6];

// Chosen before a round starts: how long the clock gives, and how long the word
// is. Both stay locked while a word is on the board.
export default function UghModeSettings({ difficulty, onDifficulty, length, onLength }) {
  const level = DIFFICULTIES.find((d) => d.key === difficulty) || DIFFICULTIES[1];

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-foreground">Difficulty</p>
        <div
          className="mt-1.5 grid grid-cols-3 gap-1 rounded-full border border-border bg-background p-1"
          role="group"
          aria-label="Difficulty"
        >
          {DIFFICULTIES.map((d) => (
            <button
              key={d.key}
              type="button"
              aria-pressed={difficulty === d.key}
              onClick={() => onDifficulty(d.key)}
              className={`min-h-[2.75rem] rounded-full px-1 text-xs font-medium leading-tight ${
                difficulty === d.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              {d.label}
              <span className="block text-[11px] font-normal opacity-80">{d.seconds}s</span>
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {level.seconds} seconds a round · speed bonus inside {level.speedWindow} seconds
        </p>
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-foreground">Word length</p>
        <div
          className="mt-1.5 grid grid-cols-3 gap-1 rounded-full border border-border bg-background p-1"
          role="group"
          aria-label="Word length"
        >
          {LENGTHS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={length === n}
              onClick={() => onLength(n)}
              className={`min-h-[2.75rem] rounded-full px-1 text-xs font-medium leading-tight ${
                length === n ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              {n} letters
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}