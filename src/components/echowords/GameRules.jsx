import React from 'react';
import { BookOpen } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

// Each game explains itself in three plain sentences: enough to start playing,
// and nothing else.
const RULES = {
  daily: {
    title: 'No Ugh rules',
    sections: [
      {
        heading: 'How to play',
        items: [
          'Guess the hidden word in six tries; a new word arrives at midnight and again at noon Eastern.',
          'After each guess, green means the right letter in the right spot, yellow means the letter is in the word somewhere else, and gray means it is not in the word.',
          'A solve is worth up to 60 points — fewer tries score more, and hints come off your score.',
        ],
      },
    ],
  },
  ugh: {
    title: 'Ugh Mode rules',
    sections: [
      {
        heading: 'How to play',
        items: [
          'Pick a word length and a level, then solve one word before the clock runs out: 90 seconds on Fun Level, 60 on Really Good, 45 on Master.',
          'Guesses get the same green, yellow and gray marks as the daily board.',
          'A solve is worth 10 points, or 15 if you beat the faster speed window, and you get three rounds a day.',
        ],
      },
    ],
  },
  hunt: {
    title: 'Ugh Unplugged! rules',
    sections: [
      {
        heading: 'How to play',
        items: [
          'Two letters are shown in their places inside a five or six letter word.',
          'Type as many real words as you can that fit the same pattern — same length, same letters in the same spots — before the 45 seconds run out.',
          'Every word you find is worth 5 points.',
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