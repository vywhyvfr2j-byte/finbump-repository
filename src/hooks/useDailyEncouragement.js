import { useEffect, useRef, useState } from 'react';
import { pickDailyContent, encouragementDayKey } from '@/lib/dailyContent';

// Daily encouragement now uses pre-written static content libraries that
// rotate deterministically by day-of-year. No LLM calls, zero integration
// credits consumed. Content is picked once per day and pushed into the store
// so buildNotifications can include it in the in-app notification feed.
//
// Cache: the picked content is persisted in localStorage keyed by day-of-year
// + settings hash so it's available instantly on app open — before the hook
// even runs. This eliminates the first-render flash where content is null.
// v2: scripture now shows even before a faith tradition is stored, so content
// cached by v1 (which could be missing its verse) must not be reused.
const CACHE_KEY = 'keepsake_daily_encouragement_v2';

// The day a set of content belongs to. It starts at 6:00am, so the verse
// refreshes every morning at six rather than at midnight — see dailyContent.js.
function todayKey() {
  return encouragementDayKey();
}

function settingsHash({ faithTradition, faithTraditionOther, scriptureSubject, wantStory, wantMessage, wantScripture, wantJoke, storyCategories, jokeCategories }) {
  return [
    faithTradition,
    faithTraditionOther,
    scriptureSubject,
    wantStory,
    wantMessage,
    wantScripture,
    wantJoke,
    (storyCategories || []).join(','),
    (jokeCategories || []).join(','),
  ].join('|');
}

function loadCached(dayKey, hash) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.dayKey === dayKey && parsed.hash === hash) return parsed.content;
    return null;
  } catch {
    return null;
  }
}

function saveCached(dayKey, hash, content) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ dayKey, hash, content }));
  } catch {
    // ignore quota errors
  }
}

export function useDailyEncouragement({ enabled, faithTradition, faithTraditionOther, scriptureSubject, encouragementStory, encouragementMessage, encouragementScripture, encouragementJoke, storyCategories, jokeCategories, setContent }) {
  const setContentRef = useRef(setContent);
  setContentRef.current = setContent;

  // The day the shown content belongs to. It is watched rather than read once,
  // so the verse rolls over on its own at midnight — hours before 6am — even
  // when the app is left open or resumed from the background.
  const [dayKey, setDayKey] = useState(todayKey);

  // Normalize toggles — undefined/null defaults to true (backward compatible).
  const wantStory = encouragementStory !== false;
  const wantMessage = encouragementMessage !== false;
  const wantScripture = encouragementScripture !== false;
  const wantJoke = encouragementJoke !== false;

  useEffect(() => {
    const syncDay = () => setDayKey((prev) => {
      const next = todayKey();
      return next === prev ? prev : next;
    });
    const id = setInterval(syncDay, 60 * 1000);
    window.addEventListener('focus', syncDay);
    document.addEventListener('visibilitychange', syncDay);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', syncDay);
      document.removeEventListener('visibilitychange', syncDay);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      setContentRef.current(null);
      return;
    }

    // If every item is toggled off, there's nothing to show.
    if (!wantStory && !wantMessage && !wantScripture && !wantJoke) {
      setContentRef.current(null);
      return;
    }

    const hash = settingsHash({ faithTradition, faithTraditionOther, scriptureSubject, wantStory, wantMessage, wantScripture, wantJoke, storyCategories, jokeCategories });

    // Try the cache first — instant content on app open.
    const cached = loadCached(dayKey, hash);
    if (cached) {
      setContentRef.current(cached);
      return;
    }

    // Cache miss — pick fresh content and persist it for the rest of the day.
    const content = pickDailyContent({
      faithTradition,
      faithTraditionOther,
      scriptureSubject,
      wantStory,
      wantMessage,
      wantScripture,
      wantJoke,
      storyCategories,
      jokeCategories,
    });

    saveCached(dayKey, hash, content);
    setContentRef.current(content);
  }, [enabled, faithTradition, faithTraditionOther, scriptureSubject, wantStory, wantMessage, wantScripture, wantJoke, storyCategories, jokeCategories, dayKey]);
}