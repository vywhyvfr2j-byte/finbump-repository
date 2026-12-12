// One place that knows every scripture library the app ships, plus the core
// teachings that sit at the top of each one. The passages themselves live in
// library.json (see ./pools); this file only names them for the rest of the app.

import { SCRIPTURE_LIBRARY, CORE_TEACHINGS } from './pools';

export { CORE_TEACHINGS };

export const TRADITIONS = [
  { key: 'christian', label: 'Christian' },
  { key: 'jewish', label: 'Jewish' },
  { key: 'muslim', label: 'Muslim' },
  { key: 'hindu', label: 'Hindu' },
  { key: 'buddhist', label: 'Buddhist' },
  { key: 'other', label: 'Other' },
];

export const SCRIPTURE_LIBRARIES = {
  christian: SCRIPTURE_LIBRARY.christian.library,
  jewish: SCRIPTURE_LIBRARY.jewish.library,
  muslim: SCRIPTURE_LIBRARY.muslim.library,
  hindu: SCRIPTURE_LIBRARY.hindu.library,
  buddhist: SCRIPTURE_LIBRARY.buddhist.library,
  other: SCRIPTURE_LIBRARY.other.library,
};

export function traditionLabel(key) {
  return TRADITIONS.find((t) => t.key === key)?.label || '';
}

export function coreTeachingsFor(key) {
  return CORE_TEACHINGS[key] || [];
}

export function versesForTradition(key) {
  return SCRIPTURE_LIBRARIES[key] || [];
}

// A verse is identified by its own text, so the same passage starred from the
// core teachings or the full library is one favorite, not two.
export function verseId(verse) {
  return verse.scripture;
}