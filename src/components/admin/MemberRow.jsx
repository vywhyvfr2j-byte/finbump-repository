import React from 'react';
import { Crown } from 'lucide-react';

// One member in the admin roster: name, email, and the plan they are actually on.
// The Premium badge is the point of the list — it is the only coloured mark, so a
// Premium member can be spotted while scrolling.
export default function MemberRow({ row }) {
  const premium = row.tier === 'premium';
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">{row.name || row.email}</p>
        {row.name && <p className="text-xs text-muted-foreground truncate">{row.email}</p>}
        {row.role === 'admin' && (
          <span className="mt-1.5 inline-block rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Admin
          </span>
        )}
      </div>

      <span
        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
          premium
            ? 'border-success/40 bg-success/15 text-success'
            : 'border-border text-muted-foreground'
        }`}
      >
        {premium && <Crown size={12} aria-hidden="true" />}
        {premium ? 'Premium' : row.tier === 'basic' ? 'Basic' : 'Free'}
      </span>
    </div>
  );
}