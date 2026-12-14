// Family Plan pricing — the single source of truth for what a family checkout
// costs. The price depends on how many family members the buyer adds, so it
// cannot live in the fixed product map: create-checkout computes it here, and
// payments-webhook reads the persisted total back off the purchase row.
//
// OFFICIAL MODEL: a Family Plan pays ONE family member's first year, at one flat
// rate per member — $7.99 on Basic, $12.99 on Premium. The buyer keeps their own
// annual subscription, so there is no base-plan line, no discounted tier after
// the first person, and no family lifetime plan.
//
// After their first year each member renews at the standard annual price
// ($9.99 Basic, $19.99 Premium) on their own subscription.
//
// A buyer who adds six family members earns a free lifetime membership at their
// own tier, once. That reward is recorded by payments-webhook; it is not a
// product and it is never charged.

export type FamilyTier = "basic" | "premium";

export const FAMILY_PER_MEMBER: Record<FamilyTier, number> = { basic: 7.99, premium: 12.99 };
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

// One flat rate per family member for their first year.
export function familyAnnual(tier: FamilyTier, people: unknown): number {
  return round2(FAMILY_PER_MEMBER[tier] * clampPeople(people));
}

// Kept for the checkout call site. There is no family lifetime any more, so the
// total is always the first-year per-member price.
export function familyTotal(tier: FamilyTier, people: unknown, _lifetime?: boolean): number {
  return familyAnnual(tier, people);
}

// A seat pack: the buyer already has access of their own (a redeemed Family Plan
// or their own subscription), so only the members they add are charged — the same
// flat per-member price. Six added members earns the buyer lifetime membership.
export function seatAnnual(tier: FamilyTier, people: unknown): number {
  return familyAnnual(tier, people);
}