# FinBump — Authoritative Pricing Document

**Share this file with the website team, the website AI, or any copywriter.**
It contains every price, product, rule and piece of pricing copy that the FinBump **app**
actually charges and shows. If the website disagrees with anything below, the website is
wrong and must be corrected to match this document.

- Brand name: **FinBump**
- Currency: **USD only**
- Payments provider: **Base44 Payments** (a normal hosted card checkout)
- Minimum chargeable amount: **$0.50** (the provider rejects anything lower)
- Prices are decimal strings in code (`"9.49"`), displayed with **2 decimals and a `$`**
- **Last verified against the app: 2026-11-28**

---

## 1. The one rule

> The app's server code is the only source of truth. The website, app store listings, emails
> and the in-app assistant are mirrors. When a mirror disagrees with the app, the mirror is
> corrected — never the other way round.

| Layer | File | Role |
| --- | --- | --- |
| **Server (authoritative)** | `base44/shared/familyPackages.ts` | Every product id, price, cadence, trial flag, tier |
| **Server (authoritative)** | `base44/shared/familyPricing.ts` | The family and seat price formula |
| **Server (authoritative)** | `base44/shared/cancellationProration.ts` | Cancellation dates (no refunds) |
| **Server (authoritative)** | `base44/shared/entitlement.ts` | What a purchase or pass actually unlocks |
| UI mirror | `src/lib/landingPlans.js` | Public landing page plans, family line, fine print |
| UI mirror | `src/lib/familyPlans.js` | In-app family builder numbers |
| UI mirror | `src/lib/trialPlans.js` | Trial labels |
| UI mirror | `src/components/billing/PlanOptionList.jsx` | The ways in (paywall) |
| UI mirror | `src/components/settings/SubscribePremium.jsx` | Settings → Plan cards |
| UI mirror | `src/lib/chatKnowledge.js`, `src/lib/chatScript.js` | What the in-app assistant says about price |

**Rule for the website:** rewrite the pricing page to match this document. Do **not** invent
plans, discounts, monthly billing, free tiers or credits, and do not edit app code from the
website side.

---

## 2. What FinBump sells (summary)

Two tiers, four ways to buy:

| | **Basic** | **Premium** |
| --- | --- | --- |
| Annual (10-day free trial) | **$9.49 / year** | **$18.49 / year** |
| Lifetime (one time) | **$28.49 once** | **$57.59 once** |
| Family Vault (annual) | you + 1st person $9.49 each, then $7.49 each | you + 1st person $18.49 each, then $12.49 each |
| Family Vault (lifetime) | 3 × the annual family total + $2 | 3 × the annual family total + $2 |
| Seat pack (you already have access) | $7.49 per person / year | $12.49 per person / year |
| Extra person add-on (Lifetime Family holders) | — | **$10.00 once each** |

There is **no free plan**. Every member enters through either the **10-day free trial**
(card on file, first charge on day 11) or a **paid plan today**.

---

## 3. Individual plans

| Product ID | Display name | Price | Cadence | Trial | Grants |
| --- | --- | --- | --- | --- | --- |
| `keepsake-basic-yearly` | FinBump Basic (Annual) | **$9.49** | per year, renews | 7 days | Basic |
| `keepsake-basic-lifetime` | FinBump Basic Lifetime | **$28.49** | one time, never renews | none | Basic, forever |
| `keepsake-premium-yearly` | FinBump Premium (Annual) | **$18.49** | per year, renews | 7 days | Premium |
| `keepsake-premium-lifetime` | FinBump Premium Lifetime | **$57.59** | one time, never renews | none | Premium, forever |

**Display strings the app uses** (use these or equivalent — never different numbers):

- `$9.49` · `/ year`
- `or $28.49 once, one time`
- `$18.49` · `/ year`
- `or $57.59 once, one time`
- `10-day free trial`
- `per year, renews`
- `one time, never renews`

**Lifetime break-even (safe to state):** Basic pays for itself after about 3 years
($28.49 ÷ $9.49); Premium after about 3.1 years ($57.59 ÷ $18.49).

### 3.1 Annual vs quarterly savings badge

Quarterly billing exists in the app **only for legacy subscribers** (§7). If the site shows
a "save X%" badge for annual, the correct figures are:

- Basic annual vs Basic quarterly ($2.99 × 4 = $11.96): **save 21%**
- Premium annual vs Premium quarterly ($5.99 × 4 = $23.96): **save 23%**

> The app's Settings badge currently prints "Save 21%" on both tiers and is being corrected
> to 23% for Premium. On the website use **21% for Basic and 23% for Premium**, or drop the
> badge entirely. Never print a savings figure that is not one of these two.

---

## 4. Basic vs Premium — exactly which features are paid

Use this split verbatim; it is what the app gates.

### Basic ($9.49/yr or $28.49 lifetime)
- Unlimited people, pets & groups
- Acts of support with gentle reminders
- Calendar, special dates & countdowns
- Personal notes & the appreciation journal
- Memory Moments — the daily evening check-in
- Prayer and care check-ins
- Standard cards (curated templates)
- Progress & history charts
- Partner pairing & sync

### Premium ($18.49/yr or $57.59 lifetime) — everything in Basic, plus
- Gift tracker with budgets & buy links
- AI gift finder with buy links
- AI message & card writer
- Ask FinBump chat assistant
- AI card art, made just for them
- Vacation planner with AI itinerary
- Grab a Meal group planning (RSVP links, AI meal plan)
- Year in Moments
- Remembering someone you have lost (remembrance dates)
- Family pass sharing

Premium is enforced **server-side** as well as in the UI, so this list is not marketing
language — it is the product.

---

## 5. Family Vault (annual and lifetime)

**The Family Vault is one plan for the purchaser and everyone they add, all on the same
tier.** One checkout, one renewal. The buyer picks the tier and how many people to add.

```
annual   = your own cost
           + the first person you add, at that same rate
           + (discounted per-person price × every person after them)
           your own cost = base plan price, or $0 at six connections
lifetime = (3 × that annual total) + $2, charged once
```

- Basic: **you and the first person you add pay $9.49 / year each**; every person after them pays **$7.49 / year**
- Premium: **you and the first person you add pay $18.49 / year each**; every person after them pays **$12.49 / year**
- **At six connections your own cost is $0** — filling the Family Vault earns the purchaser a
  lifetime membership for themselves, so the annual total is the first connection at full rate
  plus the five after it, and the lifetime price follows that lower total
- **Lifetime = 3× the annual total + $2**, one time, never renews — the lifetime membership
  is the purchaser's only

### 5.1 Every price

| Connections added | Basic annual | Basic lifetime | Premium annual | Premium lifetime |
| --- | --- | --- | --- | --- |
| 1 | **$18.98** | **$58.94** | **$36.98** | **$112.94** |
| 2 | **$26.47** | **$81.41** | **$49.47** | **$150.41** |
| 3 | **$33.96** | **$103.88** | **$61.96** | **$187.88** |
| 4 | **$41.45** | **$126.35** | **$74.45** | **$225.35** |
| 5 | **$48.94** | **$148.82** | **$86.94** | **$262.82** |
| 6 | **$46.94** | **$142.82** | **$80.94** | **$244.82** |

The six-connection row is lower than the five, because the purchaser's own line drops to $0.

### 5.2 Family rules the site must not contradict
- **Everyone in a Family Vault is on the same tier.** Basic and Premium are never mixed
  inside one Family Vault.
- **There is no published maximum of six.** Six is the point where the purchaser's own cost
  becomes $0 and they earn their lifetime membership; the app happily takes larger groups
  (the builder steps to ten and accepts a larger number typed in). Do **not** advertise a
  six-person cap, and do not advertise "unlimited family members" either — say "you plus
  everyone you add, all on the same tier".
- **The Family Vault renews yearly at the same amount** — no loyalty discount on the current
  Family Vault; a card is saved at checkout.
- **Filling six connections makes the purchaser's own membership lifetime** — the Family
  Vault itself stays on the yearly plan that renews. Phrase it exactly like that, and always say
  the lifetime membership is **for the purchaser only**.
- **At six connections the purchaser's own cost is $0**, so the annual total is just the
  six connections.
- **Each added person gets a shareable pass code** they redeem for their own access; annual
  passes run **365 days from redemption**. The purchaser can revoke a seat.
- **No free trial** on the Family Vault, lifetime plan, seat pack or add-on.

### 5.3 Copy block (use as-is)

> **Family Vault:** one plan for you and everyone you add, all on the same tier. You and the
> first person you add each pay the full rate — Basic $9.49/yr each, Premium $18.49/yr each —
> and every person after them pays the discounted rate: $7.49/yr on Basic, $12.49/yr on Premium.
> Add six connections and your own cost drops to $0, because filling the Family Vault earns
> you a lifetime membership. Lifetime Family Vault is three years of that yearly total plus
> $2, paid once — the lifetime membership is yours, the purchaser only, and each connection
> you add is covered for one year.

> **Fine print:** Prices in USD. The 10-day free trial converts to the plan you choose
> unless you cancel before day 11. Canceling keeps your access to the end of the period you
> paid for, with no refund for unused time. No ads on any plan, ever.

---

## 6. Seat packs and the extra-person add-on

### 6.1 Seat packs — for someone who already has access
A person who already has access of their own (a redeemed family pass, or their own
subscription) can host a group. Their own seat is covered, so they pay **only** for the
people they add — no base plan.

| People added | Basic seats / year | Premium seats / year |
| --- | --- | --- |
| 1 | **$7.49** | **$12.49** |
| 2 | **$14.98** | **$24.98** |
| 3 | **$22.47** | **$37.47** |
| 4 | **$29.96** | **$49.96** |
| 5 | **$37.45** | **$62.45** |
| 6 | **$44.94** | **$74.94** |

Same rules as §5.2: one tier for everyone, renews yearly, and **six added people earns the
buyer lifetime membership** for themselves.

### 6.2 Extra person add-on

| Product ID | Name | Price | Cadence | Notes |
| --- | --- | --- | --- | --- |
| `keepsake-extra-person` | FinBump Extra Person Pass | **$10.00** | one time, never renews | Adds **one** person to a Lifetime Family/Group plan. Bought in multiples (up to 20 per checkout). Grants a pass to someone else, never access to the buyer. |

---

## 7. Legacy products — honored, but NOT sold or advertised

These exist so existing subscribers keep their price and renewals. **Do not put them on the
website.** If the site lists them, remove them or move them to a small "existing members
keep their plan" note.

| Product ID | Name | Price | Cadence | Notes |
| --- | --- | --- | --- | --- |
| `keepsake-basic-monthly` | Basic Quarterly | $2.99 | every 3 months, renews | legacy, 7-day trial |
| `keepsake-premium-monthly` | Premium Quarterly | $5.99 | every 3 months, renews | legacy, 7-day trial |
| `keepsake-premium-quarterly` | Premium Quarterly (older price) | $6.99 | every 3 months, renews | legacy, 7-day trial |
| `keepsake-family-starter` | Family Starter | $29.99 | per year | legacy; renews at **$25.49** (15% loyalty) |
| `keepsake-family-package` | Family Package | $44.99 | per year | legacy; renews at **$38.24** (15% loyalty) |
| `keepsake-super-family` | Super Family Pass | $49.99 | per year | legacy; renews at **$42.49** (15% loyalty) |
| `keepsake-lifetime-essential` | Lifetime Essential | $79.99 | one time | legacy lifetime Premium |
| `keepsake-lifetime-plus` | Lifetime Plus | $119.99 | one time | legacy lifetime Premium + 2 passes |
| `keepsake-lifetime-premium` | Lifetime Premium Family | $179.99 | one time | legacy lifetime Premium + 4 passes |
| `keepsake-lifetime-family` | Lifetime Family | $199.99 | one time | legacy lifetime Premium + 6 passes |

Legacy family packages work differently from today's family plan: the price is fixed per
package and includes a set number of shareable passes. Year 1 is charged at full price; the
renewal subscription carries a **15% loyalty discount** and starts after a 365-day free
period.

---

## 8. Trial, checkout and access rules

1. **7 days free**, on annual (and legacy quarterly) Basic/Premium only.
2. **A card is required** to start the trial. First charge is on **day 8**, at the plan price
   chosen ($9.49 or $18.49 per year).
3. **Pay now** is always offered alongside the trial: the same plan, charged today, with
   **no trial period**. The trial is stopped so nobody is charged twice.
4. **One trial per member, ever.** Once a trial has been started, the paywall becomes
   pay-only.
5. **No trial** on lifetime plans, the Family Vault, seat packs or add-ons.
6. **Signing up does not unlock the app.** Access requires a running trial, a paid plan, a
   redeemed pass, or an admin-issued access code.
7. **No ads on any plan, ever.** Never sell an "ad-free upgrade" — every plan is ad-free.

---

## 9. Cancellation and refunds (state it exactly like this)

**There are no prorated refunds — not on the Family Vault, not on any other plan.**

- **During the 10-day trial:** no charge, no refund needed. Access ends when the trial ends.
- **After the trial:** the member may request cancellation from Settings. Canceling stops the
  next renewal; the member keeps access until the end of the period they already paid for,
  and **no money is returned for unused time**.
- **The app's actual behaviour:** `calculateProration` in
  `base44/shared/cancellationProration.ts` always returns `refundAmount: 0`, and
  `approve-cancellation` soft-cancels the Wix subscription (it never revokes the paid period).
  Access is dropped when the subscription itself ends.
- **Lifetime purchases** are one-time and are not part of the subscription cancellation flow;
  they are not refundable either.
- **Never promise a refund** on the site, in the app, in email, or in the chat assistant. The
  only exception is a statutory cancellation right, which support honours case by case.

---

## 10. Upgrades and passes

- **To a lifetime pass:** always charged at the **full lifetime price**. **No credit or
  proration** for payments already made on a subscription. The site must not advertise
  "upgrade for the difference" or "pay only the difference".
- **Basic → Premium** is a new purchase at the Premium price; there is no in-place tier
  switch.
- **Redeemed passes:** an annual pass grants access for **365 days** from the day it is
  redeemed (legacy monthly passes: 30 days). A Basic family's passes grant **Basic**; every
  other pass grants **Premium**.
- **Lifetime tiers that exist internally** (do not market as a ladder): Lifetime Basic
  ($28.49), Lifetime Premium ($57.59), Lifetime Essential ($79.99), Lifetime Plus
  ($119.99), Lifetime Premium Family ($179.99), Lifetime Family ($199.99). Only the first
  two are for sale to new members.

---

## 11. Machine-readable block

```json
{
  "brand": "FinBump",
  "currency": "USD",
  "verified_at": "2026-11-28",
  "min_charge": 0.50,
  "trial_days": 7,
  "free_plan": false,
  "individual": [
    { "id": "keepsake-basic-yearly",     "name": "Basic",            "price": 9.49,  "cadence": "year", "trial": true,  "tier": "basic",   "lifetime": false },
    { "id": "keepsake-basic-lifetime",   "name": "Lifetime Basic",   "price": 28.49, "cadence": "once", "trial": false, "tier": "basic",   "lifetime": true },
    { "id": "keepsake-premium-yearly",   "name": "Premium",          "price": 18.49, "cadence": "year", "trial": true,  "tier": "premium", "lifetime": false },
    { "id": "keepsake-premium-lifetime", "name": "Lifetime Premium", "price": 57.59, "cadence": "once", "trial": false, "tier": "premium", "lifetime": true }
  ],
  "family": {
    "formula_annual": "your_cost + base_rate_for_first_connection + per_person * (connections_added - 1)",
    "formula_lifetime": "3 * annual + 2",
    "your_cost_free_at_connections": 6,
    "max_connections_published": null,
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
  "lifetime_break_even_years": { "basic": 3.0, "premium": 3.11 },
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

## 12. Corrections checklist for the website

Apply every item, then re-read the page for anything that contradicts §1–§11.

1. Show **exactly four** individual choices: Basic annual $9.49, Basic lifetime $28.49,
   Premium annual $18.49, Premium lifetime $57.59. Delete any other individual price.
2. Never show **monthly** pricing. Billing is **annual** or **one time**. Quarterly exists
   only for legacy members.
3. Never show **Family Vault Starter / Family Vault / Super Family Vault Pass / Lifetime
   Essential / Lifetime Plus / Lifetime Premium Family Vault / Lifetime Family Vault** as
   buyable on their own.
4. State the Family Vault formula exactly: your own cost + per person, lifetime = **3× the
   annual total + $2**, and **filling six connections makes the purchaser's own cost $0 and
   earns them a lifetime membership**.
5. Do not publish a six-person cap on the Family Vault, and do not claim "unlimited" either.
6. Keep the **10-day free trial** claim on the recurring Basic and Premium plans (quarterly
   and annual) only — not on lifetime or Family Vault purchases — and always say a card
   is required and the first charge is on day 11.
7. Never describe a **free plan**, "free forever", "freemium", or a free tier with limits.
8. Never promise **credits, tokens, free seats, unlimited family members, or
   upgrade-for-the-difference**.
9. Use **USD** and 2-decimal prices with the `$` sign. Never localize or convert.
10. Keep the feature split in §4 intact — do not move a Premium feature into Basic or
    advertise a Premium feature as included in Basic.
11. State "**no ads on any plan, ever**" rather than selling an ad-free upgrade.
12. If the page quotes cancellation: access runs to the end of the period already paid for,
    and **no refund is issued for unused time** on any plan. Never promise a prorated refund.
13. If the page quotes a savings badge: **21% Basic / 23% Premium**, or none.

---

## 13. Keeping the website in sync

- This file is served publicly by the app at
  `https://finbump-memory.base44.app/finbump-pricing-scheme.md` — link to it or fetch it in
  the site build instead of retyping prices.
- Every price change lands in the app first, then in this file, then on the website, in that
  order. Never change a displayed price on the website alone.
- Re-check the live pricing page against this document on the **1st business day of each
  month**, and after any price change.
- The process, owners and verification checklist live in `docs/PRICING_SYNC_PLAN.md`.

---

*Last verified against the app: 2026-11-28.*
