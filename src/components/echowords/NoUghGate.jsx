import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { isPremiumUser } from '@/lib/isPremium';
import { useActiveTrial } from '@/hooks/useActiveTrial';
import { paymentAsksPaused } from '@/lib/paymentPause';
import { isAndroidAccessOnly } from '@/lib/purchasePolicy';
// No Ugh is a Premium feature, and the 7-day free trial that every plan is
// sold with includes it — so a trial member plays every day of the trial, and
// the gate only closes once the trial has ended without a plan. Admins and paid
// Premium members pass straight through; a Basic subscriber does not, matching
// the other Premium-only features.
export default function NoUghGate({ children }) {
  const { user } = useAuth();
  const { isTrial, loading } = useActiveTrial();

  if (isPremiumUser(user) || isTrial) return children;

  // While the trial is being read, hold the screen rather than flashing an
  // upsell at a member who is in fact on a trial.
  if (loading) {
    return (
      <div className="px-5 py-16 flex items-center justify-center text-muted-foreground">
        <Loader2 size={22} className="" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="px-5 py-16 flex flex-col items-center text-center">
      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-accent/15 text-accent mb-3">
        <Crown size={24} />
      </div>
      <p className="font-display text-lg font-semibold mb-1">No Ugh is a Premium game</p>
      <p className="text-sm text-muted-foreground max-w-xs mb-2">
                {isAndroidAccessOnly()
          ? 'No Ugh is included with qualifying Premium memberships and eligible active trials.'
          : 'The daily word game is part of Premium, and it comes with the 7-day free trial — so you can play every day of the trial.'}
      </p>
      <p className="text-xs text-muted-foreground max-w-xs mb-5">
        Your streaks, hints and scores stay saved for when you join.
      </p>
      {!isAndroidAccessOnly() && !paymentAsksPaused() && (
        <Link
          to="/paywall"
          className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-6 h-11 text-sm font-medium shadow hover:bg-primary/90 "
        >
          <Crown size={16} className="mr-1.5" />
          Start your free trial
        </Link>
      )}
    </div>
  );
}