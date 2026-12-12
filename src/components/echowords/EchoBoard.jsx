import React from 'react';
import EchoTile from '@/components/echowords/EchoTile';
import { MAX_TRIES } from '@/lib/echoWords/logic';

// One row per try, as wide as the day's word — four, five or six letters. Finished
// rows show their marks; the active row shows the letters typed so far; the rest
// stay empty. Every tile wears the shape its slot asks for — round for a vowel,
// square for a consonant — on every row, so the pattern reads down the board.
export default function EchoBoard({ guesses, results, current, shape }) {
  const length = shape ? shape.length : 5;
  const columns = { gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` };

  const rows = Array.from({ length: MAX_TRIES }, (_, row) => {
    if (results[row]) return { letters: guesses[row].split(''), marks: results[row] };
    if (row === guesses.length) {
      const typed = current.split('');
      return {
        active: true,
        letters: Array.from({ length }, (_, i) => typed[i] || ''),
        marks: Array.from({ length }, (_, i) => (typed[i] ? 'filled' : 'empty')),
      };
    }
    return {
      letters: Array(length).fill(''),
      marks: Array(length).fill('empty'),
    };
  });

  return (
    <div className="grid gap-1.5" role="group" aria-label="Your guesses">
      {rows.map((row, r) => (
        <div
          key={r}
          // The row the player is typing into is marked, so after a guess it is
          // obvious the game has moved them on to the next one.
          className={`grid gap-1.5 rounded-lg ${
            r === guesses.length && !results[r] ? 'ring-1 ring-primary/30' : ''
          }`}
          style={columns}
        >
          {row.letters.map((letter, i) => (
            <EchoTile
              key={i}
              letter={letter}
              state={row.marks[i]}
              vowel={shape ? shape[i] === 'V' : undefined}
            />
          ))}
        </div>
      ))}
    </div>
  );
}