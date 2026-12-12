// The free trial every individual subscription plan is sold with.
//
// One constant, read by create-checkout (the checkout's freeTrialPeriod) and by
// payments-webhook (the trialEndDate stamped on the purchase), so the length the
// buyer is promised and the length the ledger records can never drift apart.
// The client mirrors it in src/lib/trialPlans.js — change both together.
export const TRIAL_DAYS = 10;

const DAY = 24 * 60 * 60 * 1000;

// The instant the trial ends, `TRIAL_DAYS` after the day it started.
export function trialEndFrom(start: Date): Date {
  return new Date(start.getTime() + TRIAL_DAYS * DAY);
}