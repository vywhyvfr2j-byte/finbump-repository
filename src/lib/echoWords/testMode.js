// A short testing window for the two hints. While it is open, an admin can take
// the vowel and the consonant hint as often as they like in both No Ugh! and Ugh
// Mode, No Ugh! offers a fresh board on demand, and Ugh Mode's three-rounds-a-day
// limit is lifted. Nothing from a test run is written to the leaderboard, and real
// players never see any of it — the whole thing is off for anyone who is not an
// admin, and it closes by itself on the date below.
//
// To end the test early, move the date to a moment that has already passed.
export const HINT_TEST_UNTIL = new Date('2026-12-19T23:59:59-06:00');

export function isHintTestWindow(now = new Date()) {
  return now.getTime() <= HINT_TEST_UNTIL.getTime();
}