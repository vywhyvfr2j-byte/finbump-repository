import React from 'react';
import { Users, Crown } from 'lucide-react';

// The top of the family dashboard: how full the plan is, what it costs, and the
// rate each seat carries — the owner's own line, the first connection, and every
// person after it.
export default function FamilySummary({ model }) {
  const {
    tierLabel,
    lifetime,
    seatPack,
    totalSeats,
    filled,
    available,
    annual,
    owner,
    baseRate,
    perPerson,
  } = model;

  const waiting = model.invites.length;
  const open = Math.max(0, totalSeats - filled - waiting);

  const tiles = [
    {
      label: 'Your own seat',
      value: owner.covered ? (seatPack ? 'Covered' : 'Free') : owner.rate,
    },
    { label: 'First connection', value: seatPack ? perPerson : baseRate },
    { label: 'Each one after', value: perPerson },
    { label: 'Renewal', value: lifetime ? 'Never renews' : 'Yearly' },
  ];

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-start gap-2">
        <Users size={18} className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold">Family Vault</p>
          <p className="text-xs text-muted-foreground mt-0.5">{tierLabel} · you own this plan</p>
        </div>
        {lifetime && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-medium">
            <Crown size={12} /> Lifetime
          </span>
        )}
      </div>

      <div className="rounded-xl border border-border p-3 space-y-2">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-2xl font-semibold leading-none tabular-nums">
              {filled}
              <span className="text-sm font-medium text-muted-foreground"> of {totalSeats} filled</span>
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {waiting} waiting · {available} free to invite
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-display text-lg font-semibold tabular-nums">{annual}</p>
            <p className="text-[11px] text-muted-foreground">{lifetime ? 'paid once' : 'per year'}</p>
          </div>
        </div>

        {totalSeats > 0 && (
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({ length: totalSeats }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < filled ? 'bg-primary' : i < filled + waiting ? 'bg-accent/60' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        )}
        {open > 0 && (
          <p className="text-[11px] text-muted-foreground leading-snug">
            {open} {open === 1 ? 'seat is' : 'seats are'} still open on your plan.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-lg bg-secondary/30 px-2.5 py-2">
            <p className="text-[11px] text-muted-foreground">{tile.label}</p>
            <p className="text-xs font-medium mt-0.5 tabular-nums">{tile.value}</p>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground leading-snug">
        {lifetime
          ? 'Your lifetime pass never renews. Everyone you add is covered for one year at a time.'
          : 'Renews yearly. Everyone you add is covered for one year at a time.'}
      </p>
    </div>
  );
}