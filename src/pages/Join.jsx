import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import BrandLogo from '@/components/BrandLogo';
import JoinClaimActions from '@/components/join/JoinClaimActions';
import JoinMembership from '@/components/join/JoinMembership';
import JoinSteps from '@/components/join/JoinSteps';
import JoinPurchaserLink from '@/components/join/JoinPurchaserLink';
import JoinFaq from '@/components/join/JoinFaq';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, Gift, Loader2, RefreshCw } from 'lucide-react';

const normalise = (value) => String(value || '').trim().toUpperCase();

// Where an invitation link lands. The seat code arrives in the URL, so the
// invited person never types it. Signing in with Google or Apple is offered
// first — two taps, no password, no emailed code — and the seat is claimed
// automatically on arrival, so there is nothing left to press once they are
// back here. A code sent without its link can still be typed in.
export default function Join() {
  const params = new URLSearchParams(window.location.search);
  const [code, setCode] = useState(normalise(params.get('code')));
  const [from] = useState((params.get('from') || '').trim());
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState('checking'); // checking | signedOut | claiming | done | failed
  // The tier the code actually grants ('basic' | 'premium'), reported by the
  // server when the seat is claimed — a Basic family seat must never read
  // "Premium".
  const [tier, setTier] = useState('');
  const [error, setError] = useState('');
  const claimStarted = useRef(false);

  const fromName = from.split(/\s+/)[0];
  const returnTo = code
    ? `/join?code=${encodeURIComponent(code)}${from ? `&from=${encodeURIComponent(from)}` : ''}`
    : '/join';

  const claim = async (value) => {
    setPhase('claiming');
    setError('');
    try {
      const res = await base44.functions.invoke('redeem-pass-code', { code: value });
      const data = res?.data || res;
      if (data?.error) {
        setError(data.error);
        setPhase('failed');
        return;
      }
      setTier(data?.tier === 'basic' ? 'basic' : data?.tier === 'premium' ? 'premium' : '');
      setPhase('done');
      setTimeout(() => {
        window.location.href = '/';
      }, 1400);
    } catch (e) {
      setError(
        e?.response?.data?.error || e?.message || 'We could not turn on your seat. Please try again.',
      );
      setPhase('failed');
    }
  };

  // A seat plus a session means there is nothing to decide: claim it, so the
  // invited person never has to press a second button after signing in.
  useEffect(() => {
    let cancelled = false;
    base44.auth
      .isAuthenticated()
      .then((signedIn) => {
        if (cancelled) return;
        if (signedIn && code) {
          if (!claimStarted.current) {
            claimStarted.current = true;
            claim(code);
          }
          return;
        }
        setPhase('signedOut');
      })
      .catch(() => {
        if (!cancelled) setPhase('signedOut');
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  // A code typed in, for the invitation that arrived by word of mouth or a text
  // whose link was lost.
  const applyCode = (event) => {
    event?.preventDefault?.();
    const value = normalise(typed);
    if (!value) return;
    const url = `/join?code=${encodeURIComponent(value)}${from ? `&from=${encodeURIComponent(from)}` : ''}`;
    window.history.replaceState({}, document.title, url);
    claimStarted.current = false;
    setPhase('checking');
    setCode(value);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start px-6 py-10 bg-background">
      <div className="w-full max-w-md space-y-5 text-center">
        <BrandLogo size={56} />

        {!code ? (
          <form onSubmit={applyCode} className="space-y-3">
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold">Enter your invite code</h1>
              <p className="text-sm text-muted-foreground">
                It came with your invitation and looks like KS-AB3XK9.
              </p>
            </div>
            <Input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="KS-AB3XK9"
              autoCapitalize="characters"
              autoComplete="off"
              className="h-12 rounded-xl text-center tracking-widest"
            />
            <Button type="submit" disabled={!normalise(typed)} className="w-full h-12 rounded-xl">
              Continue
            </Button>
            <Button asChild variant="ghost" className="w-full h-11 rounded-xl">
              <Link to="/welcome">See what FinBump is</Link>
            </Button>
            <JoinPurchaserLink />
          </form>
        ) : phase === 'done' ? (
          <div className="space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center">
              <Check size={30} className="text-primary" />
            </div>
            <h1 className="font-display text-2xl font-semibold">
              {tier === 'basic'
                ? 'Your Basic membership is on'
                : tier === 'premium'
                  ? 'Your Premium membership is on'
                  : 'Your seat is on'}
            </h1>
            <p className="text-sm text-muted-foreground">Taking you into FinBump…</p>
          </div>
        ) : phase === 'claiming' ? (
          <div className="space-y-3">
            <Loader2 size={24} className="mx-auto text-muted-foreground" />
            <h1 className="font-display text-2xl font-semibold">Turning on your membership…</h1>
            <p className="text-sm text-muted-foreground">One moment. Nothing to pay.</p>
          </div>
        ) : phase === 'failed' ? (
          <div className="space-y-3">
            <h1 className="font-display text-2xl font-semibold">Your seat isn't on yet</h1>
            <p className="text-sm text-destructive">{error}</p>
            <Button onClick={() => claim(code)} className="w-full h-12 rounded-xl">
              <RefreshCw size={16} />
              Try again
            </Button>
            {/* Clearing the code in place: navigating to the same route never
                re-mounts the page, so the old code stayed on screen and the
                button looked dead. */}
            <Button
              variant="outline"
              className="w-full h-11 rounded-xl"
              onClick={() => {
                window.history.replaceState({}, document.title, '/join');
                claimStarted.current = false;
                setError('');
                setTyped('');
                setPhase('checking');
                setCode('');
              }}
            >
              Use a different code
            </Button>
          </div>
        ) : phase === 'checking' ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 size={20} className="text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center">
                <Gift size={26} className="text-accent" />
              </div>
              <h1 className="font-display text-2xl font-semibold">
                {fromName ? `${fromName} saved you a seat` : "You've been invited"}
              </h1>
              <p className="text-sm text-muted-foreground">
                Your FinBump membership is already covered. Nothing to pay, no card needed.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-3">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Your seat</p>
              <p className="text-lg font-semibold tracking-widest mt-1">{code}</p>
              <p className="text-[11px] text-muted-foreground mt-1">One seat, saved for you.</p>
            </div>

            <JoinClaimActions returnTo={returnTo} />

            <JoinMembership />
            <JoinSteps />
            <JoinPurchaserLink />
            <JoinFaq />

            <p className="text-center text-[11px] text-muted-foreground">
              <Link to="/user-guide" className="underline underline-offset-2">
                Read the full user guide
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}