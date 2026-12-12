// Per-user daily AI call cap. Prevents runaway integration-credit spend from
// a single user (intentional or accidental). Each AI backend function calls
// checkAiRateLimit() before forwarding to InvokeLLM; when the user has exhausted
// their daily allowance the caller returns a 429 immediately.
//
// A member on the 7-day free trial has every Premium feature unlocked, but a
// smaller daily allowance than a paid membership (TRIAL_DAILY_LIMIT), so the
// trial cannot be used as a free month of AI credits. The returned `message`
// names the trial allowance next to the paid one, so the UI can tell the member
// what a paid membership includes instead of just refusing the request.
//
// All operations use asServiceRole so the AiUsageDaily entity can stay
// admin-only (users can't tamper with their own counters).

const FREE_DAILY_LIMIT = 20;
const TRIAL_DAILY_LIMIT = 10;
const PREMIUM_DAILY_LIMIT = 50;

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

// What the member is told when the cap is reached. A trial member is reminded
// of the larger allowance a paid membership includes.
function limitMessage(isTrial: boolean, limit: number): string {
  if (isTrial) {
    return `You've reached today's free-trial limit of ${limit} AI actions. A paid Premium membership includes ${PREMIUM_DAILY_LIMIT} a day.`;
  }
  return `You've reached today's limit of ${limit} AI actions. Try again tomorrow.`;
}

// True while a 7-day free trial is running on this account. Read from the
// purchase ledger (admin-only writes), never from the client-writable
// User.plan / User.passExpiresAt fields.
async function isOnActiveTrial(base44: any, userId: string): Promise<boolean> {
  try {
    const purchases = await base44.asServiceRole.entities.Base44Purchase.filter({
      appUserId: userId,
      status: "paid",
    });
    const now = Date.now();
    return (purchases ?? []).some(
      (p: any) =>
        !!p.trialEndDate &&
        new Date(p.trialEndDate).getTime() > now &&
        p.autoRenew !== false,
    );
  } catch {
    return false;
  }
}

// Atomically claims one slot of today's allowance for this user+feature. The
// `count < limit` filter makes the cap part of the write itself, so a parallel
// burst of requests cannot all read the same pre-limit count and slip past it —
// the read-modify-write pattern would let a user multiply their daily allowance
// simply by firing concurrent requests. Returns the number of rows actually
// incremented (0 = already at the limit, or no row yet for today).
async function claimSlot(
  base44: any,
  userId: string,
  date: string,
  feature: string,
  limit: number,
): Promise<number> {
  const res = await base44.asServiceRole.entities.AiUsageDaily.updateMany(
    { userId, date, feature, count: { $lt: limit } },
    { $inc: { count: 1 } },
  );
  return Number(res?.updated ?? 0);
}

// Checks the user's AI usage for today, claiming one slot when they are still
// under their cap. Returns { allowed, count, limit } — when allowed is false the
// caller should return a 429 immediately. `isTrial` may be passed when the
// caller already knows the member is on a trial; otherwise it is read from the
// ledger for Premium callers.
export async function checkAiRateLimit(
  base44: any,
  userId: string,
  feature: string,
  isPremium = false,
  isTrial?: boolean,
): Promise<{
  allowed: boolean;
  count: number;
  limit: number;
  isTrial: boolean;
  paidLimit: number;
  trialLimit: number;
  message: string;
}> {
  // Only Premium features get the trial allowance: free-tier features are
  // already capped at the free limit for everyone.
  const onTrial = isPremium && (isTrial ?? (await isOnActiveTrial(base44, userId)));
  const limit = onTrial
    ? TRIAL_DAILY_LIMIT
    : isPremium
      ? PREMIUM_DAILY_LIMIT
      : FREE_DAILY_LIMIT;
  const info = {
    limit,
    isTrial: onTrial,
    paidLimit: PREMIUM_DAILY_LIMIT,
    trialLimit: TRIAL_DAILY_LIMIT,
    message: limitMessage(onTrial, limit),
  };
  const date = todayUTC();

  // 1. Claim the slot atomically — the common, race-safe path.
  if ((await claimSlot(base44, userId, date, feature, limit)) >= 1) {
    return { allowed: true, count: 0, ...info };
  }

  // 2. Nothing claimed: either the counter is at the limit, or no row exists yet
  //    for today. Distinguish by reading.
  const existing = await base44.asServiceRole.entities.AiUsageDaily.filter({
    userId,
    date,
    feature,
  });

  if (existing?.length) {
    // A row exists. A concurrent create may have landed between our first claim
    // and this read, so retry the claim once before treating it as at-limit. The
    // counter is only ever incremented while it is still below the cap, so a
    // retry can never overshoot it.
    if ((await claimSlot(base44, userId, date, feature, limit)) >= 1) {
      return { allowed: true, count: 0, ...info };
    }
    return { allowed: false, count: Number(existing[0].count || limit), ...info };
  }

  // 3. First AI call today — create the counter row. Two simultaneous first
  //    calls can each create a row, which at worst inflates the day's allowance
  //    by the number of simultaneous first calls (the same residual as
  //    codeAttemptLimit.ts); the cap still holds for every later call.
  await base44.asServiceRole.entities.AiUsageDaily.create({ userId, date, feature, count: 1 });
  return { allowed: true, count: 1, ...info };
}