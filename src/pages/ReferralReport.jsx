import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import TopNav from '@/components/TopNav';
import { Users, Share2, Search, MoreHorizontal, HelpCircle } from 'lucide-react';

const SOURCE_META = {
  friend_family: { label: 'Friend or family', icon: Users },
  social: { label: 'Social media', icon: Share2 },
  search: { label: 'Search engine', icon: Search },
  other: { label: 'Other', icon: MoreHorizontal },
};

// The generated report behind the signup question: how many members came from
// each source, when, and what the people who picked "Other" actually typed.
export default function ReferralReport() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.functions
      .invoke('get-referral-report', {})
      .then((res) => {
        const payload = res.data || res;
        if (payload.error) setError(payload.message || 'Admin access required.');
        else setData(payload);
      })
      .catch(() => setError('Could not load the report.'))
      .finally(() => setLoading(false));
  }, []);

  const maxCount = data?.sources?.length
    ? Math.max(...data.sources.map((s) => s.count), 1)
    : 1;

  return (
    <div className="min-h-[100dvh] pb-24">
      <TopNav title="Where members found us" subtitle="Answers from the signup question" back />

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-5">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full " />
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <p className="text-sm text-destructive font-medium">{error}</p>
            <p className="text-xs text-muted-foreground mt-1">Only an admin can open this report.</p>
          </div>
        )}

        {data && !error && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Answered" value={data.totals.answered} />
              <Stat label="Not answered" value={data.totals.unanswered} />
              <Stat label="Members" value={data.totals.members} />
            </div>

            <section className="rounded-xl border p-4 shadow-card ks-card-tint">
              <h2 className="font-heading text-sm font-semibold mb-3">Share of answers</h2>
              {data.totals.answered === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No answers yet. They start arriving as new members finish signup.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.sources.map((s) => {
                    const meta = SOURCE_META[s.key] || SOURCE_META.other;
                    const Icon = meta.icon;
                    return (
                      <div key={s.key}>
                        <div className="flex items-center gap-2 text-xs mb-1">
                          <Icon size={14} className="text-primary shrink-0" />
                          <span className="font-medium">{meta.label}</span>
                          <span className="ml-auto text-muted-foreground">
                            {s.count} · {s.share}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary/70"
                            style={{ width: `${(s.count / maxCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {data.otherNotes?.length > 0 && (
              <section className="rounded-xl border p-4 shadow-card">
                <h2 className="font-heading text-sm font-semibold mb-2 flex items-center gap-2">
                  <HelpCircle size={14} /> What "Other" said
                </h2>
                <ul className="space-y-1.5">
                  {data.otherNotes.map((n, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex gap-2">
                      <span className="text-foreground">“{n.text}”</span>
                      <span className="ml-auto shrink-0">{n.month}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="rounded-xl border p-4 shadow-card ks-card-tint">
              <h2 className="font-heading text-sm font-semibold mb-3">Month by month</h2>
              {data.months.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.months.map((m) => (
                    <div key={m.month} className="border-b border-border/60 last:border-0 pb-2 last:pb-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium">{m.month}</span>
                        <span className="text-muted-foreground">
                          {m.answered} of {m.total} answered
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {data.sources.map((s) => (
                          <span
                            key={s.key}
                            className="rounded-full bg-secondary px-2 py-0.5 text-[11px]"
                          >
                            {SOURCE_META[s.key].label}: {m[s.key] || 0}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border p-3 shadow-card ks-card-tint text-center">
      <p className="text-xl font-heading font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}