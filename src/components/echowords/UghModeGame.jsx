import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import EchoTile from '@/components/echowords/EchoTile';
import EchoKeyboard from '@/components/echowords/EchoKeyboard';
import GameRules from '@/components/echowords/GameRules';
import GameShareButton from '@/components/echowords/GameShareButton';
import UghModeSettings, { DIFFICULTIES } from '@/components/echowords/UghModeSettings';
import MissedWordsList from '@/components/echowords/MissedWordsList';
import { Button } from '@/components/ui/button';
import { VOWELS, eligibleAnswers, fillGuess, puzzleSlot, scoreGuess, shapeOf } from '@/lib/echoWords/logic';
import { isKnownWord, loadGuessWords } from '@/lib/echoWords/words';
import { useAuth } from '@/lib/AuthContext';
import { isHintTestWindow } from '@/lib/echoWords/testMode';
import { Lightbulb, RotateCcw, Timer, Zap } from 'lucide-react';

// One word a round. The clock starts on the player's second letter, solving it
// inside the difficulty's speed window adds a bonus, and the clock running out
// ends the round. The player picks the difficulty (how long a round lasts) and
// the word length before each round.
const DEFAULT_DIFFICULTY = 'medium';
const DEFAULT_LENGTH = 5;
const POINTS_PER_WORD = 10;
const SPEED_BONUS = 5;
// Pressing Start gives a 10-second countdown to get ready before the word is
// played.
const PRE_ROUND_SECONDS = 10;
// Three rounds a day, resetting with the first word at midnight Eastern — the
// same schedule the daily words keep.
const ROUNDS_PER_DAY = 3;
// The missed words stay on screen as the player goes, six at most: the oldest
// drops off as each new one is added.
const MISSED_LIST_MAX = 6;

// A round's word comes from the length the player picked.
function pickWord(length) {
  const pool = eligibleAnswers(length);
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function UghModeGame() {
  const { user } = useAuth();
  // The temporary hint-testing window, admins only (see lib/echoWords/testMode):
  // hints repeat and rounds can be replayed without touching the leaderboard.
  const testMode = user?.role === 'admin' && isHintTestWindow();
  const [slot] = useState(() => puzzleSlot(new Date()));
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);
  const [length, setLength] = useState(DEFAULT_LENGTH);
  const level = DIFFICULTIES.find((d) => d.key === difficulty) || DIFFICULTIES[1];
  const [status, setStatus] = useState('ready'); // ready | countdown | playing | won | over
  const [countdown, setCountdown] = useState(PRE_ROUND_SECONDS);
  // The clock is held until the player types their second letter, so reading the
  // word costs them nothing.
  const [clockRunning, setClockRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(DIFFICULTIES[1].seconds);
  const [word, setWord] = useState('');
  const [current, setCurrent] = useState('');
  // Wrong guesses, each with its green/yellow/gray marks, so a player can narrow
  // the word down like they do on the daily board.
  const [attempts, setAttempts] = useState([]);
  // One vowel hint and one consonant hint a round, filled onto the board.
  const [hints, setHints] = useState([]);
  const [revealed, setRevealed] = useState({});
  const [points, setPoints] = useState(0);
  const [todayBonus, setTodayBonus] = useState(0);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [roundsLoaded, setRoundsLoaded] = useState(false);
  const [message, setMessage] = useState('');
  // The word stays hidden after a timeout until the player asks for it.
  const [revealAnswer, setRevealAnswer] = useState(false);
  // Words the clock ran out on, newest last.
  const [missedWords, setMissedWords] = useState([]);
  const savedRef = useRef(false);
  const clockRunningRef = useRef(false);
  // When the clock started, so the speed bonus is judged on the word itself.
  const wordStartRef = useRef(Date.now());

  // The dictionary is fetched up front so the guess is never held up, and
  // today's bonus already earned is shown before the round starts.
  useEffect(() => {
    loadGuessWords();
    base44.entities.UghBonus.filter({ dateKey: slot.dateKey }, { limit: 50 })
      .then((page) => {
        const items = page?.items || [];
        setTodayBonus(items.reduce((sum, b) => sum + (Number(b.points) || 0), 0));
        setRoundsPlayed(items.length);
      })
      .catch(() => {})
      .finally(() => setRoundsLoaded(true));
  }, [slot.dateKey]);

  // One tick a second while the clock runs.
  useEffect(() => {
    if (status !== 'playing' || !clockRunning) return undefined;
    const id = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [status, clockRunning]);

  useEffect(() => {
    if (status === 'playing' && timeLeft === 0) setStatus('over');
  }, [status, timeLeft]);

  // The get-ready countdown between Start and the round itself.
  useEffect(() => {
    if (status !== 'countdown') return undefined;
    const id = setInterval(() => setCountdown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === 'countdown' && countdown === 0) setStatus('playing');
  }, [status, countdown]);

  // Every round is recorded once it ends, even a scoreless one, because the
  // record is also what counts the three rounds a player gets each day.
  useEffect(() => {
    if ((status !== 'won' && status !== 'over') || savedRef.current) return;
    // A test round never reaches the leaderboard, so it costs none of the day's three.
    if (testMode) return;
    savedRef.current = true;
    base44.entities.UghBonus.create({
      dateKey: slot.dateKey,
      points,
      wordsSolved: status === 'won' ? 1 : 0,
    })
      .then(() => {
        setRoundsPlayed((n) => n + 1);
        setTodayBonus((t) => t + points);
      })
      .catch(() => {});
  }, [status, points, slot.dateKey, roundsPlayed]);

  // A round that ends on the clock adds its word to the missed list, keeping
  // only the six most recent.
  useEffect(() => {
    if (status !== 'over' || !word) return;
    setMissedWords((list) => [...list, word].slice(-MISSED_LIST_MAX));
  }, [status, word]);

  const start = () => {
    if (!testMode && roundsPlayed >= ROUNDS_PER_DAY) return;
    savedRef.current = false;
    clockRunningRef.current = false;
    setClockRunning(false);
    setPoints(0);
    setCurrent('');
    setAttempts([]);
    setHints([]);
    setRevealed({});
    setMessage('');
    setRevealAnswer(false);
    setTimeLeft(level.seconds);
    setWord(pickWord(length));
    setCountdown(PRE_ROUND_SECONDS);
    setStatus('countdown');
  };

  const submit = async () => {
    // A hinted letter is part of the guess; the typed letters fill the rest.
    const filled = fillGuess(current, revealed, word.length);
    const guess = filled.join('').toLowerCase();
    if (status !== 'playing' || !word || filled.some((c) => !c)) return;
    // The dictionary is preloaded; waiting on it here, but only briefly, means a
    // slow read can never swallow a guess, so the board always answers with its
    // colours.
    await Promise.race([
      loadGuessWords(),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);

    if (guess === word) {
      const elapsed = (Date.now() - wordStartRef.current) / 1000;
      const speed = elapsed < level.speedWindow ? SPEED_BONUS : 0;
      setPoints(POINTS_PER_WORD + speed);
      setMessage(speed ? 'Solved with the speed bonus!' : 'Solved!');
      setStatus('won');
      return;
    }

    setCurrent('');
    if (!isKnownWord(guess)) {
      setMessage('Not a word');
      return;
    }
    // A real word that misses still earns its marks: green for a letter in the
    // right spot, yellow for one that belongs elsewhere in the word.
    setAttempts((list) => [...list, { guess, marks: scoreGuess(guess, word) }]);
    setMessage('');
  };

  // The same two hints the daily board has, filled straight onto the board: one
  // vowel and one consonant a round, each revealing a slot the player has not
  // already turned green. Scoring is untouched.
  const takeHint = (kind) => {
    if (status !== 'playing' || !word) return;
    // One of each a round — except inside the test window, where a hint can be
    // taken again and again to check every slot.
    if (!testMode && hints.includes(kind)) return;
    const letters = word.split('');
    const known = new Set(Object.keys(revealed).map(Number));
    attempts.forEach((attempt) =>
      attempt.marks.forEach((mark, i) => {
        if (mark === 'correct') known.add(i);
      })
    );
    const wantsVowel = kind === 'vowel';
    const slot = letters.findIndex(
      (c, i) => (wantsVowel ? VOWELS.includes(c) : !VOWELS.includes(c)) && !known.has(i)
    );
    if (slot === -1) {
      setMessage(
        wantsVowel ? 'Every vowel is already showing.' : 'Every consonant is already showing.'
      );
      return;
    }
    setRevealed((r) => ({ ...r, [slot]: letters[slot] }));
    setCurrent((c) => c.slice(0, Math.max(0, word.length - (Object.keys(revealed).length + 1))));
    setHints((list) => [...list, kind]);
  };

  const handleKey = (key) => {
    if (status !== 'playing') return;
    if (key === 'enter') {
      submit();
    } else if (key === 'back') {
      setCurrent((c) => c.slice(0, -1));
    } else if (/^[a-z]$/.test(key)) {
      setMessage('');
      setCurrent((c) => {
        if (c.length >= word.length - Object.keys(revealed).length) return c;
        const next = c + key;
        // The second letter is what starts the clock.
        if (!clockRunningRef.current && next.length === 2) {
          clockRunningRef.current = true;
          wordStartRef.current = Date.now();
          setClockRunning(true);
        }
        return next;
      });
    }
  };

  // Physical keyboard too, so it plays naturally on a laptop.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (status !== 'playing') return;
      // Never take keys away from a field the player is typing in.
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

  const shape = word ? shapeOf(word) : '';
  const letters = fillGuess(current, revealed, word.length);
  const lowTime = status === 'playing' && timeLeft <= 10;
  const roundsLeft = Math.max(0, ROUNDS_PER_DAY - roundsPlayed);
  const columns = {
    gridTemplateColumns: `repeat(${Math.max(word.length, 1)}, minmax(0, 1fr))`,
  };

  // Each letter key wears the best result it has had for this word, so a ruled
  // out letter stops being worth trying.
  const RANK = { absent: 0, present: 1, correct: 2 };
  const keyStates = {};
  attempts.forEach((attempt) => {
    attempt.guess.split('').forEach((letter, i) => {
      const mark = attempt.marks[i];
      const known = keyStates[letter];
      if (!known || RANK[mark] > RANK[known]) keyStates[letter] = mark;
    });
  });
  // A hinted letter is known to be right, so its key turns green straight away.
  Object.values(revealed).forEach((letter) => {
    keyStates[letter] = 'correct';
  });

  return (
    <div className="px-5 mt-3 space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-muted-foreground">
            <Timer size={14} />
            {status === 'ready'
              ? `${level.seconds} seconds, one word`
              : status === 'countdown'
                ? `Get ready — ${countdown}s`
                : status === 'playing' && !clockRunning
                ? 'Clock starts on your second letter'
                : `${timeLeft}s left`}
          </span>
          <span className="text-sm font-semibold">{points} pts</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full ${
              lowTime ? 'bg-destructive' : 'bg-primary'
            }`}
            style={{ width: `${(timeLeft / level.seconds) * 100}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Bonus points today: <span className="font-semibold text-foreground">{todayBonus}</span> ·{' '}
          {roundsLeft} of {ROUNDS_PER_DAY} rounds left
        </p>
        {testMode && (
          <p className="text-[11px] text-muted-foreground">
            Test mode — hints repeat and rounds can be replayed. Nothing here is saved to the
            leaderboard, and the window closes on its own.
          </p>
        )}
      </div>

      <MissedWordsList words={missedWords} />

      <GameRules game="ugh" />

      {status !== 'playing' && status !== 'countdown' && (
        <UghModeSettings
          difficulty={difficulty}
          onDifficulty={setDifficulty}
          length={length}
          onLength={setLength}
        />
      )}

      {status === 'ready' && (
        <div className="rounded-2xl border border-border bg-card p-5 text-center space-y-3">
          <Zap size={26} className="mx-auto text-primary" aria-hidden="true" />
          {!roundsLoaded ? (
            <p className="text-sm text-muted-foreground">Loading today&apos;s rounds…</p>
          ) : roundsLeft === 0 && !testMode ? (
            <>
              <p className="font-display text-lg font-semibold">
                That&apos;s all three rounds for today
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Ugh Mode comes back with the midnight Eastern word. You earned {todayBonus} bonus
                points today.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/no-ugh">Back to today&apos;s word</Link>
              </Button>
            </>
          ) : (
            <>
              <p className="font-display text-lg font-semibold">
                One {length}-letter word. {level.seconds} seconds.
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Solve the word and earn {POINTS_PER_WORD} bonus points for today&apos;s board, plus{' '}
                {SPEED_BONUS} more if you solve it inside {level.speedWindow} seconds. The clock
                starts when you type your second letter; if the {level.seconds} seconds run out, the
                round is over.
                Guesses are marked like the daily board: green for a letter in the right spot, yellow
                for a letter that belongs elsewhere.
              </p>
              <p className="text-xs font-medium text-foreground">
                {roundsLeft} of {ROUNDS_PER_DAY} rounds left today — resets with the midnight Eastern word.
              </p>
              <Button onClick={start} className="w-full">
                Start Ugh Mode
              </Button>
            </>
          )}
        </div>
      )}

      {status === 'countdown' && (
        <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Get ready</p>
          <p className="font-display text-5xl font-semibold leading-none">{countdown}</p>
          <p className="text-xs text-muted-foreground">
            One {length}-letter word, {level.seconds} seconds. The clock starts on your second
            letter.
          </p>
        </div>
      )}

      {status === 'playing' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>One word this round</span>
            <span>
              {word.length} letters · {shape.split('').join(' ')}
            </span>
          </div>

          {/* Every guess stays on the board, newest under the last, until the
              word is solved or the clock runs out. The cap only keeps the
              keyboard reachable once the list gets long. */}
          <div
            className="space-y-1.5 max-h-[45vh] overflow-y-auto"
            role="group"
            aria-label="Your guesses"
          >
            {attempts.map((attempt, r) => (
              <div key={`${attempt.guess}-${r}`} className="grid gap-1.5" style={columns}>
                {attempt.marks.map((mark, i) => (
                  <EchoTile
                    key={i}
                    letter={attempt.guess[i]}
                    state={mark}
                    vowel={shape[i] === 'V'}
                  />
                ))}
              </div>
            ))}
            <div className="grid gap-1.5 rounded-lg ring-1 ring-primary/30" style={columns}>
              {letters.map((letter, i) => (
                <EchoTile
                  key={i}
                  letter={letter}
                  state={revealed[i] ? 'hinted' : letter ? 'filled' : 'empty'}
                  vowel={shape[i] === 'V'}
                />
              ))}
            </div>
          </div>

          <p className="text-xs text-center text-muted-foreground min-h-[1.25rem]" role="status">
            {message || (!clockRunning ? 'The clock starts on your second letter.' : '')}
          </p>

          <EchoKeyboard keyStates={keyStates} onKey={handleKey} disabled={false} />

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="h-10 text-xs"
              onClick={() => takeHint('vowel')}
              disabled={hints.includes('vowel') && !testMode}
            >
              <Lightbulb size={14} />
              {hints.includes('vowel') && !testMode ? 'Vowel used' : 'Vowel hint'}
            </Button>
            <Button
              variant="outline"
              className="h-10 text-xs"
              onClick={() => takeHint('consonant')}
              disabled={hints.includes('consonant') && !testMode}
            >
              <Lightbulb size={14} />
              {hints.includes('consonant') && !testMode ? 'Consonant used' : 'Consonant hint'}
            </Button>
          </div>
        </div>
      )}

      {(status === 'won' || status === 'over') && (
        <div className="rounded-2xl border border-border bg-card p-5 text-center space-y-3">
          <p className="font-display text-lg font-semibold">
            {status === 'won' ? 'You got it!' : 'The clock ran out'}
          </p>
          {status === 'won' ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-display text-lg font-semibold uppercase tracking-wider text-foreground">
                {word}
              </span>{' '}
              · earned <span className="font-semibold text-foreground">+{points}</span>
              {points > POINTS_PER_WORD ? ' with the speed bonus' : ''}
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                You earned <span className="font-semibold text-foreground">+{points}</span> bonus
                points this round.
              </p>
              {revealAnswer ? (
                <p className="text-sm text-muted-foreground">
                  The word was{' '}
                  <span className="font-display text-lg font-semibold uppercase tracking-wider text-foreground">
                    {word}
                  </span>
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Want to see the word you were on?</p>
                  <Button variant="outline" className="w-full" onClick={() => setRevealAnswer(true)}>
                    Show the answer
                  </Button>
                </div>
              )}
            </>
          )}
          <div className="flex flex-col gap-2">
            {status === 'won' && (
              <GameShareButton
                text={`No Ugh · Ugh Mode — I got “${word}” for +${points} points${
                  points > POINTS_PER_WORD ? ' with the speed bonus' : ''
                }. ${todayBonus} bonus points today. Can you beat that?`}
              />
            )}
            {roundsLeft > 0 || testMode ? (
              <Button onClick={start}>
                <RotateCcw size={14} /> Play again ({roundsLeft} of {ROUNDS_PER_DAY} left)
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">
                That&apos;s all three rounds for today — back at midnight Eastern.
              </p>
            )}
            <Button asChild variant="outline">
              <Link to="/no-ugh">Back to today&apos;s word</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}