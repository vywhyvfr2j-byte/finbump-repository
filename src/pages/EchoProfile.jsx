import React, { useEffect, useMemo, useState } from 'react';
import TopNav from '@/components/TopNav';
import EchoProfileStats from '@/components/echowords/EchoProfileStats';
import EchoHistoryList from '@/components/echowords/EchoHistoryList';
import EchoTriesChart from '@/components/echowords/EchoTriesChart';
import { base44 } from '@/api/base44Client';
import { fetchAllPages } from '@/lib/fetchAll';
import { puzzleSlot } from '@/lib/echoWords/logic';

const DAY = 86400000;
const dayTime = (key) => Date.parse(`${key}T12:00:00Z`);

// The days a player solved, walked once to find both the run still alive today
// and the best run they have ever put together.
function streaksOf(dateKeys, todayKey) {
  const days = [...new Set(dateKeys.filter(Boolean))].sort();
  let best = 0;
  let run = 0;
  let previous = null;

  days.forEach((key) => {
    const at = dayTime(key);
    run = previous !== null && at - previous === DAY ? run + 1 : 1;
    best = Math.max(best, run);
    previous = at;
  });

  const last = days[days.length - 1];
  if (!last) return { current: 0, best: 0 };
  // Yesterday still counts: the day's words are not over yet.
  const gap = (dayTime(todayKey) - dayTime(last)) / DAY;
  return { current: gap <= 1 ? run : 0, best };
}

export default function EchoProfile() {
  const [scores, setScores] = useState(null);
  const todayKey = useMemo(() => puzzleSlot(new Date()).dateKey, []);

  useEffect(() => {
    let cancelled = false;
    fetchAllPages(base44.entities.EchoScore, {}, { sort: '-dateKey' })
      .then((records) => {
        if (cancelled) return;
        const ordered = [...records].sort(
          (a, b) =>
            String(b.dateKey).localeCompare(String(a.dateKey)) ||
            String(b.slotKey).localeCompare(String(a.slotKey))
        );
        setScores(ordered);
      })
      .catch(() => {
        if (!cancelled) setScores([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const list = scores || [];
    const solvedKeys = list.filter((s) => s.solved).map((s) => s.dateKey);
    const { current, best } = streaksOf(solvedKeys, todayKey);
    return {
      wins: solvedKeys.length,
      played: list.length,
      current,
      best,
      points: list.reduce((sum, s) => sum + (Number(s.points) || 0), 0),
    };
  }, [scores, todayKey]);

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Player profile" subtitle="No Ugh" />

      <div className="px-5 space-y-5">
        {scores === null ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Loading your record…</p>
        ) : (
          <>
            <EchoProfileStats {...stats} />
            <EchoTriesChart scores={scores} />
            <div className="space-y-2">
              <h2 className="font-display text-base font-semibold">Game history</h2>
              <EchoHistoryList scores={scores} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}