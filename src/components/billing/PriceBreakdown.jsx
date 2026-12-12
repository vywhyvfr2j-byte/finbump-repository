import React from 'react';
import { money } from '@/lib/familyPlans';

// Line-by-line price table: every line names what it pays for and its amount,
// with the total pinned underneath. Used by the family builders so the
// arithmetic is never a mystery.
export default function PriceBreakdown({ lines = [], total, totalLabel }) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      {lines.map((line, i) => (
        <div
          key={`${line.label}-${i}`}
          className="flex items-baseline justify-between gap-3 px-3 py-1.5"
        >
          <p className="text-[11px] text-muted-foreground leading-snug">{line.label}</p>
          <p className="text-[11px] font-medium tabular-nums shrink-0">
            {line.amount === 0 ? 'Free' : money(line.amount)}
          </p>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-3 px-3 py-2 border-t border-border bg-secondary/30">
        <p className="text-xs font-medium">{totalLabel}</p>
        <p className="font-display text-base font-semibold tabular-nums shrink-0">
          {money(total)}
        </p>
      </div>
    </div>
  );
}