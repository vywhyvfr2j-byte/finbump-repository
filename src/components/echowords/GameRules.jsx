import React from 'react';
import { BookOpen } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

// Each game explains itself: how a round runs and exactly what earns points.
const RULES = {
  daily: {
    title: 'No Ugh rules',
    sections: [
      {
        heading: 'The word',
        items: [
          'A new word arrives at midnight and again at noon Eastern.',
          'Every guess must be a real word. Today’s shape is your clue: it shows which slots hold vowels and which hold consonants, and Y can fill either.',
          'You get 6 tries per word.',
        ],
      },
      {
        heading: 'Reading your guess',
        items: [
          'Green: the right letter in the right spot.',
          'Yellow: the letter is in the word, somewhere else.',
          'Gray: the letter is not in the word.',
          'A repeated letter is only marked as many times as it really appears.',
        ],
      },
      {
        heading: 'Scoring',
        items: [
          'A solve is worth up to 60 points: 60 on the first try, 50 on the second, 40 on the third, and so on down to 10 on the sixth.',
          'A vowel hint costs 10 points, and a consonant hint costs 15.',
          'Each hint fills one letter of that kind into its slot on the board.',
          'You may take one vowel hint and one consonant hint per word. Hints come off the solve after the try cost.',
          'An unsolved word scores 0.',
          'Both of the day’s words add together on the daily leaderboard.',
        ],
      },
      {
        heading: 'Your rating',
        items: [
          '2 tries or fewer: Genius. 3: Sharp. 4: Solid. 5 or 6: Phew.',
          'Taking a hint moves you down one step.',
        ],
      },
    ],
  },
  ugh: {
    title: 'Ugh Mode rules',
    sections: [
      {
        heading: 'How it plays',
        items: [
          'One word per round. Before it starts you pick the word length — four, five or six letters — and the level, which sets the clock.',
          'Fun Level gives 90 seconds, Really Good 60 and Master 45. Length and level are chosen separately, so any of the three lengths can be played on any level.',
          'Pressing Start runs a 10-second get-ready countdown, then the round begins. The clock starts when you type your second letter.',
          'Every guess must be a real word. A wrong word gets the same green, yellow and gray marks as the daily board.',
          'A vowel hint or a consonant hint fills one letter into its slot on the board — one of each per round.',
          'If the clock runs out, the round is over and you can reveal the word.',
        ],
      },
      {
        heading: 'Scoring',
        items: [
          'Solve the word: 10 points.',
          'The speed window is shorter than the clock: 60 seconds on Fun Level, 40 on Really Good, 30 on Master. Solve inside it and the round is worth 15 points instead of 10.',
          'An unsolved round scores 0.',
          'Every point adds straight onto today’s leaderboard total.',
        ],
      },
      {
        heading: 'Rounds',
        items: ['3 rounds a day, resetting with the midnight Eastern word.'],
      },
    ],
  },
  hunt: {
    title: 'Ugh Unplugged! rules',
    sections: [
      {
        heading: 'How it plays',
        items: [
          'Two letters are shown in their places, in a five or six letter word.',
          'Type as many real words as you can that fit the same pattern: same length, with the shown letters in the same spots.',
          'Every real word that fits counts — the same word list the other two games use.',
          'Each pattern is only shown when at least five real words fit it, so there is always more than one answer to find.',
          'Repeats and words that don’t fit the pattern don’t count.',
          '45 seconds per round.',
        ],
      },
      {
        heading: 'Scoring',
        items: [
          '5 points for every word you find.',
          'Your best round is kept on this device.',
          'Ugh Unplugged! points count toward your own best score, not the leaderboard.',
        ],
      },
    ],
  },
};

export default function GameRules({ game }) {
  const rules = RULES[game];
  if (!rules) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mx-auto flex items-center gap-1.5 min-h-[2.75rem] px-2 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground "
        >
          <BookOpen size={14} aria-hidden="true" />
          Game rules
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">{rules.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {rules.sections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                {section.heading}
              </p>
              <ul className="space-y-1">
                {section.items.map((item) => (
                  <li key={item} className="text-sm leading-relaxed flex gap-2">
                    <span aria-hidden="true" className="text-primary">
                      ·
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}