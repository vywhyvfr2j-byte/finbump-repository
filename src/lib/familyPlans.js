// Family Plan pricing shown in the app. Mirrors base44/shared/familyPricing.ts,
// which is what checkout actually charges — update both together.
//
// OFFICIAL MODEL (effective December 22, 2026): the first additional family
// member pays the standard annual rate — $9.99 Basic, $19.99 Premium — and each
// member after that pays $7.99 Basic / $12.99 Premium for their first year. The
// buyer's own annual membership is billed separately on their own subscription,
// so there is no base-plan line and no family lifetime plan. After their first
// year each member renews at the standard annual price on their own subscription.
// Adding six members earns the buyer lifetime membership at their own tier.

// Family Plans open in FinBump 1.1, after 1.0.2 ships: until then the app shows
// them as coming soon and the server refuses every family checkout. One purchase
// covers one family member — one invite, one gift code.
export const FAMILY_PLANS_AVAILABLE = true;

// The first member a sponsor adds pays the standard annual rate.
export const FAMILY_FIRST_MEMBER = { basic: 9.99, premium: 19.99 };
// Every member after the first pays the discounted first-year rate.
export const FAMILY_ADDITIONAL_MEMBER = { basic: 7.99, premium: 12.99 };
export const MAX_FAMILY_PEOPLE = 100;
// The stepper's quick range; a larger group is typed in directly.
export const STEPPER_MAX_PEOPLE = 10;
export const LIFETIME_PEOPLE_THRESHOLD = 6;

const round2 = (n) => Math.round(n * 100) / 100;

const clamp = (people) => Math.min(MAX_FAMILY_PEOPLE, Math.max(1, Number(people) || 1));

export const money = (n) => `$${Number(n).toFixed(2)}`;

// First member at the standard annual rate, every member after that at the
// discounted first-year rate.
export function familyAnnual(tier, people) {
  const n = clamp(people);
  return round2(FAMILY_FIRST_MEMBER[tier] + Math.max(0, n - 1) * FAMILY_ADDITIONAL_MEMBER[tier]);
}

// The lines behind that total, so the price on screen is never a mystery.
export function familyLines(tier, people) {
  const n = clamp(people);
  const lines = [
    {
      label: `First family member × ${money(FAMILY_FIRST_MEMBER[tier])}`,
      amount: FAMILY_FIRST_MEMBER[tier],
    },
  ];
  if (n > 1) {
    const rest = n - 1;
    lines.push({
      label: `${rest} more ${rest === 1 ? 'member' : 'members'} × ${money(FAMILY_ADDITIONAL_MEMBER[tier])}`,
      amount: round2(rest * FAMILY_ADDITIONAL_MEMBER[tier]),
    });
  }
  return lines;
}

// There is no family lifetime any more: every Family Plan covers one year for
// each member added. The signature is kept so callers stay unchanged.
export function familyTotal(tier, people, _lifetime) {
  return familyAnnual(tier, people);
}

export function familyProductId(tier, _lifetime) {
  return `keepsake-family-${tier}`;
}

// Someone who already has access (a redeemed Family Plan, or a subscription of
// their own) can host a group of their own. Their own seat is already covered, so
// they pay only for the members they add.
export const SEAT_PRODUCT = {
  basic: 'keepsake-seats-basic',
  premium: 'keepsake-seats-premium',
};

export function seatAnnual(tier, people) {
  return familyAnnual(tier, people);
}