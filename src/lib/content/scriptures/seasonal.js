// Seasonal scripture — a few weeks each year carry passages chosen for the day
// rather than the usual day-of-year rotation. Every tradition the app offers has
// its own set: Thanksgiving week, Advent, Christmas, Lent, Holy Week, Easter and
// Ascension for Christian readers; Thanksgiving and the Hebrew festivals for
// Jewish readers; Ramadan, the two Eids and Ashura for Muslim readers; Diwali,
// Holi, Janmashtami and Navratri for Hindu readers; Vesak, Losar and Asalha Puja
// for Buddhist readers; Vaisakhi and Gurpurab (Sikh) or Naw-Rúz and Ridván
// (Bahá'í) for the traditions kept under "Other".
//
// The pools live in ./pools (built from library.json); the lunar festival dates
// live in ./seasons. Dates come from three places: the Christian year
// is computed (Easter and Thanksgiving), the Hebrew and Islamic dates are read
// from the calendar itself through Intl, and the lunar Hindu, Buddhist and Sikh
// festival days are listed per year. Every other day keeps its normal rotation.

import {
  CHRISTIAN_THANKSGIVING, CHRISTIAN_LENT, CHRISTIAN_ADVENT, CHRISTIAN_CHRISTMAS,
  CHRISTIAN_HOLY_WEEK, CHRISTIAN_EASTER, CHRISTIAN_EASTER_SEASON,
  JEWISH_THANKSGIVING, JEWISH_ROSH_HASHANAH, JEWISH_YOM_KIPPUR,
  JEWISH_PASSOVER, JEWISH_HANUKKAH, JEWISH_SHAVUOT,
  MUSLIM_RAMADAN, MUSLIM_LAYLAT_AL_QADR, MUSLIM_EID_AL_FITR,
  MUSLIM_EID_AL_ADHA, MUSLIM_ASHURA,
  HINDU_DIWALI, HINDU_HOLI, HINDU_JANMASHTAMI, HINDU_NAVRATRI,
  BUDDHIST_VESAK, BUDDHIST_LOSAR, BUDDHIST_ASALHA,
  SIKH_VAISAKHI, SIKH_GURPURAB, BAHAI_NAWRUZ, BAHAI_RIDVAN,
} from './pools';
import { DIWALI_DAYS, HOLI_DAYS, JANMASHTAMI_DAYS, NAVRATRI_DAYS } from './seasons/hindu';
import { VESAK_DAYS, LOSAR_DAYS, ASALHA_DAYS } from './seasons/buddhist';
import { GURPURAB_DAYS } from './seasons/other';

function dateOnly(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysSince(from, to) {
  return Math.round((dateOnly(to) - dateOnly(from)) / 86400000);
}

function dayOfYear(date) {
  return Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
}

// Picks from a pool by index, wrapping so a window's nth day gets its own verse.
function pick(pool, index) {
  if (!pool || !pool.length) return null;
  return pool[((index % pool.length) + pool.length) % pool.length];
}

// US Thanksgiving: the fourth Thursday of November.
function thanksgivingDay(year) {
  const first = new Date(year, 10, 1);
  const offset = (4 - first.getDay() + 7) % 7; // 4 = Thursday
  return new Date(year, 10, 1 + offset + 21);
}

// Easter Sunday (Gregorian calendar), from which Holy Week and Ascension follow.
function easterDay(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

// Reads the calendar date the way a tradition counts it, straight from the
// platform's own calendar support (no hard-coded tables to drift out of date).
let formatters = null;
function calendarDate(calendar, date, monthStyle = 'long') {
  try {
    if (!formatters) formatters = {};
    const key = `${calendar}-${monthStyle}`;
    if (!formatters[key]) {
      formatters[key] = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, {
        day: 'numeric', month: monthStyle, year: 'numeric',
      });
    }
    const parts = formatters[key].formatToParts(date);
    const read = (type) => parts.find((p) => p.type === type)?.value;
    return { day: Number(read('day')), month: read('month'), year: Number(read('year')) };
  } catch {
    return null;
  }
}

// Hebrew months come back as names ("Tishri", "Nisan", "Adar I"); Islamic ones
// as numbers, which is exactly what each check below expects.
function hebrewDate(date) {
  return calendarDate('hebrew', date);
}

// Islamic months are read as numbers (1-12); the Umm al-Qura calendar is the
// one Saudi Arabia uses, and the plain tabular one is the fallback.
function islamicDate(date) {
  return calendarDate('islamic-umalqura', date, 'numeric') || calendarDate('islamic', date, 'numeric');
}

// The day offset of `today` inside a window around a listed festival day:
// `before` days leading up to it, `after` days past it (both inclusive).
function windowIndex(table, year, today, before, after) {
  const entry = table[year];
  if (!entry) return null;
  const delta = daysSince(today, new Date(year, entry[0], entry[1]));
  if (delta >= -after && delta <= before) return delta + after;
  return null;
}

function christianSeason(today) {
  const year = today.getFullYear();

  // The week before Thanksgiving and the day itself (eight days).
  const daysToThanksgiving = daysSince(today, thanksgivingDay(year));
  if (daysToThanksgiving >= 0 && daysToThanksgiving <= 7) {
    return pick(CHRISTIAN_THANKSGIVING, 7 - daysToThanksgiving);
  }

  const easter = easterDay(year);
  const daysToEaster = daysSince(today, easter);

  // Lent: Ash Wednesday (46 days before Easter) through the Saturday before
  // Palm Sunday.
  if (daysToEaster >= 8 && daysToEaster <= 46) return pick(CHRISTIAN_LENT, 46 - daysToEaster);

  // Holy Week (Palm Sunday to Holy Saturday), then Easter Day, then the season
  // through Ascension.
  if (daysToEaster > 0 && daysToEaster <= 7) return pick(CHRISTIAN_HOLY_WEEK, 7 - daysToEaster);
  if (daysToEaster === 0) return CHRISTIAN_EASTER[0];
  const daysSinceEaster = -daysToEaster;
  if (daysSinceEaster >= 1 && daysSinceEaster <= 39) return pick(CHRISTIAN_EASTER_SEASON, daysSinceEaster - 1);

  // Christmas Day carries the birth and the manger; the three weeks before it
  // (December 4 to 24) carry Advent.
  if (daysSince(today, new Date(year, 11, 25)) === 0) return CHRISTIAN_CHRISTMAS[0];
  const daysIntoAdvent = daysSince(new Date(year, 11, 4), today);
  if (daysIntoAdvent >= 0 && daysIntoAdvent < 21) return pick(CHRISTIAN_ADVENT, daysIntoAdvent);

  return null;
}

function jewishSeason(today) {
  const year = today.getFullYear();

  const daysToThanksgiving = daysSince(today, thanksgivingDay(year));
  if (daysToThanksgiving >= 0 && daysToThanksgiving <= 7) {
    return pick(JEWISH_THANKSGIVING, 7 - daysToThanksgiving);
  }

  const h = hebrewDate(today);
  if (!h || !h.month) return null;
  const { month, day } = h;

  if (month === 'Tishri' && day >= 1 && day <= 2) return pick(JEWISH_ROSH_HASHANAH, day);
  if (month === 'Tishri' && day === 10) return pick(JEWISH_YOM_KIPPUR, 0);
  if (month === 'Nisan' && day >= 15 && day <= 22) return pick(JEWISH_PASSOVER, day - 15);
  if (month === 'Kislev' && day >= 25) return pick(JEWISH_HANUKKAH, day - 25);
  if (month === 'Tevet' && day <= 2) return pick(JEWISH_HANUKKAH, day + 6);
  if (month === 'Sivan' && day >= 6 && day <= 7) return pick(JEWISH_SHAVUOT, day - 6);

  return null;
}

function muslimSeason(today) {
  const i = islamicDate(today);
  if (!i || !i.month) return null;
  const month = Number(i.month);
  const day = i.day;

  // Ramadan is the whole ninth month; its last ten nights hold the Night of
  // Decree.
  if (month === 9) {
    if (day >= 25) return pick(MUSLIM_LAYLAT_AL_QADR, day - 25);
    return pick(MUSLIM_RAMADAN, day);
  }
  if (month === 10 && day <= 3) return pick(MUSLIM_EID_AL_FITR, day - 1);
  if (month === 12 && day >= 10 && day <= 13) return pick(MUSLIM_EID_AL_ADHA, day - 10);
  if (month === 1 && (day === 9 || day === 10)) return pick(MUSLIM_ASHURA, day - 9);

  return null;
}

function hinduSeason(today) {
  const year = today.getFullYear();

  const diwali = windowIndex(DIWALI_DAYS, year, today, 2, 2);
  if (diwali !== null) return pick(HINDU_DIWALI, diwali);

  const holi = windowIndex(HOLI_DAYS, year, today, 0, 1);
  if (holi !== null) return pick(HINDU_HOLI, holi);

  const janmashtami = windowIndex(JANMASHTAMI_DAYS, year, today, 0, 1);
  if (janmashtami !== null) return pick(HINDU_JANMASHTAMI, janmashtami);

  const navratri = windowIndex(NAVRATRI_DAYS, year, today, 0, 8);
  if (navratri !== null) return pick(HINDU_NAVRATRI, navratri);

  return null;
}

function buddhistSeason(today) {
  const year = today.getFullYear();

  const vesak = windowIndex(VESAK_DAYS, year, today, 1, 1);
  if (vesak !== null) return pick(BUDDHIST_VESAK, vesak);

  const losar = windowIndex(LOSAR_DAYS, year, today, 0, 2);
  if (losar !== null) return pick(BUDDHIST_LOSAR, losar);

  const asalha = windowIndex(ASALHA_DAYS, year, today, 0, 1);
  if (asalha !== null) return pick(BUDDHIST_ASALHA, asalha);

  return null;
}

// "Other" covers whatever tradition the member typed. The festivals the calendar
// can place are Vaisakhi and Gurpurab for Sikhs, Naw-Rúz and Ridván for Bahá'ís;
// anyone else keeps the normal rotation.
function otherSeason(today, otherLabel) {
  const year = today.getFullYear();
  const label = (otherLabel || '').toLowerCase();

  if (/sikh|khalsa|nanak|gurdwara/.test(label)) {
    const vaisakhi = daysSince(today, new Date(year, 3, 13));
    if (vaisakhi >= -1 && vaisakhi <= 1) return pick(SIKH_VAISAKHI, vaisakhi + 1);
    const gurpurab = windowIndex(GURPURAB_DAYS, year, today, 0, 1);
    if (gurpurab !== null) return pick(SIKH_GURPURAB, gurpurab);
    return null;
  }

  if (/bah[aá]['’]?[ií]|bab[ií]/.test(label)) {
    const nawRuz = daysSince(today, new Date(year, 2, 20));
    if (nawRuz >= -1 && nawRuz <= 1) return pick(BAHAI_NAWRUZ, nawRuz + 1);
    const ridvan = daysSince(today, new Date(year, 3, 21));
    if (ridvan >= -11 && ridvan <= 0) return pick(BAHAI_RIDVAN, ridvan + 11);
    return null;
  }

  return null;
}

// Returns the verse for today when the date falls in a seasonal window, or null
// so the caller keeps its normal rotation. `otherLabel` is the tradition a
// member typed under "Other" (e.g. "Sikh", "Bahá'í").
export function pickSeasonalScripture(tradition, date = new Date(), otherLabel = '') {
  const today = dateOnly(date);
  switch (tradition) {
    case 'christian': return christianSeason(today);
    case 'jewish': return jewishSeason(today);
    case 'muslim': return muslimSeason(today);
    case 'hindu': return hinduSeason(today);
    case 'buddhist': return buddhistSeason(today);
    case 'other': return otherSeason(today, otherLabel);
    default: return null;
  }
}