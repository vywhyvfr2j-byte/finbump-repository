import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';

const money = (n) =>
  (Math.round((Number(n) || 0) * 100) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 });

function Stat({ label, value, negative }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`font-display text-base font-semibold mt-0.5 ${negative ? 'text-destructive' : ''}`}>
        {value == null ? '—' : `$${money(value)}`}
      </p>
    </div>
  );
}

// The whole holiday at a glance: the total the member set, what the gifts on the
// list add up to, what has actually been bought, and what is still to buy.
export default function BudgetSummaryCard({ totalBudget, expected, spent, includedCount, onTotalBudget }) {
  const [draft, setDraft] = useState(totalBudget ?? '');

  useEffect(() => {
    setDraft(totalBudget ?? '');
  }, [totalBudget]);

  const budget = Number(totalBudget) || 0;
  // What is left is the net of the expected spend less what has already been
  // bought, so it moves with every budget amount and every purchase.
  const left = expected - spent;
  const ratio = budget > 0 ? Math.min(1, expected / budget) : 0;
  const over = budget > 0 && expected > budget;

  const commit = () => {
    const value = draft === '' ? null : Number(draft);
    if (value !== (totalBudget ?? null)) onTotalBudget(value);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3 shadow-card">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Total holiday budget</p>
          <p className="font-display text-2xl font-semibold mt-0.5">
            {budget > 0 ? `$${money(budget)}` : 'Not set'}
          </p>
        </div>
        <Input
          type="number"
          min="0"
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          placeholder="Set total"
          aria-label="Total holiday budget"
          className="h-11 w-28 text-right"
        />
      </div>

      <div className="h-2 rounded-full bg-muted overflow-hidden" aria-hidden="true">
        <div
          className={`h-full rounded-full ${over ? 'bg-destructive' : ratio >= 0.8 ? 'bg-accent' : 'bg-primary'}`}
          style={{ width: `${budget > 0 ? ratio * 100 : 0}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Expected" value={expected} />
        <Stat label="Purchased" value={spent} />
        <Stat label="Left" value={left} negative={left < 0} />
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        {includedCount} {includedCount === 1 ? 'person' : 'people'} in this budget
      </p>
    </div>
  );
}