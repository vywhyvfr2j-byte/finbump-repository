// One source of truth for every passage the app ships: the corrected scripture
// library (library.json), arranged per tradition into the core teachings, the
// seasonal pools the calendar picks from, and the full day-of-year rotation.

import RAW from './library.json';

// Each stored passage keeps its reference, its text and its interpretation
// apart. `scripture` is the single line the daily verse and notifications show.
const decorate = (list) =>
  list.map((v) => ({
    reference: v.reference,
    text: v.text,
    scripture: `${v.text} \u2014 ${v.reference}`,
    scriptureExplanation: v.scriptureExplanation,
  }));

export const SCRIPTURE_LIBRARY = Object.fromEntries(
  Object.entries(RAW).map(([key, t]) => [
    key,
    {
      core: decorate(t.core),
      seasons: t.seasons.map((s) => ({ label: s.label, verses: decorate(s.verses) })),
      library: decorate(t.library),
    },
  ]),
);

const normalize = (s) => s.toLowerCase().replace(/[^a-z]/g, '');

function season(key, label) {
  const sets = SCRIPTURE_LIBRARY[key]?.seasons || [];
  const wanted = normalize(label);
  // Exact label first, then the labelled variant ("Vaisakhi (Sikh)").
  const set =
    sets.find((s) => normalize(s.label) === wanted) ||
    sets.find((s) => normalize(s.label).includes(wanted));
  return set ? set.verses : [];
}

export const CORE_TEACHINGS = Object.fromEntries(
  Object.entries(SCRIPTURE_LIBRARY).map(([key, t]) => [key, t.core]),
);

// Seasonal pools, named for the festival each covers.
export const CHRISTIAN_THANKSGIVING = season('christian', 'Thanksgiving');
export const CHRISTIAN_LENT = season('christian', 'Lent');
export const CHRISTIAN_ADVENT = season('christian', 'Advent');
export const CHRISTIAN_CHRISTMAS = season('christian', 'Christmas');
export const CHRISTIAN_HOLY_WEEK = season('christian', 'Holy Week');
export const CHRISTIAN_EASTER = season('christian', 'Easter');
export const CHRISTIAN_EASTER_SEASON = season('christian', 'Easter season');

export const JEWISH_THANKSGIVING = season('jewish', 'Thanksgiving');
export const JEWISH_ROSH_HASHANAH = season('jewish', 'Rosh Hashanah');
export const JEWISH_YOM_KIPPUR = season('jewish', 'Yom Kippur');
export const JEWISH_PASSOVER = season('jewish', 'Passover');
export const JEWISH_HANUKKAH = season('jewish', 'Hanukkah');
export const JEWISH_SHAVUOT = season('jewish', 'Shavuot');

export const MUSLIM_RAMADAN = season('muslim', 'Ramadan');
export const MUSLIM_LAYLAT_AL_QADR = season('muslim', 'Laylat al-Qadr');
export const MUSLIM_EID_AL_FITR = season('muslim', 'Eid al-Fitr');
export const MUSLIM_EID_AL_ADHA = season('muslim', 'Eid al-Adha');
export const MUSLIM_ASHURA = season('muslim', 'Ashura');

export const HINDU_DIWALI = season('hindu', 'Diwali');
export const HINDU_HOLI = season('hindu', 'Holi');
export const HINDU_JANMASHTAMI = season('hindu', 'Janmashtami');
export const HINDU_NAVRATRI = season('hindu', 'Navratri');

export const BUDDHIST_VESAK = season('buddhist', 'Vesak');
export const BUDDHIST_LOSAR = season('buddhist', 'Losar');
export const BUDDHIST_ASALHA = season('buddhist', 'Asalha Puja');

export const SIKH_VAISAKHI = season('other', 'Vaisakhi');
export const SIKH_GURPURAB = season('other', 'Gurpurab');
export const BAHAI_NAWRUZ = season('other', 'Naw-Ruz');
export const BAHAI_RIDVAN = season('other', 'Ridvan');