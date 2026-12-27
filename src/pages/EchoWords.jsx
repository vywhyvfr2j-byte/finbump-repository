import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TopNav from '@/components/TopNav';
import EchoBoard from '@/components/echowords/EchoBoard';
import EchoKeyboard from '@/components/echowords/EchoKeyboard';
import EchoResultCard from '@/components/echowords/EchoResultCard';
import EchoLeaderboard from '@/components/echowords/EchoLeaderboard';
import EchoTriesChart from '@/components/echowords/EchoTriesChart';
import EchoReaction from '@/components/echowords/EchoReaction';
import NoUghDisclaimer from '@/components/echowords/NoUghDisclaimer';
import UghModeGame from '@/components/echowords/UghModeGame';
import UghUnpluggedGame from '@/components/echowords/UghUnpluggedGame';
import GameRules from '@/components/echowords/GameRules';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/lib/AuthContext';
import { isHintTestWindow } from '@/lib/echoWords/testMode';
import {
  HINT_POINTS,
  MAX_TRIES,
  VOWELS,
  checkGuess,
  dailyAnswer,
  fillGuess,
  pointsFor,
  puzzleNumber,
  puzzleSlot,
  ratingFor,
  scoreGuess,
  shapeOf,
  shareText,
} from '@/lib/echoWords/logic';
import { loadGuessWords } from '@/lib/echoWords/words';
import { fetchAllPages } from '@/lib/fetchAll';
import { Lightbulb, Flame, RotateCcw, Sparkles, UserRound } from 'lucide-react';

const STORAGE_KEY = 'no-ugh:day';

const dayKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const RANK = { absent: 0, present: 1, correct: 2 };

export default function EchoWords() {
  const { toast } = useToast();
  const { user } = useAuth();
  // The temporary hint-testing window, admins only (see lib/echoWords/testMode).
  const testMode = user?.role === 'admin' && isHintTestWindow();
  // A new word lands at midnight and again at noon Eastern, so the puzzle is a slot
  // rather than a calendar day. The clock is state, so a rollover swaps the word
  // in place instead of reloading the app.
  const [now, setNow] = useState(() => new Date());
  const puzzle = useMemo(() => puzzleSlot(now), [now]);
  const answer = useMemo(() => dailyAnswer(now), [now]);
  // Today's word sets how wide the board is: four, five or six letters.
  const length = answer.length;
  const shape = useMemo(() => shapeOf(answer), [answer]);
  const puzzleNo = useMemo(() => puzzleNumber(now), [now]);
  // Three games share this page: the daily word, Ugh Mode and Ugh Unplugged!.
  const [tab, setTab] = useState('play');

  const [guesses, setGuesses] = useState([]);
  const [results, setResults] = useState([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState('playing');
  const [message, setMessage] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [hints, setHints] = useState([]);
  // Slots a hint has filled in for the player, by index, so the letter shows on
  // the board and stays there.
  const [revealed, setRevealed] = useState({});
  const [streak, setStreak] = useState({ count: 0, lastWin: null });
  const [stats, setStats] = useState({ played: 0, solved: 0 });
  // The player's own record, for the bar graph under the board. Read again when
  // a board finishes so the new bar is there without a reload.
  const [myScores, setMyScores] = useState(null);

  // The reaction thrown over the board after each guess: "Ugh!" for a miss, a
  // dancing "No Ugh!" for the word or any green letter.
  const [reaction, setReaction] = useState(null);
  const reactionTimer = useRef(null);
  const messageTimer = useRef(null);
  // Guards the moment between pressing Enter and the marks landing on the board.
  const submittingRef = useRef(false);
  const react = (kind, points = 0) => {
    setReaction({ kind, points, id: Date.now() });
    clearTimeout(reactionTimer.current);
    // Finding the word is the moment worth reading: "No Ugh!" and the points
    // stay up for four seconds. A miss is gone in a moment and a half.
    reactionTimer.current = setTimeout(
      () => setReaction(null),
      kind === 'nouguh' ? 4000 : 1500
    );
  };
  useEffect(
    () => () => {
      clearTimeout(reactionTimer.current);
      clearTimeout(messageTimer.current);
    },
    []
  );

  // One word at a time: this word's progress comes back on reload, the next
  // word starts clean, and the streak and stats carry over.
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return;
      if (saved.streak) setStreak(saved.streak);
      if (saved.stats) setStats(saved.stats);
      if (saved.slotKey === puzzle.slotKey && saved.length === answer.length) {
        setGuesses(saved.guesses || []);
        setResults(saved.results || []);
        setStatus(saved.status || 'playing');
        setMessage(saved.message || '');
        // Hints saved before the two buttons existed are plain strings; give
        // them a kind so the buttons and the cost still line up.
        const savedHints = (saved.hints || []).map((h) =>
          typeof h === 'string' ? { kind: 'vowel', text: h } : h
        );
        setHints(savedHints);
        setHintLevel(savedHints.length);
        setRevealed(saved.revealed || {});
      }
    } catch {
      /* a blocked or corrupt store just means a fresh puzzle */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ slotKey: puzzle.slotKey, length, guesses, results, status, message, hintLevel, hints, revealed, streak, stats })
      );
    } catch {
      /* storage is a convenience here, never a requirement */
    }
  }, [guesses, results, status, message, hintLevel, hints, revealed, streak, stats]);

  // The dictionary is read once, up front, so the first guess is never held up.
  useEffect(() => {
    loadGuessWords();
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAllPages(base44.entities.EchoScore, {}, { sort: '-dateKey' })
      .then((records) => {
        if (!cancelled) setMyScores(records);
      })
      .catch(() => {
        if (!cancelled) setMyScores([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Left open across midnight or noon Eastern, the app picks up the new word rather
  // than leaving the finished one on screen — without reloading the page.
  useEffect(() => {
    const check = setInterval(() => {
      if (puzzleSlot(new Date()).slotKey !== puzzle.slotKey) setNow(new Date());
    }, 60 * 1000);
    return () => clearInterval(check);
  }, [puzzle.slotKey]);

  // A rollover starts the new word clean, exactly as reopening the app would.
  const slotRef = useRef(puzzle.slotKey);
  useEffect(() => {
    if (slotRef.current === puzzle.slotKey) return;
    slotRef.current = puzzle.slotKey;
    setGuesses([]);
    setResults([]);
    setCurrent('');
    setStatus('playing');
    setMessage('');
    setHints([]);
    setHintLevel(0);
    setRevealed({});
  }, [puzzle.slotKey]);

  // What the hints taken so far have cost: the vowel 10, the consonant 15.
  // A hint costs its points once, however often the test window lets it be taken.
  const hintPoints = ['vowel', 'consonant'].reduce(
    (sum, kind) => sum + (hints.some((h) => h.kind === kind) ? HINT_POINTS[kind] : 0),
    0
  );
  const usedVowel = hints.some((h) => h.kind === 'vowel');
  const usedConsonant = hints.some((h) => h.kind === 'consonant');

  // The leaderboard reads one record per word played, written once: a reload
  // never counts the same word twice.
  const saveScore = async ({ solved, tries }) => {
    // A test board never reaches the leaderboard.
    if (testMode) return;
    try {
      const page = await base44.entities.EchoScore.filter({ slotKey: puzzle.slotKey }, { limit: 1 });
      if ((page?.items || []).length) return;
      const record = await base44.entities.EchoScore.create({
        slotKey: puzzle.slotKey,
        dateKey: puzzle.dateKey,
        puzzleNo,
        solved,
        tries,
        hintLevel,
        points: pointsFor({ solved, tries, hintPoints }),
      });
      // The graph under the board moves the moment a board ends: the finished
      // board joins the player's record right here, with no second read.
      if (record) setMyScores((list) => [record, ...(list || [])]);
    } catch {
      /* a missed score is never worth interrupting the game */
    }
  };

  const submit = async () => {
    // One guess at a time: a second Enter while the first is still landing must
    // not spend a second try on the same word.
    // The hinted letters are part of the guess; the typed ones fill the rest.
    const filled = fillGuess(current, revealed, length);
    const guess = filled.join('').toLowerCase();
    if (submittingRef.current || status !== 'playing' || filled.some((c) => !c)) return;
    submittingRef.current = true;
    clearTimeout(messageTimer.current);

    // The dictionary is read once when the game opens. Waiting on it here, but
    // only briefly, means a slow network can never swallow a guess: the board
    // always answers with its colours.
    await Promise.race([
      loadGuessWords(),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);

    // A guess only has to be a word the game knows. A refused guess never costs
    // a try, so a typo or an invented word is simply handed back to the player.
    const verdict = checkGuess(guess);
    // An unrecognised word is called out plainly for a couple of seconds, then
    // settles into a quiet reminder so the board is clear for the next guess.
    if (verdict === 'unknown') {
      submittingRef.current = false;
      setMessage('I don’t know that word');
      messageTimer.current = setTimeout(
        () => setMessage('Your previous guess was not recognized'),
        2000
      );
      return;
    }

    const nextGuesses = [...guesses, guess];
    const won = guess === answer;
    const marks = scoreGuess(guess, answer);
    setGuesses(nextGuesses);
    setResults([...results, marks]);
    setCurrent('');
    setMessage('');

    // Only finding the word earns "No Ugh!" — shown with the points it scored —
    // and every other guess gets the groan.
    react(
      won ? 'nouguh' : 'ugh',
      won ? pointsFor({ solved: true, tries: nextGuesses.length, hintPoints }) : 0
    );

    if (won) {
      setStatus('won');
      setStreak((s) =>
        s.lastWin === dayKey() ? s : { count: s.lastWin === dayKey(-1) ? s.count + 1 : 1, lastWin: dayKey() }
      );
      setStats((s) => ({ played: s.played + 1, solved: s.solved + 1 }));
      saveScore({ solved: true, tries: nextGuesses.length });
    } else if (nextGuesses.length >= MAX_TRIES) {
      setStatus('lost');
      setStats((s) => ({ played: s.played + 1, solved: s.solved }));
      saveScore({ solved: false, tries: nextGuesses.length });
    }
    submittingRef.current = false;
  };

  // The slots a hint has not filled are the ones the player types into.
  const openSlots = length - Object.keys(revealed).length;

  // The typed letters fill the slots a hint has not already filled, left to
  // right, so this is the slot the next letter would land in.
  const openIndexes = Array.from({ length }, (_, i) => i).filter((i) => !revealed[i]);
  const nextSlot = openIndexes[current.length];

  const handleKey = (key) => {
    if (status !== 'playing') return;
    if (key === 'enter') submit();
    else if (key === 'back') setCurrent((c) => c.slice(0, -1));
    else if (/^[a-z]$/.test(key)) {
      if (current.length >= openSlots || nextSlot === undefined) return;
      // Vowels go in the round slots and consonants in the square ones. Y is the
      // one letter that fits either, so it is never refused.
      const wantsVowel = shape[nextSlot] === 'V';
      if (key !== 'y' && wantsVowel !== VOWELS.includes(key)) {
        setMessage(
          wantsVowel ? 'A round slot takes a vowel.' : 'A square slot takes a consonant.'
        );
        return;
      }
      setMessage('');
      setCurrent((c) => c + key);
    }
  };

  // Physical keyboard too, so it plays naturally on a laptop.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (status !== 'playing') return;
      // A word being typed into a field belongs to that field: the board must
      // not swallow its backspaces and enters (Ugh Unplugged! has its own input
      // on this page).
      const field = event.target;
      if (
        field &&
        (field.tagName === 'INPUT' || field.tagName === 'TEXTAREA' || field.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        handleKey('enter');
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleKey('back');
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        handleKey(event.key.toLowerCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keyStates = {};
  results.forEach((marks, row) => {
    guesses[row].split('').forEach((letter, i) => {
      const known = keyStates[letter];
      if (!known || RANK[marks[i]] > RANK[known]) keyStates[letter] = marks[i];
    });
  });
  // A hinted letter is known to be right, so its key turns green straight away.
  Object.values(revealed).forEach((letter) => {
    keyStates[letter] = 'correct';
  });

  // One vowel hint and one consonant hint per word, each on its own button, so a
  // player who already sees every vowel can go straight for a consonant. A hint
  // only ever reveals something new — a slot a guess has already turned green is
  // skipped, so it never spends itself repeating a letter the player already has.
  const takeHint = (kind) => {
    if (status !== 'playing') return;
    // One of each per word — except inside the test window, where the same hint
    // can be taken again and again to check every slot.
    if (!testMode && (hints.length >= 2 || hints.some((h) => h.kind === kind))) return;
    const letters = answer.split('');
    // A slot a hint already filled, or a guess already turned green, is never
    // offered again — a hint always reveals something the player does not have.
    const known = new Set(Object.keys(revealed).map(Number));
    results.forEach((marks) =>
      marks.forEach((mark, i) => {
        if (mark === 'correct') known.add(i);
      })
    );

    const wantsVowel = kind === 'vowel';
    const slot = letters.findIndex(
      (c, i) => (wantsVowel ? VOWELS.includes(c) : !VOWELS.includes(c)) && !known.has(i)
    );
    if (slot === -1) {
      setMessage(
        wantsVowel
          ? 'Every vowel is already showing — the consonant hint will help more.'
          : 'Every consonant is already showing.'
      );
      return;
    }
    // The letter lands in its slot on the board as well as in the line below it,
    // and a letter already typed past that slot is dropped so the guess still
    // fits the word.
    setRevealed((r) => ({ ...r, [slot]: letters[slot] }));
    setCurrent((c) => c.slice(0, Math.max(0, length - (Object.keys(revealed).length + 1))));
    setHints((h) => [...h, { kind, text: `Slot ${slot + 1} is ${letters[slot].toUpperCase()}.` }]);
    setHintLevel((n) => Math.min(2, n + 1));
  };

  // Test window only: puts a clean board back on screen, so the hints can be
  // checked again on the same word without waiting for the next one.
  const resetTestBoard = () => {
    setGuesses([]);
    setResults([]);
    setCurrent('');
    setStatus('playing');
    setMessage('');
    setHints([]);
    setHintLevel(0);
    setRevealed({});
  };

  const share = async () => {
    const grid = shareText(puzzleNo, results, guesses, { hintLevel, won: status === 'won' });
    const streakLine = streak.count > 0 ? `\n${streak.count} day streak` : '';
    const text = `${grid}${streakLine}\nhttps://finbump-memory.base44.app/no-ugh`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      toast({ title: 'Result copied — paste it anywhere' });
    } catch {
      /* the player dismissed the share sheet */
    }
  };

  const finished = status !== 'playing';

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      {/* A tab root: there is nothing behind it to go back to. */}
      <TopNav
        title="GAMES"
        subtitle="New words at midnight and noon Eastern"
        back={false}
        right={
          <Link
            to="/no-ugh/profile"
            aria-label="Your player profile"
            className="flex items-center justify-center w-11 h-11 rounded-full hover:bg-secondary/60 "
          >
            <UserRound size={20} />
          </Link>
        }
      />

      <EchoReaction reaction={reaction} />

      {/* Three ways to play, side by side. */}
      <div className="px-5 mt-1">
        <div className="grid grid-cols-3 gap-1 rounded-full border border-border bg-card p-1" role="tablist">
          {[
            ['play', 'No Ugh!'],
            ['ugh', 'Ugh Mode'],
            ['hunt', 'Ugh Unplugged!'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`min-h-[2.5rem] rounded-full px-1 text-xs font-medium leading-tight  ${
                tab === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'play' && (
      <div className="px-5 mt-1 space-y-4">
        {/* The streak sits at the very top: it is the reason to come back
            tomorrow, so it should be the first thing a player sees. */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Your streak</p>
            <p className="font-display text-2xl font-semibold leading-tight">
              {streak.count} day{streak.count === 1 ? '' : 's'}
            </p>
            <p className="text-xs text-muted-foreground">
              {streak.count > 0
                ? 'Keep it going — solve a word every day.'
                : 'Solve a word today to start one.'}
            </p>
          </div>
          <Flame size={30} className="shrink-0 text-accent" aria-hidden="true" />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Puzzle #{puzzleNo} · {puzzle.slot === 0 ? 'midnight' : 'noon'} word · {length} letters</span>
          <span className="inline-flex items-center gap-1">
            <Sparkles size={13} className="text-primary" />
            {stats.solved} of {stats.played} solved
          </span>
        </div>

        {/* The clue the whole puzzle hangs on: shape only, never letters. */}
        <div className="rounded-2xl border border-border bg-card p-3 text-center space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Today&apos;s shape</p>
          <div className="flex items-center justify-center gap-1.5">
            {shape.split('').map((slot, i) => (
              <span
                key={i}
                className={`flex items-center justify-center w-7 h-7 border text-[11px] font-semibold text-muted-foreground ${
                  slot === 'V' ? 'rounded-full' : 'rounded-[5px]'
                }`}
              >
                {slot}
              </span>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Every guess must be a real word, with a vowel in each round slot and a consonant in each square one. Y can fill either.
          </p>
        </div>

        {/* The board and the keyboard are one block, so the keyboard's pinned
            place ends with the board instead of running on under the rules and
            the chart below. */}
        <div className="space-y-4">
        <EchoBoard guesses={guesses} results={results} current={current} shape={shape} revealed={revealed} />

        {message && !finished && (
          <p className="text-xs text-center text-muted-foreground" role="status">
            {message}
          </p>
        )}

        {finished ? (
          <EchoResultCard
            won={status === 'won'}
            answer={answer}
            streak={streak}
            stats={stats}
            puzzleNo={puzzleNo}
            score={status === 'won' ? ratingFor(guesses.length, hintLevel) : null}
            nextWord={puzzle.slot === 0 ? 'Next word at noon Eastern' : 'Next word at midnight Eastern'}
            onShare={share}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => takeHint('vowel')}
                disabled={usedVowel && !testMode}
                className="h-10 text-xs"
              >
                <Lightbulb size={14} />
                {usedVowel && !testMode ? 'Vowel used' : `Vowel (-${HINT_POINTS.vowel})`}
              </Button>
              <Button
                variant="outline"
                onClick={() => takeHint('consonant')}
                disabled={usedConsonant && !testMode}
                className="h-10 text-xs"
              >
                <Lightbulb size={14} />
                {usedConsonant && !testMode ? 'Consonant used' : `Consonant (-${HINT_POINTS.consonant})`}
              </Button>
            </div>
            <p className="text-center text-[11px] text-muted-foreground">
              {MAX_TRIES - guesses.length} {MAX_TRIES - guesses.length === 1 ? 'try' : 'tries'} left
            </p>
            {hints.length > 0 && (
              <div className="space-y-1 text-center">
                {hints.map((h, i) => (
                  <p key={i} className="text-xs text-muted-foreground">
                    {h.text}
                  </p>
                ))}
              </div>
            )}
            {/* The keyboard stays in view while the next word is chosen: it rides
                at the foot of the screen, clear of the tab bar, and stops at the
                end of the board so the leaderboard below scrolls past it. */}
            <div className="sticky bottom-[calc(5.5rem_+_env(safe-area-inset-bottom))] z-20 -mx-5 px-5 pt-2 pb-1 bg-background border-t border-border">
              <EchoKeyboard keyStates={keyStates} onKey={handleKey} disabled={finished} />
            </div>
          </>
        )}
        </div>

        {testMode && (
          <div className="space-y-1.5">
            <p className="text-center text-[11px] text-muted-foreground">
              Test mode — take either hint as often as you like. This board is not saved to the
              leaderboard, and the window closes on its own.
            </p>
            <Button variant="outline" className="w-full h-10 text-xs" onClick={resetTestBoard}>
              <RotateCcw size={14} />
              Start a fresh test board
            </Button>
          </div>
        )}

        <GameRules game="daily" />

        {myScores && <EchoTriesChart scores={myScores} />}
      </div>
      )}

      {tab === 'ugh' && <UghModeGame />}
      {tab === 'hunt' && <UghUnpluggedGame />}

      {/* The leaderboard sits at the bottom, under the three games. */}
      <div className="px-5 mt-4">
        <EchoLeaderboard />
      </div>

      {/* Fun-not-a-contest note plus the copyright and trademark line, shown
          under the games and the leaderboard. */}
      <div className="px-5 mt-4">
        <NoUghDisclaimer />
      </div>
    </div>
  );
}