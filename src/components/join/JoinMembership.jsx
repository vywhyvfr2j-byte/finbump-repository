import React from 'react';
import { Check, Crown } from 'lucide-react';

// What a family seat actually turns on. The screen is shown before sign-in, so
// it names both sides honestly: every seat carries the essentials, and a
// Premium seat adds the rest. The claim confirmation names the real tier.
const EVERY_SEAT = [
  'Unlimited people, pets & groups',
  'Acts of support with gentle reminders',
  'Calendar, special dates & countdowns',
  'Personal notes & appreciation journal',
  'Prayer and care check-ins',
  'Cards from curated templates',
  'Progress over time',
  'Partner pairing & sync',
];

const PREMIUM_SEAT = [
  'Gift tracker with budgets & buy links',
  'AI gift finder and message writer',
  'Card art made just for them',
  'Vacation planner with itineraries',
  'Remembrance & Year in Moments',
  'Ask FinBump chat assistant',
  'No Ugh, the daily word game',
];

export default function JoinMembership() {
  return (
    <section
      aria-labelledby="join-included"
      className="rounded-2xl border border-border bg-card p-4 text-left"
    >
      <p id="join-included" className="text-sm font-semibold">
        What your seat includes
      </p>
      <ul className="mt-2.5 space-y-1.5">
        {EVERY_SEAT.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[13px] leading-snug">
            <Check size={15} className="mt-0.5 shrink-0 text-primary" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3.5 rounded-xl border border-accent/30 bg-accent/10 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <Crown size={14} className="text-accent" />
          Premium seats also include
        </p>
        <ul className="mt-2 space-y-1.5">
          {PREMIUM_SEAT.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[13px] leading-snug">
              <Check size={15} className="mt-0.5 shrink-0 text-accent" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}