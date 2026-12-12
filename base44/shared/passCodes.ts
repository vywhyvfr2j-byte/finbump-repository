// One place that turns a purchased family seat into a shareable pass code.
//
// Both generate-pass-code (a member tapping "share") and send-invite-nudges (the
// scheduled invite email) have to claim a credit the same way: the PassCredit
// ledger is the single source of truth, because the built-in User entity cannot
// do an atomic conditional decrement. Each row is claimed with a conditional
// updateMany (status still "available"), so two concurrent requests can never
// spend one credit twice.

export const PASS_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Human-readable and unambiguous (no O/0/I/1), from a CSPRNG: the code grants
// Premium, so it must not be predictable from previously issued codes. The
// alphabet is exactly 32 characters, so `byte % 32` is uniform — no modulo bias.
export function newPassCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let suffix = '';
  for (let i = 0; i < 6; i++) suffix += PASS_ALPHABET[bytes[i] % PASS_ALPHABET.length];
  return `KS-${suffix}`;
}

export async function createPassFromCredit(
  db: any,
  { ownerId, ownerEmail, passType, label, packageId }: {
    ownerId: string;
    ownerEmail?: string | null;
    passType: 'annual' | 'monthly';
    label?: string | null;
    packageId?: string | null;
  },
) {
  const available = await db.entities.PassCredit.filter({
    ownerId, passType, status: 'available',
  });
  if (!available?.length) {
    return { error: `You have no ${passType} passes left to share.` };
  }

  const now = new Date().toISOString();
  let claimed: any = null;
  for (const row of available) {
    const res = await db.entities.PassCredit.updateMany(
      { id: row.id, status: 'available' },
      { $set: { status: 'consumed', consumedBy: ownerId, consumedAt: now } },
    );
    if (Number(res?.updated ?? 0) >= 1) { claimed = row; break; }
  }
  if (!claimed) {
    // Every candidate row was consumed by a concurrent request.
    return { error: `You have no ${passType} passes left to share.` };
  }

  const code = newPassCode();
  const record = await db.entities.PassCode.create({
    code,
    passType,
    // The credit knows which tier it was bought for (a Basic family's seats are
    // Basic). Older credits predate tiers and are Premium.
    tier: claimed?.tier === 'basic' ? 'basic' : 'premium',
    packageId: packageId || claimed?.packageId || null,
    purchaserId: ownerId,
    purchaserEmail: ownerEmail || null,
    label: label || null,
  });

  const remainingRows = await db.entities.PassCredit.filter({
    ownerId, passType, status: 'available',
  });

  return {
    code,
    passType,
    remaining: remainingRows?.length ?? 0,
    creditId: claimed.id,
    codeId: record?.id || null,
  };
}