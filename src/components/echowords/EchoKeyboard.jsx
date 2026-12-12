import React from 'react';
import { Delete } from 'lucide-react';

// The on-screen keyboard. Keys carry the best result a letter has had so far,
// so a ruled-out letter stops being worth trying.
const ROWS = [
  'qwertyuiop'.split(''),
  'asdfghjkl'.split(''),
  ['enter', ...'zxcvbnm'.split(''), 'back'],
];

// A key takes the best result it has had: green once placed right, yellow
// while it is still in the word, gray once it is ruled out.
const KEY_STATES = {
  correct: 'bg-tile-correct text-tile-correct-foreground border-transparent',
  present: 'bg-tile-present text-tile-present-foreground border-transparent',
  absent: 'bg-tile-absent text-tile-absent-foreground border-transparent',
};

export default function EchoKeyboard({ keyStates = {}, onKey, disabled = false }) {
  return (
    <div className="space-y-1.5" aria-label="Keyboard">
      {ROWS.map((row, r) => (
        <div key={r} className="flex justify-center gap-1">
          {row.map((key) => {
            const wide = key === 'enter' || key === 'back';
            const label = keyStates[key];
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onKey(key)}
                aria-label={key === 'back' ? 'Delete letter' : key}
                className={`flex items-center justify-center h-11 rounded-md border text-xs font-semibold uppercase  disabled:opacity-60 ${
                  wide ? 'px-2 min-w-[3.25rem]' : 'flex-1 min-w-0'
                } ${KEY_STATES[label] || 'border-border bg-secondary/40 text-foreground'}`}
              >
                {key === 'enter' ? 'Enter' : key === 'back' ? <Delete size={16} /> : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}