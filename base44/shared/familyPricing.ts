// Family plan pricing — the single source of truth for what a family checkout
// costs. The price depends on how many people the purchaser adds, so it cannot
// live in the fixed product map: create-checkout computes it here, and
// payments-webhook reads the persisted total back off the purchase row.
//
//   annual   = your own cost
//            + the first connection at the same rate as you
//            + the discounted per-person price × each connection after it
//   lifetime = three years of that annual total, plus $2
//
// Your own cost is the base plan price — until the family reaches six
// connections. Filling all six earns you (the purchaser) a lifetime membership
// for free, so your own line drops to $0. The lifetime membership is always the
// purchaser's alone; each connection added is covered for one year.
//
// The purchaser may take the plan yearly or for life, but the people they add
// always join for ONE YEAR: a lifetime family is one payment for the purchaser,
// while each person added is covered for a single year.

export type FamilyTier = "basic" | "premium";

export const FAMILY_BASE: Record<FamilyTier, number> = { basic: 9.49, premium: 18.49 };
export const FAMILY_PER_PERSON: Record<FamilyTier, number> = { basic: 7.49, premium: 12.49 };
// Lifetime is three years of the yearly family total, plus $2.
export const FAMILY_LIFETIME_MULTIPLIER = 3;
export const FAMILY_LIFETIME_ADD = 2;
// A group can be as large as a family wants; the client shows quick steps to ten
// and lets a larger number be typed. The cap only stops absurd input.
export const MAX_ADDITIONAL_PEOPLE = 100;
export const LIFETIME_PEOPLE_THRESHOLD = 6;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// A bounded integer, never a caller-chosen amount.
export function clampPeople(value: unknown): number {
  const n = parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_ADDITIONAL_PEOPLE, Math.max(1, n));
}

// The purchaser's own line. At six connections it is $0: filling the family
// earns the purchaser a lifetime membership for themselves.
export function familyYourCost(tier: FamilyTier, people: unknown): number {
  return clampPeople(people) >= LIFETIME_PEOPLE_THRESHOLD ? 0 : FAMILY_BASE[tier];
}

// The connections' line: the first person you add pays the same rate as you (the
// base plan price), and every person after that pays the discounted per-person
// price.
export function familyConnections(tier: FamilyTier, people: unknown): number {
  const n = clampPeople(people);
  return round2(FAMILY_BASE[tier] + FAMILY_PER_PERSON[tier] * (n - 1));
}

export function familyAnnual(tier: FamilyTier, people: unknown): number {
  return round2(familyYourCost(tier, people) + familyConnections(tier, people));
}

// Lifetime = three years of the yearly total, plus $2 — one payment for the
// purchaser. The added people are never lifetime, so their seats are the yearly
// per-person price already inside that annual total.
export function familyTotal(tier: FamilyTier, people: unknown, lifetime: boolean): number {
  const annual = familyAnnual(tier, people);
  if (!lifetime) return annual;
  return round2(annual * FAMILY_LIFETIME_MULTIPLIER + FAMILY_LIFETIME_ADD);
}

// A seat pack: the buyer already has access of their own (a redeemed family pass
// or their own subscription), so only the people they add are charged — the
// per-person price, with no base plan. Six added people earns the buyer lifetime
// membership for themselves, exactly like a family purchaser.
export function seatAnnual(tier: FamilyTier, people: unknown): number {
  return round2(FAMILY_PER_PERSON[tier] * clampPeople(people));
}