// Pricing shown on the public landing page (src/pages/Welcome.jsx).
// Mirrors the products and prices in base44/shared/familyPackages.ts, which is
// what checkout actually charges — update both together when a price changes.

export const LANDING_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Everything you need to stay close.',
    price: '$9.99',
    period: '/ year',
    lifetime: '$29.99 once',
    cta: 'Start 1-week free trial',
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
    price: '$19.99',
    period: '/ year',
    lifetime: '$59.99 once',
    cta: 'Start 1-week free trial',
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
  'Family Plan: give one year of FinBump Premium for $12.99, or Basic for $7.99, per family member. After their first year, each member renews at the standard annual price — $19.99 on Premium, $9.99 on Basic — unless they cancel. Add six family members and earn a free lifetime membership at your own tier.';

export const PRICING_FINE_PRINT =
  'Start with a 1-week free trial. Your subscription renews automatically unless you cancel at least 24 hours before the trial or the current period ends. Cancel anytime in your account settings. No ads on any plan, ever.';