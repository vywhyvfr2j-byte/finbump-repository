// Family Plan pricing — the single source of truth for what a family checkout
// costs. The price depends on how many family members the buyer adds, so it
// cannot live in the fixed product map: create-checkout computes it here, and
// payments-webhook reads the persisted total back off the purchase row.
//
// OFFICIAL MODEL (effective December 22, 2026):
//   First additional member  $9.99 Basic / $19.99 Premium — the standard annual rate.
//   Each member after that   $7.99 Basic / $12.99 Premium — for their first year.
// The sponsor's own annual membership is billed separately on their own
// subscription, so there is no base-plan line and no family lifetime plan.
//
// After their first year each member renews at the standard annual price
// ($9.99 Basic, $19.99 Premium) on their own subscription.
//
// A buyer who adds six family members earns a free lifetime membership at their
// own tier, once. That reward is recorded by payments-webhook; it is not a
// product and it is never charged.

export type FamilyTier = "basic" | "premium";

// The first member a sponsor adds pays the standard annual rate.
export const FAMILY_FIRST_MEMBER: Record<FamilyTier, number> = { basic: 9.99, premium: 19.99 };
// Every member after the first pays the discounted first-year rate.
export const FAMILY_ADDITIONAL_MEMBER: Record<FamilyTier, number> = { basic: 7.99, premium: 12.99 };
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

// First member at the standard annual rate, every member after that at the
// discounted first-year rate.
export function familyAnnual(tier: FamilyTier, people: unknown): number {
  const n = clampPeople(people);
  return round2(FAMILY_FIRST_MEMBER[tier] + Math.max(0, n - 1) * FAMILY_ADDITIONAL_MEMBER[tier]);
}

// Kept for the checkout call site. There is no family lifetime any more, so the
// total is always the first-year price for the members added.
export function familyTotal(tier: FamilyTier, people: unknown, _lifetime?: boolean): number {
  return familyAnnual(tier, people);
}

// A seat pack: the buyer already has access of their own (a redeemed Family Plan
// or their own subscription), so only the members they add are charged — the same
// stepped price. Six added members earns the buyer lifetime membership.
export function seatAnnual(tier: FamilyTier, people: unknown): number {
  return familyAnnual(tier, people);
}