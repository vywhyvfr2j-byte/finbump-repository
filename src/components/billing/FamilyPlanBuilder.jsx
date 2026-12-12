import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Gift, Crown, Loader2 } from 'lucide-react';
import PeopleCountStepper from '@/components/billing/PeopleCountStepper';
import PriceBreakdown from '@/components/billing/PriceBreakdown';
import {
  FAMILY_BASE,
  FAMILY_PER_PERSON,
  LIFETIME_PEOPLE_THRESHOLD,
  STEPPER_MAX_PEOPLE,
  familyAnnual,
  familyConnections,
  familyProductId,
  familyTotal,
  familyYourCost,
  money,
} from '@/lib/familyPlans';

// One Family Vault, priced line by line as you build it: your own cost, the
// first connection at that same rate, then the discounted per-person price for
// each one after it. Your own cost is the base plan price, and it drops to $0 at
// six connections because filling the family earns you — the purchaser — a
// lifetime membership. Lifetime is always three years of the yearly total plus
// $2, and the lifetime membership is the purchaser's alone.
export default function FamilyPlanBuilder({ mode = 'both', onCheckout, loading = false }) {
  const [tier, setTier] = useState('premium');
  const [people, setPeople] = useState(1);
  const [lifetime, setLifetime] = useState(mode === 'lifetime');

  const yourCost = familyYourCost(tier, people);
  const connections = familyConnections(tier, people);
  const total = familyTotal(tier, people, lifetime);
  const earnsLifetime = people >= LIFETIME_PEOPLE_THRESHOLD;
  const connectionLabel = `${people} ${people === 1 ? 'connection' : 'connections'}`;

  // The first connection is charged at the purchaser's own rate; each one after
  // it is charged the discounted per-person price.
  const firstConnection = FAMILY_BASE[tier];
  const extraPeople = people - 1;
  const extraCost = Math.round(FAMILY_PER_PERSON[tier] * extraPeople * 100) / 100;

  // In the lifetime view each line carries its own lifetime price — your own
  // share is three years of your cost (free at six connections), and the
  // connections line is the rest of the one-time total, so the two lines always
  // add up to it.
  const lifetimeYour = Math.round(yourCost * 3 * 100) / 100;
  const lines = lifetime
    ? [
        { label: 'Your cost — lifetime membership', amount: lifetimeYour },
        { label: connectionLabel, amount: Math.round((total - lifetimeYour) * 100) / 100 },
      ]
    : [
        {
          label: earnsLifetime ? 'Your cost — lifetime membership, free' : 'Your cost',
          amount: yourCost,
        },
        { label: 'Your first person — same rate as yours', amount: firstConnection },
        ...(extraPeople > 0
          ? [
              {
                label: `${
                  extraPeople === 1 ? '1 more person' : `${extraPeople} more people`
                } at ${money(FAMILY_PER_PERSON[tier])}`,
                amount: extraCost,
              },
            ]
          : []),
      ];

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        {lifetime ? <Crown size={18} className="text-accent" /> : <Gift size={18} />}
        <div>
          <p className="font-display text-base font-semibold">
            {lifetime ? 'Lifetime Family Vault' : 'Family Vault'}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            You plus the connections you add — everyone on the same tier.
          </p>
        </div>
      </div>

      {/* Tier — the whole family shares it */}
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
              {money(FAMILY_BASE[option])}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-none">
              1st person same, then {money(FAMILY_PER_PERSON[option])}
            </p>
          </button>
        ))}
      </div>

      {/* How many connections you are adding */}
      <div className="rounded-xl border border-border p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Connections you add</p>
            <p className="text-[11px] text-muted-foreground">
              You + {people} {people === 1 ? 'connection' : 'connections'}
            </p>
          </div>
          <PeopleCountStepper value={people} onChange={setPeople} />
        </div>
        <p className="text-[11px] text-muted-foreground mt-1.5">
          Step up to {STEPPER_MAX_PEOPLE} with the buttons, or type a larger number — the price
          follows.
        </p>
      </div>

      {/* Annual or lifetime */}
      {mode === 'both' && (
        <div className="flex gap-1.5">
          {[false, true].map((option) => (
            <button
              key={String(option)}
              onClick={() => setLifetime(option)}
              className={`flex-1 rounded-lg border px-2 py-2 text-center  ${
                lifetime === option
                  ? 'border-accent bg-accent/10 ring-1 ring-accent'
                  : 'border-border hover:bg-secondary/50'
              }`}
            >
              <p className="text-[11px] font-medium leading-none">
                {option ? 'Lifetime' : 'Annual'}
              </p>
              <p className="font-display text-sm font-semibold mt-1 leading-none">
                {money(familyTotal(tier, people, option))}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5 leading-none">
                {option ? 'once' : 'per year'}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Every line of the price, so a larger typed-in group is never a mystery. */}
      <PriceBreakdown
        lines={lines}
        total={total}
        totalLabel={lifetime ? 'One-time total' : 'Total per year'}
      />

      {lifetime ? (
        <p className="text-[11px] text-muted-foreground leading-snug">
          Lifetime membership is for you, the purchaser, only — three years of the yearly total
          plus $2, paid once, and nothing renews for you. Each connection you add is covered for
          one year.
        </p>
      ) : earnsLifetime ? (
        <p className="text-[11px] rounded-lg bg-accent/10 border border-accent/30 px-2.5 py-2 leading-snug">
          With {LIFETIME_PEOPLE_THRESHOLD} connections your own cost is $0 — you earn a lifetime
          membership for yourself, the purchaser only. Your {people} connections renew each year at{' '}
          {money(connections)}.
        </p>
      ) : (
        <p className="text-[11px] text-muted-foreground leading-snug">
          You and the first person you add each pay {money(yourCost)} a year. Everyone after them
          pays {money(FAMILY_PER_PERSON[tier])}. Add {LIFETIME_PEOPLE_THRESHOLD} connections and
          your own cost drops to $0.
        </p>
      )}

      <Button
        onClick={() => onCheckout(familyProductId(tier, lifetime), lifetime, people)}
        disabled={loading}
        className="w-full h-11 rounded-xl"
      >
        {loading ? <Loader2 className="w-4 h-4 " /> : lifetime
          ? `Get Lifetime Family Vault — ${money(total)}`
          : `Start Family Vault — ${money(total)}/year`}
      </Button>
      <p className="text-[11px] text-muted-foreground text-center leading-snug">
        {lifetime
          ? 'One payment for you — nothing renews. Each connection you add is covered for one year.'
          : 'A card is saved at checkout, so the Family Vault renews each year without you doing anything.'}
      </p>
    </div>
  );
}