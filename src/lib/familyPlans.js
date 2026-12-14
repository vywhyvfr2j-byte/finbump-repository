// Family Plan pricing shown in the app. Mirrors base44/shared/familyPricing.ts,
// which is what checkout actually charges — update both together.
//
// OFFICIAL MODEL: a Family Plan pays ONE family member's first year, at one flat
// rate per member — $7.99 on Basic, $12.99 on Premium. The buyer keeps their own
// annual subscription, so there is no base-plan line and no family lifetime.
// After their first year each member renews at the standard annual price on their
// own subscription. Adding six members earns the buyer lifetime membership.

// Family Plans open in FinBump 1.1, after 1.0.2 ships: until then the app shows
// them as coming soon and the server refuses every family checkout. One purchase
// will cover one family member — one invite, one gift code.
export const FAMILY_PLANS_AVAILABLE = false;

export const FAMILY_PER_MEMBER = { basic: 7.99, premium: 12.99 };
export const MAX_FAMILY_PEOPLE = 100;
// The stepper's quick range; a larger group is typed in directly.
export const STEPPER_MAX_PEOPLE = 10;
export const LIFETIME_PEOPLE_THRESHOLD = 6;

const round2 = (n) => Math.round(n * 100) / 100;

const clamp = (people) => Math.min(MAX_FAMILY_PEOPLE, Math.max(1, Number(people) || 1));

// One flat rate per family member for their first year.
export function familyAnnual(tier, people) {
  return round2(FAMILY_PER_MEMBER[tier] * clamp(people));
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
// they pay only the per-member price for each member they add.
export const SEAT_PRODUCT = {
  basic: 'keepsake-seats-basic',
  premium: 'keepsake-seats-premium',
};

export function seatAnnual(tier, people) {
  return familyAnnual(tier, people);
}

export const money = (n) => `$${Number(n).toFixed(2)}`;