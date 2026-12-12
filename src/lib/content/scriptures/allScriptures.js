// Every passage the app ships, assembled in one place for the browse-and-
// download screen: each tradition's core teachings, its seasonal readings, and
// its full day-of-year library — all from library.json.

import { TRADITIONS, SCRIPTURE_LIBRARIES } from './libraries';
import { CORE_TEACHINGS, SCRIPTURE_LIBRARY } from './pools';

export const SCRIPTURE_SECTIONS = TRADITIONS.map((t) => ({
  key: t.key,
  label: t.label,
  sections: [
    { label: 'Core teachings', verses: CORE_TEACHINGS[t.key] || [] },
    ...(SCRIPTURE_LIBRARY[t.key]?.seasons || []),
    { label: 'Full library', verses: SCRIPTURE_LIBRARIES[t.key] || [] },
  ].filter((s) => s.verses.length),
}));

// Flat list for search and download. A passage that appears twice (a core
// teaching also kept in the full library) is listed once, where it first shows.
export function flattenScriptures() {
  const rows = [];
  const seen = new Set();
  SCRIPTURE_SECTIONS.forEach((t) => {
    t.sections.forEach((s) => {
      s.verses.forEach((v) => {
        const text = v.text || v.scripture || '';
        const key = `${t.key}|${text}`;
        if (!text || seen.has(key)) return;
        seen.add(key);
        rows.push({
          tradition: t.key,
          traditionLabel: t.label,
          section: s.label,
          reference: v.reference || '',
          text,
          explanation: v.scriptureExplanation || '',
        });
      });
    });
  });
  return rows;
}