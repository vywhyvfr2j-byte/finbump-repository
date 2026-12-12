import React from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, LogOut } from 'lucide-react';

// The shared "startup did not finish" screen.
//
// Every gate that can hold the app on its loading skeleton falls back to this,
// so the wait always ends somewhere a member can act: try again, or clear a
// session that cannot load. A stale or half-written token is one of the things
// that holds startup forever, which is why signing out is offered here and not
// only on the login screen.
export default function StartupRecovery({
  title = 'FinBump is taking longer than expected',
  message = "The app didn't finish loading. That is usually a brief connection problem, and trying again normally clears it.",
  onRetry,
}) {
  const retry = onRetry || (() => window.location.reload());

  // Removing the stored tokens needs no network call, so this works even when
  // the server is what is unreachable. The reload then opens the app signed
  // out, which is the way back in for a session that cannot be verified.
  const signOut = () => {
    try {
      window.localStorage.removeItem('base44_access_token');
      window.localStorage.removeItem('token');
    } catch {
      // Storage disabled: the reload below is still the way forward.
    }
    window.location.reload();
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-10 bg-background text-center">
      <div className="w-full max-w-sm space-y-4">
        <h1 className="font-display text-xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{message}</p>
        <Button onClick={retry} className="w-full h-12 rounded-xl">
          <RefreshCw size={16} />
          Try again
        </Button>
        <Button variant="outline" onClick={signOut} className="w-full h-11 rounded-xl">
          <LogOut size={16} />
          Sign out and start over
        </Button>
      </div>
    </div>
  );
}