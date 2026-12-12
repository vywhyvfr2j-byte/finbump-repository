import React, { useState, useEffect, useRef } from 'react';
import { useKeepsake } from '@/lib/keepsakeStore';
import { Lock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { isAppLockSet, verifyAppLockPin } from '@/lib/appLockPin';

export default function PrivacyShieldGate() {
  const { settings } = useKeepsake();
  const [locked, setLocked] = useState(() => isAppLockSet());
  const [showBlur, setShowBlur] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);
  const lockSetRef = useRef(isAppLockSet());

  // Keep the gate in sync with the settings toggle.
  useEffect(() => {
    lockSetRef.current = isAppLockSet();
  }, [locked]);

  // Frost the app whenever it is backgrounded, so the recents snapshot is blurred.
  useEffect(() => {
    if (!settings.privacyBlur) { setShowBlur(false); return; }
    const onVis = () => setShowBlur(document.visibilityState === 'hidden');
    const onHide = () => setShowBlur(true);
    const onShow = () => setShowBlur(false);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('blur', onHide);
    window.addEventListener('focus', onShow);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('blur', onHide);
      window.removeEventListener('focus', onShow);
    };
  }, [settings.privacyBlur]);

  // Re-lock when the app is backgrounded then returns, if app lock is on.
  useEffect(() => {
    if (!settings.appLockEnabled) return;
    let bg = false;
    const onVis = () => {
      if (document.visibilityState === 'hidden') bg = true;
      else if (document.visibilityState === 'visible' && bg && lockSetRef.current) {
        setLocked(true);
        bg = false;
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [settings.appLockEnabled]);

  const submit = async () => {
    if (checking) return;
    setChecking(true);
    const ok = await verifyAppLockPin(pin).catch(() => false);
    setChecking(false);
    if (ok) {
      setLocked(false);
      setPin('');
      setError(false);
    } else {
      setError(true);
      setPin('');
    }
  };

  if (locked) {
    return (
      <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-xs text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center mb-4">
            <Lock size={26} className="text-primary" />
          </div>
          <p className="font-heading text-lg font-semibold mb-1">FinBump is locked</p>
          <p className="text-xs text-muted-foreground mb-4">Enter your 4-digit PIN to unlock the app.</p>
          <Input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            autoFocus
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(false); }}
            onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
            placeholder="••••"
            className="text-center text-2xl tracking-[0.5em] h-14 mb-2"
          />
          {error && <p className="text-xs text-destructive mb-2">Incorrect PIN. Try again.</p>}
          <Button onClick={submit} disabled={pin.length !== 4 || checking} className="w-full h-11 rounded-xl">
            {checking ? 'Checking…' : 'Unlock'}
          </Button>
        </div>
      </div>
    );
  }

  if (showBlur) {
    return <div className="fixed inset-0 z-[90] bg-background/40" aria-hidden="true" />;
  }

  return null;
}