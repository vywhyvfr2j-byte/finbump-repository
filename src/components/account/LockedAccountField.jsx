import React from 'react';
import { Button } from '@/components/ui/button';
import { Lock, ShieldCheck, Mail } from 'lucide-react';

// A detail that belongs to the login account itself (the name and the email are
// owned by the platform's sign-in, so no app screen can rewrite them). It shows
// the stored value, says why it is fixed, and offers the one route that works:
// asking support to make the change.
export default function LockedAccountField({ label, value, hint, status, actionLabel, onRequest, icon }) {
  const Icon = icon === 'mail' ? Mail : Lock;
  const verified = status === 'verified';

  return (
    <section className="rounded-2xl border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">{label}</h2>
        <span
          className={`inline-flex items-center gap-1 text-xs ${verified ? 'text-success' : 'text-muted-foreground'}`}
        >
          {verified ? <ShieldCheck size={12} aria-hidden="true" /> : <Icon size={12} aria-hidden="true" />}
          {verified ? 'Verified' : 'Locked'}
        </span>
      </div>

      <p className="mt-2 text-sm font-medium break-words">{value || '—'}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>

      <Button variant="outline" onClick={onRequest} className="w-full mt-3">
        {actionLabel}
      </Button>
    </section>
  );
}