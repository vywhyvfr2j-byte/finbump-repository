import React from 'react';
import { MAX_FAMILY_PEOPLE } from '@/lib/familyPlans';

// How many connections the buyer is adding. The buttons step one at a time, and
// the number itself is a field so a larger family can type the count in directly
// — the price follows whatever is entered.
//
// The − and + are plain text, not icons: an icon inherits the app's gradient
// stroke and can vanish against the card, while a filled solid button with a
// dark glyph is always visible. These are the only controls that add or remove a
// connection, so they carry the strongest contrast on the card.
export default function PeopleCountStepper({ value, onChange, min = 1, max = MAX_FAMILY_PEOPLE }) {
  const clamp = (n) => Math.min(max, Math.max(min, Math.round(n)));
  const set = (n) => onChange(clamp(n));

  const handleType = (e) => {
    const digits = e.target.value.replace(/[^0-9]/g, '');
    if (digits === '') {
      onChange(min);
      return;
    }
    set(Number(digits));
  };

  return (
    <div className="flex items-center gap-1.5 shrink-0 rounded-full border border-border bg-secondary/60 p-1">
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        aria-label="Remove a connection"
        className="flex items-center justify-center w-11 h-11 rounded-full bg-primary text-primary-foreground shadow-md text-2xl font-bold leading-none disabled:opacity-40 disabled:shadow-none"
      >
        <span aria-hidden="true">−</span>
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={handleType}
        onFocus={(e) => e.target.select()}
        aria-label="How many connections to add"
        className="w-10 h-11 text-center font-display text-lg font-bold tabular-nums text-foreground bg-transparent border-0 focus:outline-none"
      />
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        aria-label="Add a connection"
        className="flex items-center justify-center w-11 h-11 rounded-full bg-primary text-primary-foreground shadow-md text-2xl font-bold leading-none disabled:opacity-40 disabled:shadow-none"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}