import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Users, Loader2 } from 'lucide-react';
import PeopleCountStepper from '@/components/billing/PeopleCountStepper';
import PriceBreakdown from '@/components/billing/PriceBreakdown';
import {
  FAMILY_PER_PERSON,
  LIFETIME_PEOPLE_THRESHOLD,
  STEPPER_MAX_PEOPLE,
  SEAT_PRODUCT,
  money,
  seatAnnual,
} from '@/lib/familyPlans';

// Shown to someone who already has access of their own — a family pass they
// redeemed, or a plan they pay for — and wants to host a group of their own.
// Their own seat is already covered, so they pay only for the connections they
// add, and filling all six seats earns them lifetime membership for themselves.
export default function OwnFamilyGroup({ tier = 'premium', onCheckout, loading = false }) {
  const [people, setPeople] = useState(1);

  const total = seatAnnual(tier, people);
  const earnsLifetime = people >= LIFETIME_PEOPLE_THRESHOLD;
  const perPerson = money(FAMILY_PER_PERSON[tier]);
  const label = tier === 'premium' ? 'Premium' : 'Basic';
  const connectionLabel = `${people} ${people === 1 ? 'connection' : 'connections'}`;

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Users size={18} />
        <div>
          <p className="font-display text-base font-semibold">Start your own Family Vault</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Share {label} with your own people at the same per-person rate a Family Vault charges for
            each person after the first. Your own seat is already covered, so you pay only for the
            connections you add — each for one year.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Connections you add</p>
            <p className="text-[11px] text-muted-foreground">
              {connectionLabel} · {perPerson} each per year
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
        lines={[{ label: `${connectionLabel} × ${perPerson}`, amount: total }]}
        total={total}
        totalLabel="Total per year"
      />

      {earnsLifetime && (
        <p className="text-[11px] rounded-lg bg-accent/10 border border-accent/30 px-2.5 py-2 leading-snug">
          With {LIFETIME_PEOPLE_THRESHOLD} connections your own membership becomes lifetime — for
          you, the purchaser, only. The group stays on a yearly plan that renews.
        </p>
      )}

      <Button
        onClick={() => onCheckout?.(SEAT_PRODUCT[tier], false, people)}
        disabled={loading}
        className="w-full h-11 rounded-xl"
      >
        {loading ? <Loader2 className="w-4 h-4 " /> : `Add ${people} ${people === 1 ? 'connection' : 'connections'} — ${money(total)}/year`}
      </Button>
      <p className="text-[11px] text-muted-foreground text-center leading-snug">
        A card is saved at checkout, so the group renews each year without you doing anything.
      </p>
    </div>
  );
}