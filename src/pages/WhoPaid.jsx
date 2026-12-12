import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { CreditCard, ShieldAlert } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import TopNav from '@/components/TopNav';

// Admin-only: everyone on a paid plan, with the renewal date that plan is billed on.
export default function WhoPaid() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    base44.functions
      .invoke('get-paid-members', {})
      .then((res) => setRows(res.data?.rows || []))
      .catch((err) => {
        const status = err?.response?.status;
        setError(status === 403 ? 'Only an admin can see who has paid.' : 'Could not load paid members.');
      });
  }, []);

  const renewalLabel = (row) => {
    if (row.lifetime) return 'Lifetime — never renews';
    if (row.status === 'CANCELED' || row.status === 'ENDED') return 'Subscription ended';
    if (row.autoRenew === false) return 'Auto-renew is off';
    if (!row.nextRenewal) return 'No renewal scheduled';
    return `Renews ${format(new Date(row.nextRenewal), 'MMM d, yyyy')}`;
  };

  return (
    <div className="min-h-[100dvh] pb-24">
      <TopNav title="Who's paid" subtitle="Paying members" back />

      <div className="max-w-2xl mx-auto px-4 pt-2 space-y-3">
        {!rows && !error && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full " />
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-4 shadow-card">
            <ShieldAlert className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        )}

        {rows?.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-6 text-center shadow-card">
            <CreditCard className="w-6 h-6 mx-auto text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium">No paid members yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Names appear here as soon as a checkout completes.
            </p>
          </div>
        )}

        {rows?.map((row) => (
          <div key={row.id} className="rounded-xl border border-border bg-card p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{row.name || row.email || 'Unknown member'}</p>
                {row.name && row.email && (
                  <p className="text-xs text-muted-foreground truncate">{row.email}</p>
                )}
              </div>
              <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {row.status === 'ACTIVE' || row.lifetime ? 'Active' : row.status.toLowerCase()}
              </span>
            </div>

            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="text-right font-medium">{row.plan}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Renewal</dt>
                <dd className="text-right font-medium">{renewalLabel(row)}</dd>
              </div>
              {row.paidAt && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">Last paid</dt>
                  <dd className="text-right text-muted-foreground">
                    {format(new Date(row.paidAt), 'MMM d, yyyy')}
                    {row.amount ? ` · $${row.amount}` : ''}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}