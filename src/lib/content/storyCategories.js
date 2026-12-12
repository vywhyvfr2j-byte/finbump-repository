// Categorization + dedupe for the daily "A true story" feed.
//
// Every story in stories.json carries its own category, so nothing is inferred
// from position or keywords. The pool is deduped by story text so the same
// story is never listed twice, and a stored category selection that no longer
// matches anything falls back to the whole library rather than showing nothing.
import { STORIES } from './stories';

const LABELS = {
  family: 'Family',
  kindness: 'Kindness',
  friendship: 'Friendship',
  animals: 'Animals',
  sports: 'Sports',
  science_invention: 'Science & invention',
  rescue_courage: 'Rescue & courage',
  space: 'Space',
  medicine: 'Medicine',
  arts_literature: 'Arts & literature',
  teachers_mentors: 'Teachers & mentors',
  history: 'History',
  love_marriage: 'Love & marriage',
  kids_difference: 'Kids making a difference',
  music: 'Music',
};

export const STORY_CATEGORIES = Object.entries(LABELS).map(([key, label]) => ({ key, label }));

export const STORY_CATEGORY_LABELS = LABELS;

// Categories the app could add later. Nothing is missing from the current set,
// so the picker's suggestion footer stays hidden until there is something to
// suggest.
export const SUGGESTED_CATEGORIES = [];

export function categorizeStory(story) {
  return story?.category || 'other';
}

function collect(selected) {
  const seen = new Set();
  const pool = [];
  STORIES.forEach((s) => {
    const sig = (s.story || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!sig || seen.has(sig)) return; // dedupe exact-duplicate story text
    if (selected && !selected.includes(s.category)) return;
    seen.add(sig);
    pool.push(s);
  });
  return pool;
}

let poolCache = null;
let poolCacheKey = '';

// Returns the deduped story pool filtered to the selected categories. An
// empty/missing selection means all categories.
export function buildStoryPool(selectedCategories) {
  const sel = Array.isArray(selectedCategories) ? selectedCategories.filter(Boolean) : [];
  const cacheKey = sel.length ? sel.slice().sort().join('|') : 'ALL';
  if (poolCache && poolCacheKey === cacheKey) return poolCache;

  let pool = collect(sel.length ? sel : null);
  // A selection saved before the category set changed may match nothing.
  if (!pool.length && sel.length) pool = collect(null);

  poolCache = pool;
  poolCacheKey = cacheKey;
  return pool;
}

// Picks the story for a given day-of-year from the (deduped) selected pool.
// Because the pool holds no duplicate entries, the same story is never shown
// twice within a single pass; 400 stories comfortably cover a year.
export function pickStoryForDay(selectedCategories, dayOfYear) {
  const pool = buildStoryPool(selectedCategories);
  if (!pool.length) return null;
  return pool[dayOfYear % pool.length];
}