import React, { useEffect, useRef, useState } from 'react';
import EchoTile from '@/components/echowords/EchoTile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import GameRules from '@/components/echowords/GameRules';
import GameShareButton from '@/components/echowords/GameShareButton';
import { base44 } from '@/api/base44Client';
import { eligibleAnswers, puzzleSlot } from '@/lib/echoWords/logic';
import { isKnownWord, knownWordsOfLength, loadGuessWords } from '@/lib/echoWords/words';
import { Check, RotateCcw, Search, Timer, Trophy } from 'lucide-react';

// Two letters are shown in their places; the player lists as many real words as
// they can that fit the same pattern before the 45 seconds run out. Every word
// found is worth POINTS_PER_WORD.
const HUNT_SECONDS = 45;
const POINTS_PER_WORD = 5;
const BEST_KEY = 'no-ugh:unplugged-best';
const VOWELS = 'AEIOU';

// A layout is only fair when plenty of real words fit it, so no pattern with
// fewer than this many answers is ever shown.
const MIN_MATCHES = 5;

const matchesPattern = (word, puzzle) =>
  word.length === puzzle.length &&
  puzzle.letters.every(({ index, letter }) => word[index] === letter);

// The puzzle comes from a real word: two of its letters are shown where they sit.
const puzzleFrom = (base) => {
  const spots = [];
  while (spots.length < 2) {
    const i = Math.floor(Math.random() * base.length);
    if (!spots.includes(i)) spots.push(i);
  }
  spots.sort((a, b) => a - b);
  return {
    length: base.length,
    letters: spots.map((i) => ({ index: i, letter: base[i] })),
    // The word the layout was cut from. Finding it is the round's win.
    word: base,
  };
};

async function makePuzzle() {
  // The layout is cut from a real 5 or 6 letter word — one of the same answer
  // words the other two games play — so the two shown letters always belong to
  // a word that length. The answers themselves are counted from the full word
  // list, so every word that fits is accepted.
  const bases = [...eligibleAnswers(5), ...eligibleAnswers(6)];
  const words = (await Promise.all([5, 6].map((n) => knownWordsOfLength(n)))).flat();
  let best = null;
  let bestCount = 0;
  // Draw candidates until one clears the floor. Every accepted layout has at
  // least MIN_MATCHES real words to hunt, so no round is ever a dead end.
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const puzzle = puzzleFrom(bases[Math.floor(Math.random() * bases.length)]);
    const count = words.filter((word) => matchesPattern(word, puzzle)).length;
    if (count >= MIN_MATCHES) return puzzle;
    if (count > bestCount) {
      bestCount = count;
      best = puzzle;
    }
  }
  return best;
}

export default function UghUnpluggedGame() {
  const [status, setStatus] = useState('ready'); // ready | playing | over
  const [puzzle, setPuzzle] = useState(null);
  // The clock only runs once the player has actually begun a word: the second
  // letter typed is what starts the 45 seconds, so reading the pattern first
  // costs nothing.
  const [timing, setTiming] = useState(false);
  const [timeLeft, setTimeLeft] = useState(HUNT_SECONDS);
  const [entry, setEntry] = useState('');
  const [found, setFound] = useState([]);
  const [message, setMessage] = useState('');
  const [best, setBest] = useState({ words: 0, points: 0 });
  const inputRef = useRef(null);
  const savedRef = useRef(false);

  useEffect(() => {
    loadGuessWords();
    try {
      const saved = JSON.parse(window.localStorage.getItem(BEST_KEY) || 'null');
      if (saved && typeof saved.words === 'number') setBest(saved);
    } catch {
      /* a missing best is simply a fresh start */
    }
  }, []);

  // One tick a second while the hunt runs — only after the first two letters.
  useEffect(() => {
    if (status !== 'playing' || !timing) return undefined;
    const id = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [status, timing]);

  useEffect(() => {
    if (status === 'playing' && timeLeft === 0) setStatus('over');
  }, [status, timeLeft]);

  // A finished round keeps the player's best list on this device.
  useEffect(() => {
    if (status !== 'over' || found.length <= best.words) return;
    const next = { words: found.length, points: found.length * POINTS_PER_WORD };
    setBest(next);
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(next));
    } catch {
      /* the best is a nicety, never a requirement */
    }
  }, [status, found, best.words]);

  // Every finished hunt is kept on the account, once, so the player's wins show
  // up in their No Ugh history on Home rather than only as a best on this device.
  useEffect(() => {
    if (status !== 'over' || savedRef.current || !puzzle) return;
    savedRef.current = true;
    base44.entities.UnpluggedRound.create({
      dateKey: puzzleSlot().dateKey,
      words: found.length,
      points: found.length * POINTS_PER_WORD,
      won: found.includes(puzzle.word),
    }).catch(() => {});
  }, [status, puzzle, found]);

  useEffect(() => {
    if (status === 'playing') inputRef.current?.focus();
  }, [status]);

  const start = async () => {
    savedRef.current = false;
    setPuzzle(await makePuzzle());
    setFound([]);
    setEntry('');
    setMessage('');
    setTimeLeft(HUNT_SECONDS);
    setTiming(false);
    setStatus('playing');
  };

  const score = found.length * POINTS_PER_WORD;

  const fitsPattern = (guess) => !!puzzle && matchesPattern(guess, puzzle);

  const submit = async (event) => {
    event?.preventDefault();
    if (status !== 'playing' || !puzzle) return;
    const guess = entry.trim().toLowerCase();
    if (!guess) return;
    // The word leaves the field the instant it is submitted, right or wrong, so
    // the next one can be typed straight away and the keyboard never closes
    // while the verdict is worked out.
    setEntry('');
    inputRef.current?.focus();
    // The dictionary is preloaded; waiting on it here, but only briefly, means a
    // slow read can never swallow a word inside the round's clock.
    await Promise.race([
      loadGuessWords(),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);

    if (found.includes(guess)) {
      setMessage('Already on your list');
      return;
    }
    if (!fitsPattern(guess)) {
      setMessage(`Must be ${puzzle.length} letters, with the shown letters in place`);
      return;
    }
    if (!isKnownWord(guess)) {
      setMessage('Not a word I know');
      return;
    }
    setFound((list) => [...list, guess]);
    // The word the pattern was cut from is the round's win.
    if (guess === puzzle.word) {
      setMessage('You found the pattern word!');
      return;
    }
    setMessage('');
  };

  const columns = {
    gridTemplateColumns: `repeat(${puzzle?.length || 1}, minmax(0, 1fr))`,
  };

  return (
    <div className="px-5 mt-3 space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-muted-foreground">
            <Timer size={14} />
            {status === 'playing' && timing ? `${timeLeft}s left` : `${HUNT_SECONDS} seconds`}
          </span>
          <span className="text-sm font-semibold">
            {found.length} {found.length === 1 ? 'word' : 'words'} · {score} pts
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full ${
              status === 'playing' && timeLeft <= 10 ? 'bg-destructive' : 'bg-primary'
            }`}
            style={{ width: `${(timeLeft / HUNT_SECONDS) * 100}%` }}
          />
        </div>
      </div>

      <GameRules game="hunt" />

      {status === 'ready' && (
        <div className="rounded-2xl border border-border bg-card p-5 text-center space-y-3">
          <Search size={26} className="mx-auto text-primary" aria-hidden="true" />
          <p className="font-display text-lg font-semibold">Two letters, 45 seconds</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Two letters are shown in their places. Type as many real words as you can that fit the
            same pattern — same length, same letters in the same spots. Every word is worth{' '}
            {POINTS_PER_WORD} points, so list as many as the clock allows.
          </p>
          {best.words > 0 && (
            <p className="text-xs font-medium text-foreground">
              Your best: {best.words} {best.words === 1 ? 'word' : 'words'} · {best.points} pts
            </p>
          )}
          <Button onClick={start} className="w-full">
            Start Ugh Unplugged!
          </Button>
        </div>
      )}

      {status === 'playing' && puzzle && (
        <div className="space-y-3">
          <div className="grid gap-1.5" style={columns} role="group" aria-label="The pattern">
            {Array.from({ length: puzzle.length }, (_, i) => {
              const shown = puzzle.letters.find((l) => l.index === i);
              const letter = shown ? shown.letter.toUpperCase() : '';
              return (
                <EchoTile
                  key={i}
                  letter={letter}
                  state={shown ? 'correct' : 'empty'}
                  vowel={VOWELS.includes(letter)}
                />
              );
            })}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2">
            <Input
              ref={inputRef}
              value={entry}
              onChange={(e) => {
                const next = e.target.value.replace(/[^a-zA-Z]/g, '');
                setEntry(next);
                if (next.length >= 2) setTiming(true);
              }}
              maxLength={puzzle.length}
              placeholder="Type a word"
              aria-label="Your word"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="uppercase tracking-wider"
            />
            <Button type="submit">Add</Button>
          </form>

          <p className="text-xs text-center text-muted-foreground min-h-[1.25rem]" role="status">
            {message || (!timing ? 'The clock starts with your second letter.' : '')}
          </p>

          {found.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {found.map((w) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1 rounded-full bg-secondary/40 px-2.5 py-1 text-xs font-medium uppercase tracking-wide"
                >
                  <Check size={12} aria-hidden="true" />
                  {w}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {status === 'over' && (
        <div className="rounded-2xl border border-border bg-card p-5 text-center space-y-3">
          <Trophy size={26} className="mx-auto text-accent" aria-hidden="true" />
          <p className="font-display text-lg font-semibold">Time&apos;s up</p>
          <p className="text-sm text-muted-foreground">
            You found <span className="font-semibold text-foreground">{found.length}</span>{' '}
            {found.length === 1 ? 'word' : 'words'} for{' '}
            <span className="font-semibold text-foreground">{score}</span> points.
          </p>
          <p className="text-xs text-muted-foreground">
            {found.length >= best.words && found.length > 0
              ? 'A new personal best!'
              : `Your best: ${best.words} ${best.words === 1 ? 'word' : 'words'} · ${best.points} pts`}
          </p>
          {found.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5">
              {found.map((w) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1 rounded-full bg-secondary/40 px-2.5 py-1 text-xs font-medium uppercase tracking-wide"
                >
                  <Check size={12} aria-hidden="true" />
                  {w}
                </span>
              ))}
            </div>
          )}
          <GameShareButton
            text={`No Ugh · Ugh Unplugged! — I found ${found.length} ${
              found.length === 1 ? 'word' : 'words'
            } for ${score} points in 45 seconds.`}
          />
          <Button onClick={start} className="w-full">
            <RotateCcw size={14} /> Play again
          </Button>
        </div>
      )}
    </div>
  );
}