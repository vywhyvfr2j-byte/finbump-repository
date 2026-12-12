# FinBump — Pricing Consistency Plan

**Share with:** the website team / website AI / anyone writing pricing copy.
**Owner:** FinBump (pricing decisions) — app and website implementation follow.
**Last verified against the app:** 2026-11-28.

---

## 1. The one rule

> **The app's server code is the only source of truth.**
> The website, app store listings, emails and the in-app assistant are all **mirrors**.
> When a mirror disagrees with the app, the mirror is wrong and gets corrected. Nobody
> changes a price on the website to "match the site" — the site follows the app.

A customer must never see two different prices for the same thing in the same week.

---

## 2. Canonical prices (verified today)

All prices **USD**, 2 decimals, `$` sign, never localized or converted.
Payments run through **Base44 Payments** (hosted card checkout). Minimum chargeable
amount is **$0.50**. There is **no free plan**.

### 2.1 Individual plans

| Product | Price | Cadence | Trial |
| --- | --- | --- | --- |
| Basic | **$9.49** | per year, renews | 7 days |
| Basic Lifetime | **$28.49** | one time, never renews | none |
| Premium | **$18.49** | per year, renews | 7 days |
| Premium Lifetime | **$57.59** | one time, never renews | none |

### 2.2 Family plan — one plan, one tier for everyone

```
annual   = your own cost
           + the first person you add, at that same rate
           + (discounted per-person price × every person after them)
           your own cost = base plan price, or $0 at six connections
lifetime = (3 × that annual total) + $2, charged once
```

| Tier | You, and the first person you add / year each | Every person after them / year |
| --- | --- | --- |
| Basic | $9.49 | $7.49 |
| Premium | $18.49 | $12.49 |

- **Filling six connections makes the purchaser's own cost $0** — it earns them a
  lifetime membership for themselves. The family itself stays on the yearly plan.
- The lifetime membership is **the purchaser's only**; each connection added is covered
  for **one year**.
- The family plan **renews yearly** at the same amount. No trial, no loyalty discount.
- Every added person redeems a shareable pass (365 days from redemption). The purchaser
  can revoke a seat.
- Groups larger than six are allowed (the in-app stepper goes to 10, a larger number can
  be typed). **Do not publish a hard "maximum 6 people" claim.**

#### Full matrix — the numbers the website may quote

| Connections added | Basic annual | Basic lifetime | Premium annual | Premium lifetime |
| --- | --- | --- | --- | --- |
| 1 | **$18.98** | **$58.94** | **$36.98** | **$112.94** |
| 2 | **$26.47** | **$81.41** | **$49.47** | **$150.41** |
| 3 | **$33.96** | **$103.88** | **$61.96** | **$187.88** |
| 4 | **$41.45** | **$126.35** | **$74.45** | **$225.35** |
| 5 | **$48.94** | **$148.82** | **$86.94** | **$262.82** |
| 6 | **$46.94** | **$142.82** | **$80.94** | **$244.82** |

Note the six-connection row drops, because the purchaser's own line goes to $0.

### 2.3 Seat packs (for someone who already has access)

Only the people added are charged — no base plan.

| People added | Basic / year | Premium / year |
| --- | --- | --- |
| 1 | $7.49 | $12.49 |
| 2 | $14.98 | $24.98 |
| 3 | $22.47 | $37.47 |
| 4 | $29.96 | $49.96 |
| 5 | $37.45 | $62.45 |
| 6 | $44.94 | $74.94 |

### 2.4 Add-on

| Product | Price | Notes |
| --- | --- | --- |
| Extra Person Pass | **$10.00** once | Adds one person to a Lifetime Family/Group plan. Up to 20 per checkout. Never grants access to the buyer. |

### 2.5 Rules that are part of the price

- **Trial:** 7 days free on annual Basic/Premium only. Card required, first charge on day 8.
  One trial per member, ever. **Pay now** is always offered alongside it.
- **No trial** on lifetime, the Family Vault, seat packs or add-ons.
- **Refunds:** there are none, on any plan. During the trial, nothing to refund. After it,
  canceling stops the next renewal and the member keeps access to the end of the period they
  already paid for; no money is returned for unused time.
- **Upgrades to lifetime:** always the full lifetime price. Never advertise
  "pay only the difference".
- **No ads on any plan, ever.** Never sell an ad-free upgrade.
- **Annual vs quarterly savings badge:** 21% Basic, 23% Premium — or omit the badge.

---

## 3. Drift found today (fix list)

These are the places where existing documents/screens disagree with the app right now.

| # | Where | What it says | What is true |
| --- | --- | --- | --- |
| 1 | `PRICING_SCHEME.md` §11 JSON + §12 | lifetime family = "3 × annual" | **3 × annual + $2** |
| 2 | `PRICING_SCHEME.md` §11 matrix | stale lifetime figures (e.g. $50.94, $280.29) and a wrong six-connection annual ($54.43 / $93.43) | see the matrix in §2.2 above |
| 3 | `PRICING_SCHEME.md` §5.3, §6.1 | "maximum 6 additional people" | larger groups are allowed; do not cap at 6 in copy |
| 4 | Settings → plan cards (`SubscribePremium.jsx`) | prints "Save 21%" on Premium too | 23% for Premium, or remove the badge |
| 5 | `PRICING_SCHEME.md` and `public/finbump-pricing-scheme.md` | two copies of the same document | **fixed** — one document at `public/finbump-pricing-scheme.md`; the root file is now a pointer |

Everything else in `PRICING_SCHEME.md` (individual prices, §5.1/§5.2 tables, refunds,
legacy products) matches the app.

---

## 4. The mechanism that keeps it consistent

Four layers, in this order. Each layer is derived from the one above it.

1. **Canonical code** — `base44/shared/familyPackages.ts` (products, prices, cadence, trial
   flags) and `base44/shared/familyPricing.ts` (the family/seat formula). Checkout and the
   payment webhook read these, so this is what customers are actually charged.
2. **Published feed** — a single machine-readable `pricing.json` served by the app
   (public file, regenerated from the canonical code). Contains: products, prices, cadence,
   trial flags, family base/per-person/lifetime rule, the 1–6 matrix, seat prices, add-on,
   trial/refund/upgrade rules, and a `verified_at` date.
3. **Website** — fetches the feed at build time and renders every number from it. No price
   is typed into website markup, copy, meta descriptions or schema.org blocks.
4. **Human documents** — `PRICING_SCHEME.md` (for copywriters and the website AI) is
   generated from the same feed, so its numbers can never drift from layer 1.

If the website can't consume the feed yet, it uses `PRICING_SCHEME.md` as its only source
and someone re-checks it by hand on the cadence in §7.

---

## 5. Change-control process

Any price change, one cycle, in this order:

1. **Decide** — the pricing owner approves the new price, its effective date, and whether
   existing members keep the old price (grandfathering).
2. **Change the app server first** — `familyPackages.ts` and/or `familyPricing.ts`. Nothing
   else is authoritative until this lands.
3. **Regenerate the mirrors in the same change** — `src/lib/landingPlans.js`,
   `src/lib/familyPlans.js`, `src/lib/trialPlans.js`, `src/lib/chatKnowledge.js`,
   `PRICING_SCHEME.md`, `public/finbump-pricing-scheme.md`. A price change that touches
   only one of these is an unfinished change.
4. **Verify in the app** — open the paywall, Settings → Plan, the landing page and the
   family builder; confirm the numbers, the total and the checkout amount agree.
5. **Publish the app** — so the feed and the checkout carry the new price.
6. **Update the website** from the feed, then verify the live page.
7. **Record it** — add a line to the change log at the bottom of this file: date, what
   changed, old → new, who approved.

**Never** change the website first, and never run a website-only promotion that changes a
displayed price. Discounts, if any, are implemented as a real product in the canonical
code, not as copy.

---

## 6. Verification checklist (run after every change and monthly)

| Surface | What to check |
| --- | --- |
| App → paywall | Four individual options, correct prices, trial wording |
| App → Settings → Plan | Same four prices, correct savings badge (21% / 23%) |
| App → family builder | Base + per person, $0 at six, lifetime = 3× + $2, total matches |
| App → checkout | Charged amount equals the displayed total |
| App → landing page | Basic/Premium cards, family line, fine print |
| Website | Every number matches §2; family matrix matches; no capped-at-6 claim |
| Website metadata | Page title/description and schema.org offers carry the same prices |
| App store listings | Subscription price and trial wording match |
| Emails | Trial, receipt and upgrade mails quote the current price |
| In-app assistant | Price answers come from `chatKnowledge.js` and match §2 |
| Legacy members | Old prices still honored; nothing legacy shown as buyable |

---

## 7. Cadence and ownership

| When | Who | What |
| --- | --- | --- |
| On every price change | App implementer | §5, steps 2–5 |
| On every price change | Website implementer | §5, steps 6–7 |
| Monthly (1st business day) | App implementer | Run §6 end-to-end, log the result |
| Quarterly | Pricing owner | Review prices, grandfathering, and whether the feed is still the only source |
| Before any launch or campaign | Whoever runs it | Confirm the campaign quotes §2, not an older deck |

---

## 8. Rollout of this plan

| Phase | Work | Outcome |
| --- | --- | --- |
| **1 — Stop the bleeding** | Fix the five drift items in §3; hand this document + `PRICING_SCHEME.md` to the website team | App and website say the same thing this week |
| **2 — Publish the feed** | Generate `pricing.json` from the canonical code and serve it from the app | Website has a URL to read instead of a document to copy |
| **3 — Wire the website** | Website renders prices from the feed at build time | Prices can no longer be typed wrong |
| **4 — Lock it** | Add a pre-publish check that compares the mirrors (`landingPlans`, `familyPlans`, `trialPlans`, `chatKnowledge`, `PRICING_SCHEME.md`) against the canonical code and fails on a mismatch | Drift is caught before it ships |

Until phase 4 lands, the monthly §6 run is the safety net.

---

## Appendix A — copy blocks (use verbatim)

> **Family plan:** one plan for you and everyone you add, all on the same tier — Basic
> You and the first person you add each pay the full rate — Basic $9.49/yr each, Premium
> $18.49/yr each — and every person after them pays $7.49/yr on Basic, $12.49/yr on Premium.
> Add six connections and your own cost drops to $0, because filling the family earns you
> a lifetime membership. Lifetime family is three years of that yearly total plus $2, paid
> once — the lifetime membership is yours, the purchaser only, and each connection you add
> is covered for one year.

> **Fine print:** Prices in USD. The 7-day free trial converts to the plan you choose
> unless you cancel before day 7. No ads on any plan, ever.

> **Trial:** 7 days free, then $9.49/year (Basic) or $18.49/year (Premium). A card is
> required; the first charge is on day 8. You can pay today instead if you prefer.

> **Cancellation:** request it from Settings. After the trial, canceling stops your next
> renewal and you keep access to the end of the period you already paid for. There is no
> refund for unused time on any plan.

---

## Appendix B — machine-readable block

```json
{
  "brand": "FinBump",
  "currency": "USD",
  "verified_at": "2026-11-28",
  "min_charge": 0.50,
  "trial_days": 7,
  "free_plan": false,
  "individual": [
    { "id": "keepsake-basic-yearly",      "name": "Basic",              "price": 9.49,  "cadence": "year", "trial": true,  "tier": "basic",   "lifetime": false },
    { "id": "keepsake-basic-lifetime",    "name": "Lifetime Basic",     "price": 28.49, "cadence": "once", "trial": false, "tier": "basic",   "lifetime": true },
    { "id": "keepsake-premium-yearly",    "name": "Premium",            "price": 18.49, "cadence": "year", "trial": true,  "tier": "premium", "lifetime": false },
    { "id": "keepsake-premium-lifetime",  "name": "Lifetime Premium",   "price": 57.59, "cadence": "once", "trial": false, "tier": "premium", "lifetime": true }
  ],
  "family": {
    "formula_annual": "your_cost + base_rate_for_first_connection + per_person * (connections_added - 1)",
    "formula_lifetime": "3 * annual + 2",
    "your_cost_free_at_connections": 6,
    "same_tier_for_everyone": true,
    "renews_yearly": true,
    "purchaser_lifetime_is_theirs_only": true,
    "basic":   { "your_cost": 9.49,  "per_person": 7.49  },
    "premium": { "your_cost": 18.49, "per_person": 12.49 },
    "matrix": [
      { "connections": 1, "basic_annual": 18.98, "basic_lifetime": 58.94,  "premium_annual": 36.98, "premium_lifetime": 112.94 },
      { "connections": 2, "basic_annual": 26.47, "basic_lifetime": 81.41,  "premium_annual": 49.47, "premium_lifetime": 150.41 },
      { "connections": 3, "basic_annual": 33.96, "basic_lifetime": 103.88, "premium_annual": 61.96, "premium_lifetime": 187.88 },
      { "connections": 4, "basic_annual": 41.45, "basic_lifetime": 126.35, "premium_annual": 74.45, "premium_lifetime": 225.35 },
      { "connections": 5, "basic_annual": 48.94, "basic_lifetime": 148.82, "premium_annual": 86.94, "premium_lifetime": 262.82 },
      { "connections": 6, "basic_annual": 46.94, "basic_lifetime": 142.82, "premium_annual": 80.94, "premium_lifetime": 244.82 }
    ]
  },
  "seats": {
    "formula": "per_person * people_added",
    "basic_per_person": 7.49,
    "premium_per_person": 12.49
  },
  "add_on_extra_person": { "price": 10.00, "cadence": "once", "max_quantity_per_checkout": 20 },
  "annual_vs_quarterly_savings": { "basic": 0.21, "premium": 0.23 },
  "refund": {
    "during_trial": "none needed; access ends at trial end",
    "after_trial": "no refund on any plan, the Family Vault included; access runs to the end of the paid period",
    "prorated_refunds": false
  },
  "upgrade_to_lifetime": { "full_price": true, "credit_for_prior_payments": false },
  "pass_code_days": { "annual": 365, "monthly": 30 },
  "ads_on_any_plan": false
}
```

---

## Change log

| Date | Change | Old → new | Approved by |
| --- | --- | --- | --- |
| 2026-11-28 | Plan created; family lifetime formula documented as 3 × annual + $2 | — | — |
