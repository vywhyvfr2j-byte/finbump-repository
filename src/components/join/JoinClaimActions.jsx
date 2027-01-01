import React from 'react';
import { signInWithProvider } from '@/lib/authMfaFlow';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import GoogleIcon from '@/components/GoogleIcon';
import AppleIcon from '@/components/AppleIcon';

// The three ways to claim a seat, in the order most invited people want them:
// two taps with Google or Apple, or an email and password.
export default function JoinClaimActions({ returnTo }) {
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        onClick={() => signInWithProvider('google', returnTo)}
        className="w-full h-12 rounded-xl"
      >
        <GoogleIcon className="w-5 h-5 mr-2" />
        Continue with Google
      </Button>
      <Button
        variant="outline"
        onClick={() => signInWithProvider('apple', returnTo)}
        className="w-full h-12 rounded-xl"
      >
        <AppleIcon className="w-5 h-5 mr-2" />
        Continue with Apple
      </Button>

      <div className="flex items-center gap-2 py-1 text-[11px] uppercase tracking-wide text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button asChild className="w-full h-12 rounded-xl">
        <Link to={`/register?returnTo=${encodeURIComponent(returnTo)}`}>Create my account</Link>
      </Button>
      <Button asChild variant="ghost" className="w-full h-11 rounded-xl">
        <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`}>
          I already have an account
        </Link>
      </Button>
      <p className="text-[11px] text-muted-foreground">
        You'll come straight back here, and your seat turns on by itself.
      </p>
    </div>
  );
}