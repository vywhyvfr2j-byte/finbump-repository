import React from 'react';

// One person on the family plan: who they are, whether their seat is active,
// and the yearly rate that seat carries.
const TONES = {
  active: 'bg-success/10 text-success',
  invited: 'bg-accent/20 text-accent-foreground',
  ended: 'bg-destructive/10 text-destructive',
  owner: 'bg-primary/10 text-primary',
};

const initialOf = (name) => (name || '?').trim().charAt(0).toUpperCase() || '?';

export default function FamilyMemberRow({
  name,
  email,
  statusLabel,
  tone = 'active',
  rate,
  meta,
  children,
}) {
  return (
    <div className="rounded-xl border border-border p-3">
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary/50 font-display text-sm font-semibold">
          {initialOf(name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium truncate">{name}</p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                TONES[tone] || TONES.active
              }`}
            >
              {statusLabel}
            </span>
          </div>
          {email && <p className="text-[11px] text-muted-foreground truncate">{email}</p>}
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
            {rate != null && rate !== '' && (
              <span className="font-medium text-foreground tabular-nums">{rate}</span>
            )}
            {meta && <span>{rate != null && rate !== '' ? '· ' : ''}{meta}</span>}
          </p>
        </div>
      </div>
      {children && <div className="mt-2 flex gap-2">{children}</div>}
    </div>
  );
}