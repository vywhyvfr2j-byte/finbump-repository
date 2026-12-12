// The game's rules, kept apart from the screen so the same logic can move to a
// native build later without being untangled from React.
import { ANSWERS_BY_LENGTH, isKnownWord } from './words';

export const MAX_TRIES = 6;

// What each hint costs off the solve. One vowel hint and one consonant hint per
// word, so a hint is real help rather than a free pass.
export const HINT_POINTS = { vowel: 10, consonant: 15 };

// Word lengths run on this twenty-puzzle cycle: twelve five-letter words, five
// six-letter and three four-letter, so any twenty words come out at exactly
// 60% / 25% / 15%.
export const LENGTH_CYCLE = [5, 5, 6, 4, 5, 5, 5, 6, 5, 5, 4, 5, 5, 6, 5, 5, 5, 6, 6, 4];

export function lengthForPuzzle(index) {
  const cycle = LENGTH_CYCLE.length;
  return LENGTH_CYCLE[((index % cycle) + cycle) % cycle];
}

// A, E, I, O, U. Everything else — Y included — is a consonant.
export const VOWELS = 'aeiou';

// The puzzle's opening clue: the pattern of vowels and consonants, never the
// letters themselves. "motel" is C V C V C.
export function shapeOf(word) {
  return String(word)
    .toLowerCase()
    .split('')
    .map((c) => (VOWELS.includes(c) ? 'V' : 'C'))
    .join('');
}

// Y sits on the fence — a vowel in "sunny", a consonant in "yacht" — so a guess
// may put it in either kind of slot. Every other letter has to match its slot.
export function fitsShape(word, shape) {
  const w = String(word).toLowerCase();
  if (w.length !== shape.length) return false;
  return w.split('').every((c, i) => c === 'y' || shapeOf(c) === shape[i]);
}

// A guess only has to be a real word. The shape is a clue, never a gate: the
// player may put any letter in any slot, which is what makes a yellow mark —
// right letter, wrong spot — possible at all. (Held to the shape, a guess had
// its vowels in the answer's exact slots, so no vowel could ever come back
// yellow and most real words were refused outright, leaving the board and the
// keyboard unchanged.) Returns why a guess was refused.
export function checkGuess(word) {
  const w = String(word).toLowerCase();
  if (!isKnownWord(w)) return 'unknown';
  return 'ok';
}

// A hinted letter is part of the guess. It holds its own slot on the board and
// the letters the player types fill the slots still open, left to right, so a
// hint taken mid-word never pushes the typed letters out of place.
export function fillGuess(typed, revealed = {}, length) {
  const letters = String(typed).split('');
  let t = 0;
  return Array.from({ length }, (_, i) => revealed[i] || letters[t++] || '');
}

// The puzzle runs on Eastern time, with a new word at midnight and another at
// noon, so a slot is always the word a player would be looking at right now.
const ET = 'America/New_York';

export function puzzleSlot(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ET,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});

  const hour = Number(parts.hour) % 24;
  const y = Number(parts.year);
  const m = Number(parts.month);
  const d = Number(parts.day);
  // Midnight starts the day's first word, noon the second.
  const slot = hour >= 12 ? 1 : 0;

  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const dateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { dateKey, slot, slotKey: `${dateKey}-${slot}`, index: dayNumber * 2 + slot };
}

// One number per word rather than one per day, so the two daily words each get
// their own puzzle number and share line.
export function puzzleNumber(date = new Date()) {
  return puzzleSlot(date).index;
}

// A solve starts at 60 and each try after the first costs 10, so a first-try
// solve is 60, a second-try 50, a third 40, and so on. Hints then come off the
// same total; a miss scores zero.
export function pointsFor({ solved, tries, hintPoints = 0 }) {
  if (!solved) return 0;
  return Math.max(0, 70 - tries * 10 - hintPoints);
}

// A shape only makes a fair puzzle when enough words fit it, so players always
// have room to guess. Answers in a thin shape are never scheduled.
const MIN_WORDS_PER_SHAPE = 8;
const eligibleCache = new Map();

export function eligibleAnswers(length = 5) {
  if (!eligibleCache.has(length)) {
    const words = ANSWERS_BY_LENGTH[length] || [];
    const counts = {};
    words.forEach((w) => {
      const s = shapeOf(w);
      counts[s] = (counts[s] || 0) + 1;
    });
    // Four-letter shapes are thinner by nature, so they ask for a lower floor.
    const floor = length <= 4 ? 6 : MIN_WORDS_PER_SHAPE;
    eligibleCache.set(
      length,
      words.filter((w) => counts[shapeOf(w)] >= floor)
    );
  }
  return eligibleCache.get(length);
}

// The day's word: the length comes from the cycle, the word from that length's
// pool, so the mix of four, five and six letter puzzles holds over time.
export function dailyAnswer(date = new Date()) {
  const index = puzzleNumber(date);
  const length = lengthForPuzzle(index);
  const pool = eligibleAnswers(length);
  if (!pool.length) return (ANSWERS_BY_LENGTH[length] || [])[0];
  return pool[index % pool.length];
}

const RATINGS = ['Genius', 'Sharp', 'Solid', 'Phew'];

// How a solve is rated, by how many tries it took. A hint costs one step of
// rating, so the ladder is real help rather than a free pass.
export function ratingFor(tries, hintLevel = 0) {
  const base = tries <= 2 ? 0 : tries === 3 ? 1 : tries === 4 ? 2 : 3;
  return RATINGS[Math.min(RATINGS.length - 1, base + Math.min(hintLevel, 1))];
}

// Marks each letter correct / present / absent. Counted in two passes so a
// repeated letter is only marked present as many times as it really appears:
// guessing "sassy" against "class" cannot light up three S tiles.
export function scoreGuess(guess, answer) {
  const g = String(guess).toLowerCase();
  const a = String(answer).toLowerCase();
  const marks = Array(a.length).fill('absent');
  const spare = {};

  for (let i = 0; i < a.length; i += 1) {
    if (g[i] === a[i]) marks[i] = 'correct';
    else spare[a[i]] = (spare[a[i]] || 0) + 1;
  }

  for (let i = 0; i < a.length; i += 1) {
    if (marks[i] === 'correct') continue;
    const letter = g[i];
    if (spare[letter] > 0) {
      marks[i] = 'present';
      spare[letter] -= 1;
    }
  }

  return marks;
}

// The emoji grid a player pastes into a message. Vowels are shown round and
// consonants square, matching the tiles on screen.
const SHAPES = {
  correct: { vowel: '🟣', consonant: '🟩' },
  present: { vowel: '🟡', consonant: '🟨' },
  absent: { vowel: '⚪', consonant: '⬜' },
};

export function shareText(puzzleNo, results, guesses, { hintLevel = 0, won = false } = {}) {
  const grid = results
    .map((marks, row) =>
      marks
        .map((mark, i) => {
          const vowel = VOWELS.includes(guesses[row][i]);
          return SHAPES[mark][vowel ? 'vowel' : 'consonant'];
        })
        .join('')
    )
    .join('\n');

  const score = won ? `${results.length}/${MAX_TRIES}` : `X/${MAX_TRIES}`;
  const hint = hintLevel > 0 ? ' 💡' : '';
  return `No Ugh #${puzzleNo} ${score}${hint}\n${grid}`;
}