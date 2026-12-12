// Categories for the jokes library. Every joke in jokes.json carries its own
// category key, so the label list below is the only mapping needed.
import { JOKES } from './jokes';

const LABELS = {
  work_office: 'Work & Office',
  meetings_email: 'Meetings & Email',
  technology: 'Technology',
  home_chores: 'Home & Chores',
  parenting: 'Parenting',
  marriage_partners: 'Marriage & Partners',
  friends_touch: 'Friends & Staying in Touch',
  money_adulting: 'Money & Adulting',
  health_sleep_fitness: 'Health, Sleep & Fitness',
  food_cooking: 'Food & Cooking',
  coffee: 'Coffee',
  travel_commuting: 'Travel & Commuting',
  getting_older: 'Getting Older',
  wordplay_puns: 'Wordplay & Puns',
};

export const JOKE_CATEGORIES = Object.entries(LABELS).map(([key, label]) => ({ key, label }));

export const JOKE_CATEGORY_LABELS = LABELS;

export function jokeCategoryLabel(key) {
  return LABELS[key] || key;
}

// Deduped list of every joke, optionally narrowed to the given categories.
// An empty/missing selection means all categories.
export function buildJokePool(selectedCategories) {
  const sel = Array.isArray(selectedCategories) ? selectedCategories.filter(Boolean) : [];
  const seen = new Set();
  const pool = [];
  JOKES.forEach((j) => {
    const sig = (j.joke || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!sig || seen.has(sig)) return;
    if (sel.length && !sel.includes(j.category)) return;
    seen.add(sig);
    pool.push(j);
  });
  return pool;
}

// Picks the joke for a given day-of-year from the selected pool. A stored
// selection that matches nothing falls back to the whole library.
export function pickJokeForDay(selectedCategories, dayOfYear) {
  let pool = buildJokePool(selectedCategories);
  if (!pool.length) pool = buildJokePool([]);
  if (!pool.length) return null;
  return pool[dayOfYear % pool.length];
}