import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Users, Send, Sparkles } from 'lucide-react';

// Admin view of the day 60-90 "start your own circle" nudge: who has been
// asked, and how many went on to start a circle of their own.
export default function CircleNudgePanel() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    base44.functions
      .invoke('get-circle-nudge-report', {})
      .then((res) => {
        if (!cancelled) setReport(res?.data || null);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return null;
  if (!report || report.error) return null;

  const stats = [
    { icon: Users, label: 'On a shared vault', value: report.members || 0 },
    { icon: Send, label: 'Nudged', value: report.nudged || 0 },
    { icon: Sparkles, label: 'Started their own', value: report.startedOwnCircle || 0 },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-display text-sm font-semibold">Start-your-own-circle nudge</p>
        <span className="text-xs text-muted-foreground">day 60–90</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-lg bg-muted/50 px-2 py-2.5 text-center">
            <Icon size={15} className="mx-auto mb-1 text-muted-foreground" aria-hidden="true" />
            <p className="font-display text-lg font-semibold leading-none">{value}</p>
            <p className="mt-1 text-[11px] leading-tight text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground leading-snug">
        {report.eligibleNow || 0} member{(report.eligibleNow || 0) === 1 ? '' : 's'} in the window right now.
        Nudges go out inside each member's own open hours, never during their quiet window.
      </p>
    </div>
  );
}