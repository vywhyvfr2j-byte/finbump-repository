import { puzzleSlot } from '@/lib/echoWords/logic';

// The player's No Ugh history, laid out one column per day. Both bonus games
// record on the same Eastern-time day key the daily word uses, so the two
// histories line up on the same strip.
export const HISTORY_DAYS = 14;

// Oldest day first, ending today. Each entry carries the day's short label for
// the strip's tooltip and its position on the key the games store.
export function lastDays(count = HISTORY_DAYS, now = new Date()) {
  const days = [];
  for (let back = count - 1; back >= 0; back -= 1) {
    const date = new Date(now.getTime() - back * 24 * 60 * 60 * 1000);
    const { dateKey } = puzzleSlot(date);
    days.push({
      dateKey,
      isToday: back === 0,
      label: new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        month: 'short',
        day: 'numeric',
      }).format(date),
    });
  }
  return days;
}

// A day's Ugh Mode rounds (0–3) and whether an Ugh Unplugged hunt was won,
// counted from the records the two games write.
export function summariseHistory(days, modeRounds, unpluggedRounds) {
  const roundsByDay = new Map();
  for (const round of modeRounds ?? []) {
    if (!round?.dateKey) continue;
    roundsByDay.set(round.dateKey, (roundsByDay.get(round.dateKey) ?? 0) + 1);
  }
  const winsByDay = new Set();
  for (const round of unpluggedRounds ?? []) {
    if (round?.dateKey && round.won) winsByDay.add(round.dateKey);
  }

  return days.map((day) => ({
    ...day,
    rounds: roundsByDay.get(day.dateKey) ?? 0,
    won: winsByDay.has(day.dateKey),
  }));
}