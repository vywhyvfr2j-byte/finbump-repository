// Single source of truth for all purchaseable products. Imported by both
// create-checkout (to build the checkout session) and payments-webhook (to know
// what to grant on ORDER_APPROVED). Adding or changing a product here is the only
// edit needed — both functions read from this map.
//
// OFFICIAL PRICING (the only prices FinBump sells):
//   FinBump Basic Annual    $9.99/year,  1-week free trial
//   FinBump Premium Annual  $19.99/year, 1-week free trial
//   FinBump Basic Lifetime  $29.99 one time
//   FinBump Premium Lifetime $59.99 one time
//   Family Plan             $7.99 Basic / $12.99 Premium per family member, first year
// No quarterly plans, no legacy lifetime tiers, no family lifetime, no add-on.

export interface ProductDef {
  name: string;
  price: string;
  currency: string;
  frequency: "YEAR" | "MONTH";
  interval?: number;
  title: string;
  description: string;
  trial: boolean;
  tier: "basic" | "premium";
  passCreditsAnnual: number;
  passCreditsMonthly: number;
  renewalDiscount?: number;
  lifetime?: boolean;
  lifetimeTier?: string;
  passCreditsLifetime?: number;
  // A Family Plan. Its price is NOT the `price` above: create-checkout computes
  // it from the number of family members added, at one flat per-member rate for
  // their first year (shared/familyPricing.ts). The `price` field is a placeholder.
  family?: { tier: "basic" | "premium"; lifetime: boolean };
  // A seat pack: the buyer already has access of their own (a redeemed Family
  // Plan, or their own subscription), so they are charged only for the people
  // they add — people × per-member price. Grants one shareable pass per person
  // and, at six people, lifetime membership for the buyer.
  seats?: { tier: "basic" | "premium" };
}

// Family Plans ship in FinBump 1.1. While this is false, create-checkout refuses
// every family and seat product, so no family checkout can be started from a
// stale screen or an old link. The prices below are the 1.1 prices.
export const FAMILY_PLANS_AVAILABLE = false;

export const PRODUCTS: Record<string, ProductDef> = {
  // ---- Basic tier (individual) ----
  "keepsake-basic-yearly": {
    name: "FinBump Basic", price: "9.99", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Basic (Annual)",
    description: "FinBump Basic — 1-week free trial, then $9.99/year.",
    trial: true,
    tier: "basic",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
  },
  "keepsake-basic-lifetime": {
    name: "FinBump Basic Lifetime", price: "29.99", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Basic Lifetime",
    description: "Lifetime Basic for you — $29.99, one-time purchase, never renews.",
    trial: false,
    tier: "basic",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
    lifetime: true,
    lifetimeTier: "lifetime-basic",
  },
  // ---- Premium tier (individual) ----
  "keepsake-premium-yearly": {
    name: "FinBump Premium", price: "19.99", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Premium (Annual)",
    description: "FinBump Premium — 1-week free trial, then $19.99/year.",
    trial: true,
    tier: "premium",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
  },
  "keepsake-premium-lifetime": {
    name: "FinBump Premium Lifetime", price: "59.99", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Premium Lifetime",
    description: "Lifetime Premium for you — $59.99, one-time purchase, never renews.",
    trial: false,
    tier: "premium",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
    lifetime: true,
    lifetimeTier: "lifetime-premium-individual",
  },
  // ---- Family Plan — one tier for the buyer and everyone they add ----
  // Priced at checkout: one flat rate per family member for their first year
  // ($7.99 Basic, $12.99 Premium). `quantity` on the purchase row carries the
  // number of family members.
  "keepsake-family-basic": {
    name: "FinBump Family Plan (Basic)", price: "0", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Family Plan (Basic)",
    description: "One year of Basic for each family member you add — $7.99 each.",
    trial: false,
    tier: "basic",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
    family: { tier: "basic", lifetime: false },
  },
  "keepsake-family-premium": {
    name: "FinBump Family Plan (Premium)", price: "0", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Family Plan (Premium)",
    description: "One year of Premium for each family member you add — $12.99 each.",
    trial: false,
    tier: "premium",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
    family: { tier: "premium", lifetime: false },
  },
  // ---- Seat packs — for someone who already has access (a redeemed Family Plan
  // or their own subscription) and wants to host a group of their own. Their own
  // seat is already covered, so the price is people × per-member only. ----
  "keepsake-seats-basic": {
    name: "FinBump Family Plan Seats (Basic)", price: "0", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Family Plan Seats (Basic)",
    description: "Basic seats for the family members you add — your own access is already covered.",
    trial: false,
    tier: "basic",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
    seats: { tier: "basic" },
  },
  "keepsake-seats-premium": {
    name: "FinBump Family Plan Seats (Premium)", price: "0", currency: "USD",
    frequency: "YEAR",
    title: "FinBump Family Plan Seats (Premium)",
    description: "Premium seats for the family members you add — your own access is already covered.",
    trial: false,
    tier: "premium",
    passCreditsAnnual: 0, passCreditsMonthly: 0,
    seats: { tier: "premium" },
  },
};

// Ordered lifetime tiers by value (lowest to highest) — used for upgrade
// difference calculations. Maps tier id to its full price. Only the two
// individual lifetime plans are sold.
export const LIFETIME_TIERS: Array<{ id: string; productId: string; price: number; label: string }> = [
  { id: "lifetime-basic", productId: "keepsake-basic-lifetime", price: 29.99, label: "Lifetime Basic" },
  { id: "lifetime-premium-individual", productId: "keepsake-premium-lifetime", price: 59.99, label: "Lifetime Premium" },
];

// A lifetime pass is a one-time charge at the full price: time already paid on
// an annual plan is not credited against it. Kept so stored upgrade intent and
// the checkout signature still line up.
export const UPGRADE_WINDOW_DAYS = 60;