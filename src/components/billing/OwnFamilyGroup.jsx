import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Users, Loader2 } from 'lucide-react';
import PeopleCountStepper from '@/components/billing/PeopleCountStepper';
import PriceBreakdown from '@/components/billing/PriceBreakdown';
import {
  FAMILY_ADDITIONAL_MEMBER,
  FAMILY_FIRST_MEMBER,
  FAMILY_PLANS_AVAILABLE,
  LIFETIME_PEOPLE_THRESHOLD,
  STEPPER_MAX_PEOPLE,
  SEAT_PRODUCT,
  familyLines,
  money,
  seatAnnual,
} from '@/lib/familyPlans';

// Shown to someone who already has access of their own — a Family Plan they
// redeemed, or a plan they pay for — and wants to host a group of their own.
// Their own seat is already covered, so they pay only for the members they add:
// the first at the standard annual rate, each one after that at the discounted
// first-year rate. Filling all six earns them lifetime membership.
export default function OwnFamilyGroup({ tier = 'premium', onCheckout, loading = false }) {
  const [people, setPeople] = useState(1);

  // Family Plans open in 1.1: no seats can be bought until then.
  if (!FAMILY_PLANS_AVAILABLE) return null;

  const total = seatAnnual(tier, people);
  const earnsLifetime = people >= LIFETIME_PEOPLE_THRESHOLD;
  const firstPrice = money(FAMILY_FIRST_MEMBER[tier]);
  const extraPrice = money(FAMILY_ADDITIONAL_MEMBER[tier]);
  const lines = familyLines(tier, people);
  const label = tier === 'premium' ? 'Premium' : 'Basic';
  const memberLabel = `${people} ${people === 1 ? 'family member' : 'family members'}`;
  const renewal = tier === 'premium' ? '$19.99' : '$9.99';

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Users size={18} />
        <div>
          <p className="font-display text-base font-semibold">Start your own Family Plan</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Give {label} to your own people — {firstPrice} for the first member's year, then{' '}
            {extraPrice} each after that. Your own seat is already covered, so you pay only for the
            members you add.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Family members you add</p>
            <p className="text-[11px] text-muted-foreground">
              {memberLabel} · first {firstPrice}, then {extraPrice} each
            </p>
          </div>
          <PeopleCountStepper value={people} onChange={setPeople} />
        </div>
        <p className="text-[11px] text-muted-foreground mt-1.5">
          Step up to {STEPPER_MAX_PEOPLE} with the buttons, or type a larger number — the price
          follows.
        </p>
      </div>

      <PriceBreakdown
        lines={lines}
        total={total}
        totalLabel="Total for the first year"
      />

      {earnsLifetime && (
        <p className="text-[11px] rounded-lg bg-accent/10 border border-accent/30 px-2.5 py-2 leading-snug">
          With {LIFETIME_PEOPLE_THRESHOLD} family members your own membership becomes lifetime — for
          you, the buyer, only.
        </p>
      )}

      <p className="text-[11px] text-muted-foreground leading-snug">
        After their first year, each member renews at {renewal}/year unless they cancel.
      </p>

      <Button
        onClick={() => onCheckout?.(SEAT_PRODUCT[tier], false, people)}
        disabled={loading}
        className="w-full h-11 rounded-xl"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 " />
        ) : (
          `Give ${memberLabel} a year — ${money(total)}`
        )}
      </Button>
    </div>
  );
}