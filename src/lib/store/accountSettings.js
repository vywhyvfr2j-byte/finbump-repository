// Settings that belong to the member, not to this browser.
//
// The app's settings blob is cached per account in localStorage, and a sign-out,
// an account switch or a new device leaves nothing behind — so the daily
// encouragement choices (the faith tradition above all) used to vanish and the
// scripture came back empty even though it had been set up. These keys are
// mirrored onto the member's UserPreference record instead, which follows the
// account everywhere.
export const ACCOUNT_SETTING_KEYS = [
  'dailyEncouragement',
  'encouragementStory',
  'encouragementMessage',
  'encouragementScripture',
  'encouragementJoke',
  'storyCategories',
  'jokeCategories',
  'faithTradition',
  'faithTraditionOther',
  'scriptureSubject',
];

// The stored values for those keys. Ones the account never saved are skipped, so
// a device default is never overwritten with an empty value.
export function pickAccountSettings(prefs) {
  const out = {};
  if (!prefs) return out;
  ACCOUNT_SETTING_KEYS.forEach((key) => {
    if (prefs[key] !== undefined && prefs[key] !== null) out[key] = prefs[key];
  });
  return out;
}