import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Trophy } from 'lucide-react';
import { HISTORY_DAYS, lastDays, summariseHistory } from '@/lib/ughHistory';

// How many rounds a day can hold, so one square reads at a glance: the third
// round of the day fills it solid.
const ROUND_TONE = {
  0: 'bg-muted',
  1: 'bg-primary/40',
  2: 'bg-primary/70',
  3: 'bg-primary',
};

const STRIP_STYLE = { gridTemplateColumns: `repeat(${HISTORY_DAYS}, minmax(0, 1fr))` };

// The player's No Ugh history on Home: how many Ugh Mode rounds they have
// finished, how many Ugh Unplugged hunts they have won, and a day-by-day strip
// of the last two weeks so progress is visible rather than remembered.
export default function UghProgressCard() {
  const [modeRounds, setModeRounds] = useState([]);
  const [huntRounds, setHuntRounds] = useState([]);
  const [totals, setTotals] = useState({ rounds: 0, wins: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const recent = { sort: '-created_date', limit: 60 };
    Promise.all([
      base44.entities.UghBonus.filter({}, recent),
      base44.entities.UnpluggedRound.filter({}, recent),
      base44.entities.UghBonus.count({}),
      base44.entities.UnpluggedRound.count({ won: true }),
    ])
      .then(([modePage, huntPage, roundCount, winCount]) => {
        if (cancelled) return;
        setModeRounds(modePage?.items ?? []);
        setHuntRounds(huntPage?.items ?? []);
        setTotals({ rounds: roundCount ?? 0, wins: winCount ?? 0 });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const days = summariseHistory(lastDays(), modeRounds, huntRounds);
  const playedAnything = totals.rounds > 0 || totals.wins > 0;

  return (
    <div className="px-5 mt-3">
      <div className="rounded-2xl border border-border bg-card px-4 py-3.5 shadow-card">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-primary" />
          <p className="font-display text-sm font-semibold flex-1">No Ugh progress</p>
          <Link
            to="/no-ugh/profile"
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary min-h-[2rem]"
          >
            Details
            <ChevronRight size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <div className="rounded-xl bg-secondary/20 px-3 py-2.5">
            <p className="font-display text-xl font-semibold leading-none">{totals.rounds}</p>
            <p className="text-[11px] text-muted-foreground mt-1">Ugh Mode rounds</p>
          </div>
          <div className="rounded-xl bg-secondary/20 px-3 py-2.5">
            <p className="font-display text-xl font-semibold leading-none">{totals.wins}</p>
            <p className="text-[11px] text-muted-foreground mt-1">Ugh Unplugged wins</p>
          </div>
        </div>

        {playedAnything ? (
          <div className="mt-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-[4.75rem] shrink-0 text-[11px] text-muted-foreground">Ugh Mode</span>
              <div className="grid flex-1 gap-1" style={STRIP_STYLE}>
                {days.map((day) => (
                  <div
                    key={`mode-${day.dateKey}`}
                    title={`${day.label} · ${day.rounds} ${day.rounds === 1 ? 'round' : 'rounds'}`}
                    className={`aspect-square rounded-[3px] ${ROUND_TONE[Math.min(day.rounds, 3)]}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-[4.75rem] shrink-0 text-[11px] text-muted-foreground">Unplugged</span>
              <div className="grid flex-1 gap-1" style={STRIP_STYLE}>
                {days.map((day) => (
                  <div
                    key={`hunt-${day.dateKey}`}
                    title={`${day.label} · ${day.won ? 'won' : 'no win'}`}
                    className={`aspect-square rounded-[3px] ${day.won ? 'bg-accent' : 'bg-muted'}`}
                  />
                ))}
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground pt-0.5">
              Last {HISTORY_DAYS} days
            </p>
          </div>
        ) : (
          loaded && (
            <p className="text-[11px] text-muted-foreground mt-3">
              Play a round and your history starts here.
            </p>
          )
        )}
      </div>
    </div>
  );
}