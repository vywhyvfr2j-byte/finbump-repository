// Billing grace: a few days of access after a paid period lapses.
//
// A card that fails on the trial's first charge, or a renewal that is a moment
// late, must never lock a member out of their own memories the second the clock
// rolls over. Access continues for GRACE_DAYS past the lapse, then stops.
//
// Grace never extends a plan someone ended on purpose: a subscription Base44
// Payments reports as CANCELED or ENDED gets no grace at all.
//
// Used by shared/entitlement.ts, which check-access reads, so the gate, the
// feature gates and the backend functions all see the same answer.

export const GRACE_DAYS = 3;

const DAY = 24 * 60 * 60 * 1000;

// Subscription statuses that mean "this plan is not being paid right now".
export const FAILING_SUBSCRIPTION_STATUSES = [
  'PAST_DUE',
  'PENDING',
  'EXPIRED',
  'SUSPENDED',
  'FAILED',
  'UNPAID',
];

export function subscriptionStatusOf(purchase: any): string {
  return String(purchase?.subscriptionStatus ?? '').toUpperCase();
}

function timeOf(value: unknown): number | null {
  if (!value) return null;
  const ms = new Date(String(value)).getTime();
  return Number.isFinite(ms) ? ms : null;
}

// The instant the member's paid time ran out, when that can be told.
function lapsedAt(purchase: any, status: string): number | null {
  const trialEnd = timeOf(purchase?.trialEndDate);
  const checked = timeOf(purchase?.subscriptionCheckedAt);
  if (FAILING_SUBSCRIPTION_STATUSES.includes(status)) {
    // When the failure was seen. If it was never recorded, the lapse is unknown
    // and the member keeps access rather than losing it on a guess.
    return checked ?? Number.POSITIVE_INFINITY;
  }
  return trialEnd;
}

// True while a lapsed plan is still inside its grace window, so an entitlement
// check should keep granting access.
export function inBillingGrace(purchase: any, now: number = Date.now()): boolean {
  const status = subscriptionStatusOf(purchase);
  if (status === 'CANCELED' || status === 'ENDED') return false;
  const start = lapsedAt(purchase, status);
  if (start === null) return false;
  if (!Number.isFinite(start)) return true;
  if (now < start) return false;
  return now < start + GRACE_DAYS * DAY;
}