import React, { useEffect, useState } from 'react';
import { ShieldAlert, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import TopNav from '@/components/TopNav';
import MemberRow from '@/components/admin/MemberRow';

// Admin-only: every app user with the plan they are on, so the owner can see at a
// glance who holds an active Premium membership. Premium members sort first.
export default function Members() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    base44.functions
      .invoke('get-member-roster', {})
      .then((res) => setData(res.data))
      .catch((err) => {
        const status = err?.response?.status;
        setError(status === 403 ? 'Only an admin can see the member list.' : 'Could not load members.');
      });
  }, []);

  const rows = data?.rows || [];

  return (
    <div className="min-h-[100dvh] pb-24">
      <TopNav title="Members" subtitle="App users and their plan" back />

      <div className="max-w-2xl mx-auto px-4 pt-2 space-y-3">
        {!data && !error && (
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

        {data && (
          <p className="text-xs text-muted-foreground px-1">
            {data.premiumCount} of {data.total} {data.total === 1 ? 'member is' : 'members are'} on Premium
          </p>
        )}

        {data && rows.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-6 text-center shadow-card">
            <Users className="w-6 h-6 mx-auto text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium">No members yet</p>
          </div>
        )}

        {rows.map((row) => (
          <MemberRow key={row.id} row={row} />
        ))}
      </div>
    </div>
  );
}