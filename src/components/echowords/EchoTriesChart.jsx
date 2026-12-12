import React, { useMemo } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { MAX_TRIES } from '@/lib/echoWords/logic';

// The player's own record, laid out the way a finished word game is usually
// read: four numbers across the top, then one bar per possible number of tries.
// The bar's length is how many times a board was solved in exactly that many
// tries, and the player's quickest row carries the brand gradient so the thing
// worth beating stands out at a glance.
export default function EchoTriesChart({ scores }) {
  const { rows, top, stats } = useMemo(() => {
    const counts = new Map();
    let played = 0;
    let solved = 0;
    let best = null;
    (scores || []).forEach((s) => {
      played += 1;
      if (!s.solved) return;
      solved += 1;
      const tries = Number(s.tries);
      if (!tries) return;
      counts.set(tries, (counts.get(tries) || 0) + 1);
      if (best === null || tries < best) best = tries;
    });
    const buckets = Array.from({ length: MAX_TRIES }, (_, i) => ({
      tries: i + 1,
      count: counts.get(i + 1) || 0,
    }));
    return {
      rows: buckets,
      top: Math.max(1, ...buckets.map((b) => b.count)),
      stats: {
        played,
        solved,
        winPct: played ? Math.round((solved / played) * 100) : 0,
        avg: solved
          ? buckets.reduce((sum, b) => sum + b.tries * b.count, 0) / solved
          : 0,
        best,
      },
    };
  }, [scores]);

  const numbers = [
    { value: stats.played, label: 'Played' },
    { value: `${stats.winPct}%`, label: 'Win %' },
    { value: stats.avg ? stats.avg.toFixed(1) : '—', label: 'Avg tries' },
    { value: stats.best ?? '—', label: 'Best' },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-4 shadow-card">
      <div className="flex items-center gap-2">
        <BrandLogo size={24} />
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold leading-tight">Your boards</h2>
          <p className="text-[11px] text-muted-foreground">
            Every No Ugh board you have finished
          </p>
        </div>
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-1.5">
          Statistics
        </p>
        <div className="grid grid-cols-4 divide-x divide-border rounded-xl border border-border overflow-hidden">
          {numbers.map((n) => (
            <div key={n.label} className="py-2.5 text-center">
              <p className="font-display text-xl font-semibold leading-none">{n.value}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                {n.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">
          Boards solved, by tries
        </p>
        {stats.solved === 0 ? (
          <p className="text-xs text-muted-foreground">
            Solve a board and your first bar appears here.
          </p>
        ) : (
          <div className="space-y-1.5">
            {rows.map(({ tries, count }) => {
              const quickest = tries === stats.best && count > 0;
              return (
                <div key={tries} className="flex items-center gap-2">
                  <span className="w-3 text-right text-xs font-semibold text-muted-foreground">
                    {tries}
                  </span>
                  <div className="flex-1 h-6 rounded-md bg-muted/60 overflow-hidden">
                    <div
                      className={`h-full rounded-md ${
                        quickest
                          ? 'bg-gradient-to-r from-primary to-accent'
                          : 'bg-primary/60'
                      }`}
                      style={{ width: count ? `${Math.max(8, (count / top) * 100)}%` : '0%' }}
                    />
                  </div>
                  <span className="w-6 text-right text-xs font-semibold tabular-nums">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-2 text-[11px] text-muted-foreground">
          Left: the tries a board took, 1 to {MAX_TRIES}. Right: how many times you finished one
          in that many tries. The gradient row is your quickest yet.
        </p>
      </div>
    </div>
  );
}