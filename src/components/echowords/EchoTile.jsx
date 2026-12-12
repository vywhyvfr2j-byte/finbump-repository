import React from 'react';
import { cn } from '@/lib/utils';

// One square of the board. The shape carries meaning: vowels are round,
// consonants are square, so the pattern of a word shows before it is solved.
// Green: right letter, right slot. Yellow: in the word, wrong slot. Gray: not
// in the word at all.
const STATES = {
  empty: 'border-muted-foreground/50 bg-transparent text-foreground',
  filled: 'border-muted-foreground bg-transparent text-foreground',
  correct: 'border-transparent bg-tile-correct text-tile-correct-foreground',
  present: 'border-transparent bg-tile-present text-tile-present-foreground',
  absent: 'border-transparent bg-tile-absent text-tile-absent-foreground',
  // A hinted letter is a letter the player now knows is right, so it wears the
  // same green as a correct one — on the board and on its keyboard key.
  hinted: 'border-transparent bg-tile-correct text-tile-correct-foreground',
};

// `vowel` overrides the shape for a slot the player is still typing into: the
// tile already wears the shape the answer's slot asks for.
export default function EchoTile({ letter = '', state = 'empty', vowel }) {
  const isVowel = vowel ?? 'aeiou'.includes(String(letter).toLowerCase());
  return (
    <div
      className={cn(
        'flex items-center justify-center aspect-square border-2 text-lg font-semibold uppercase ',
        isVowel ? 'rounded-full' : 'rounded-[6px]',
        STATES[state] || STATES.empty
      )}
    >
      {letter}
    </div>
  );
}