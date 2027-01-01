import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Gift, Loader2 } from 'lucide-react';
import PeopleCountStepper from '@/components/billing/PeopleCountStepper';
import PriceBreakdown from '@/components/billing/PriceBreakdown';
import {
  FAMILY_ADDITIONAL_MEMBER,
  FAMILY_FIRST_MEMBER,
  FAMILY_PLANS_AVAILABLE,
  LIFETIME_PEOPLE_THRESHOLD,
  STEPPER_MAX_PEOPLE,
  familyAnnual,
  familyLines,
  familyProductId,
  money,
} from '@/lib/familyPlans';

// One Family Plan, priced by how many members are added: the first additional
// member pays the standard annual rate — $9.99 Basic, $19.99 Premium — and each
// member after that pays $7.99 Basic / $12.99 Premium for their first year. The
// buyer keeps their own annual subscription, so there is no base-plan line and
// no lifetime option. After their first year each member renews at the standard
// annual price on their own subscription.
export default function FamilyPlanBuilder({ onCheckout, loading = false }) {
  const [tier, setTier] = useState('premium');
  const [people, setPeople] = useState(1);

  // Family Plans open in 1.1: show what they will cost, and take no payment.
  if (!FAMILY_PLANS_AVAILABLE) {
    return (
      <div className="rounded-2xl bg-card border border-border p-4 space-y-2">
        <div className="flex items-center gap-2">
          <Gift size={18} />
          <div>
            <p className="font-display text-base font-semibold">Family Plan</p>
            <p className="text-xs text-muted-foreground mt-0.5">Coming in FinBump 1.1</p>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground leading-snug">
          The first family member is $19.99 for a year of Premium ($9.99 on Basic); each member
          after that is $12.99 ($7.99 on Basic) for their first year. After that year they renew at
          $19.99/year on Premium or $9.99/year on Basic on their own subscription. Add six family
          members and you earn a free lifetime membership.
        </p>
      </div>
    );
  }

  const firstPrice = FAMILY_FIRST_MEMBER[tier];
  const extraPrice = FAMILY_ADDITIONAL_MEMBER[tier];
  const total = familyAnnual(tier, people);
  const lines = familyLines(tier, people);
  const earnsLifetime = people >= LIFETIME_PEOPLE_THRESHOLD;
  const memberLabel = `${people} ${people === 1 ? 'family member' : 'family members'}`;
  const renewal = tier === 'premium' ? '$19.99' : '$9.99';

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Gift size={18} />
        <div>
          <p className="font-display text-base font-semibold">Family Plan</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            One year of FinBump for each family member you add.
          </p>
        </div>
      </div>

      {/* Tier — every member you add shares it */}
      <div className="grid grid-cols-2 gap-1.5">
        {['basic', 'premium'].map((option) => (
          <button
            key={option}
            onClick={() => setTier(option)}
            className={`rounded-lg border px-2 py-2 text-center  ${
              tier === option
                ? 'border-primary bg-primary/10 ring-1 ring-primary'
                : 'border-border hover:bg-secondary/50'
            }`}
          >
            <p className="text-[11px] font-medium capitalize leading-none">{option}</p>
            <p className="font-display text-sm font-semibold mt-1 leading-none">
              {money(FAMILY_FIRST_MEMBER[option])}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-none">
              first member · then {money(FAMILY_ADDITIONAL_MEMBER[option])}
            </p>
          </button>
        ))}
      </div>

      {/* How many family members you are adding */}
      <div className="rounded-xl border border-border p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Family members you add</p>
            <p className="text-[11px] text-muted-foreground">
              {memberLabel} · first {money(firstPrice)}, then {money(extraPrice)} each
            </p>
          </div>
          <PeopleCountStepper value={people} onChange={setPeople} />
        </div>
        <p className="text-[11px] text-muted-foreground mt-1.5">
          Step up to {STEPPER_MAX_PEOPLE} with the buttons, or type a larger number — the price
          follows.
        </p>
      </div>

      {/* Every line of the price, so a larger typed-in group is never a mystery. */}
      <PriceBreakdown
        lines={lines}
        total={total}
        totalLabel="Total for the first year"
      />

      {earnsLifetime && (
        <p className="text-[11px] rounded-lg bg-accent/10 border border-accent/30 px-2.5 py-2 leading-snug">
          With {LIFETIME_PEOPLE_THRESHOLD} family members you earn a free lifetime membership at your
          own tier — for you, the buyer, only.
        </p>
      )}

      <p className="text-[11px] text-muted-foreground leading-snug">
        Each member accepts their own invitation. After their first year, their plan renews at{' '}
        {renewal}/year unless they cancel.
      </p>

      <Button
        onClick={() => onCheckout(familyProductId(tier), false, people)}
        disabled={loading}
        className="w-full h-11 rounded-xl"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 " />
        ) : (
          `Give ${memberLabel} a year — ${money(total)}`
        )}
      </Button>
      <p className="text-[11px] text-muted-foreground text-center leading-snug">
        You are charged once, for the first year only — each member renews on their own
        subscription after that.
      </p>
    </div>
  );
}