// Pricing shown on the public landing page (src/pages/Welcome.jsx).
// Mirrors the products and prices in base44/shared/familyPackages.ts, which is
// what checkout actually charges — update both together when a price changes.

export const LANDING_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Everything you need to stay close.',
    price: '$9.49',
    period: '/ year',
    lifetime: '$28.49 once',
    cta: 'Start 10-day free trial',
    features: [
      'Unlimited people, pets & groups',
      'Acts of support with gentle reminders',
      'Calendar, special dates & countdowns',
      'Personal notes & appreciation journal',
      'Prayer and care check-ins',
      'Progress over time',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'For the people who plan ahead.',
    price: '$18.49',
    period: '/ year',
    lifetime: '$57.59 once',
    cta: 'Start 10-day free trial',
    highlight: true,
    features: [
      'Everything in Basic',
      'Gift tracker with budgets & buy links',
      'AI gift finder with buy links',
      'AI message & card writer',
      'Card art, made just for them',
      'Vacation planner with itineraries',
      'Remembrance & Year in Moments',
      'Ask FinBump chat assistant',
    ],
  },
];

export const FAMILY_LINE =
  'Family Vault: one plan for you and everyone you add, all on the same tier. You and the first person you add each pay the full rate — Basic $9.49/yr each, Premium $18.49/yr each — and every person after them pays the discounted rate: $7.49/yr on Basic, $12.49/yr on Premium. Add six connections and your own cost drops to $0, because filling the Family Vault earns you a lifetime membership for yourself. Lifetime Family Vault is three years of that yearly total plus $2, paid once — the lifetime membership is yours, the purchaser only, and each connection you add is covered for one year.';

export const PRICING_FINE_PRINT =
  'Prices in USD. The 10-day free trial converts to the plan you choose unless you cancel before day 11. Canceling keeps your access to the end of the period you paid for, with no refund for unused time. No ads on any plan, ever.';