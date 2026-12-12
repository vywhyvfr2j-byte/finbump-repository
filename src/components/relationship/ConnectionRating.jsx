import React from 'react';
import { CONNECTION_LEVELS } from '@/lib/content/relationshipCheckIns';

// A five-point "how connected do you feel" scale. Plain words under the numbers
// so the answer never feels like a test score, and each number is a full 44px
// tap target.
export default function ConnectionRating({ value, onChange }) {
  const current = CONNECTION_LEVELS.find((l) => l.value === value);
  return (
    <div>
      <div className="flex items-center gap-2" role="radiogroup" aria-label="How connected do you feel right now">
        {CONNECTION_LEVELS.map((level) => {
          const selected = level.value === value;
          return (
            <button
              key={level.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${level.value} of 5 — ${level.label}`}
              onClick={() => onChange(level.value)}
              className={`flex-1 min-h-[2.75rem] rounded-xl border text-sm font-semibold  ${
                selected
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card border-border text-foreground hover:border-primary/40'
              }`}
            >
              {level.value}
            </button>
          );
        })}
      </div>
      <p className="text-[13px] text-muted-foreground mt-2 text-center min-h-[1.25rem]">
        {current ? current.label : 'Tap the number that feels closest.'}
      </p>
    </div>
  );
}