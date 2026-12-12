import React from 'react';

// The player's four headline numbers. Kept to plain figures so the page reads
// at a glance, the way a scoreboard does.
export default function EchoProfileStats({ wins, played, current, best, points }) {
  const items = [
    { label: 'Total wins', value: wins },
    { label: 'Current streak', value: `${current} day${current === 1 ? '' : 's'}` },
    { label: 'Longest streak', value: `${best} day${best === 1 ? '' : 's'}` },
    { label: 'Total points', value: points },
  ];

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl border border-border bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{item.label}</p>
            <p className="font-display text-2xl font-semibold leading-tight">{item.value}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {wins} of {played} words solved. Two words land every day, at midnight and noon Eastern.
      </p>
    </section>
  );
}