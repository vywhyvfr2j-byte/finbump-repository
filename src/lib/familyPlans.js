// Family Vault pricing shown in the app. Mirrors base44/shared/familyPricing.ts,
// which is what checkout actually charges — update both together.
//
//   annual   = your own cost
//            + the first connection at the same rate as you
//            + the discounted per-person price × each connection after it
//   lifetime = three years of that annual total, plus $2
//
// Your own cost is the base plan price — until the family reaches six
// connections, where filling all six earns the purchaser a lifetime membership
// for free and that line drops to $0. The lifetime membership is always the
// purchaser's alone; each connection added is covered for one year.

export const FAMILY_BASE = { basic: 9.49, premium: 18.49 };
export const FAMILY_PER_PERSON = { basic: 7.49, premium: 12.49 };
// Lifetime is three years of the yearly family total, plus $2.
export const FAMILY_LIFETIME_MULTIPLIER = 3;
export const FAMILY_LIFETIME_ADD = 2;
export const MAX_FAMILY_PEOPLE = 100;
// The stepper's quick range; a larger group is typed in directly.
export const STEPPER_MAX_PEOPLE = 10;
export const LIFETIME_PEOPLE_THRESHOLD = 6;

const round2 = (n) => Math.round(n * 100) / 100;

// The purchaser's own line. At six connections it is $0: filling the family
// earns the purchaser a lifetime membership for themselves.
export function familyYourCost(tier, people) {
  const n = Math.min(MAX_FAMILY_PEOPLE, Math.max(1, Number(people) || 1));
  return n >= LIFETIME_PEOPLE_THRESHOLD ? 0 : FAMILY_BASE[tier];
}

// The connections' line: the first person added pays the same rate as the
// purchaser (the base plan price); each person after that pays the discounted
// per-person price.
export function familyConnections(tier, people) {
  const n = Math.min(MAX_FAMILY_PEOPLE, Math.max(1, Number(people) || 1));
  return round2(FAMILY_BASE[tier] + FAMILY_PER_PERSON[tier] * (n - 1));
}

export function familyAnnual(tier, people) {
  return round2(familyYourCost(tier, people) + familyConnections(tier, people));
}

export function familyTotal(tier, people, lifetime) {
  const annual = familyAnnual(tier, people);
  if (!lifetime) return annual;
  return round2(annual * FAMILY_LIFETIME_MULTIPLIER + FAMILY_LIFETIME_ADD);
}

export function familyProductId(tier, lifetime) {
  return lifetime ? `keepsake-family-${tier}-lifetime` : `keepsake-family-${tier}`;
}

// Someone who already has access (a redeemed family pass, or a subscription of
// their own) can host a group of their own. Their own seat is already covered,
// so they pay only the per-person price for each person they add.
export const SEAT_PRODUCT = {
  basic: 'keepsake-seats-basic',
  premium: 'keepsake-seats-premium',
};

export function seatAnnual(tier, people) {
  const n = Math.min(MAX_FAMILY_PEOPLE, Math.max(1, Number(people) || 1));
  return round2(FAMILY_PER_PERSON[tier] * n);
}

export const money = (n) => `$${Number(n).toFixed(2)}`;