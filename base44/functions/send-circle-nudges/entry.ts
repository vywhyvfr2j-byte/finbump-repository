import { createClientFromRequest } from 'npm:@base44/sdk@0.8.64';
import { listAll, filterAll } from "../../shared/batchProcess.ts";
import { isQuietHours } from "../../shared/quietHours.ts";
import { PRODUCTS } from "../../shared/familyPackages.ts";

// Day 60-90 "start your own circle" nudge.
//
// A member who joined someone else's Family Vault is the best person to start a
// circle of their own: they already know what the vault does for them. Two
// months in, and again up to three months in, this asks them once — by email —
// to host their own.
//
// Two rules shape the delivery:
//   - It never lands inside a member's quiet window. A member in quiet hours is
//     skipped and left unstamped, so the next run of the hourly workflow sends
//     it once their open hours begin. That is the "open hour" delivery.
//   - It is asked once. circleNudgedAt is stamped on the pass row, so a member
//     is never emailed twice about the same seat.
//
// Tracking lives on the pass row too: startedOwnCircleAt is stamped the moment
// this function finds the member has bought a family plan or generated a pass
// of their own, which is what get-circle-nudge-report counts.

const DAY = 24 * 60 * 60 * 1000;
const NUDGE_FROM_DAYS = 60;
const NUDGE_UNTIL_DAYS = 90;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const db = base44.asServiceRole;
    const now = Date.now();

    const codes = await listAll<any>(db.entities.PassCode);
    const purchases = await listAll<any>(db.entities.Base44Purchase);

    // Who already hosts a circle of their own: they generated a pass, or they
    // bought a family plan (a purchaser who never handed out a code still has one).
    const ownCircle = new Set<string>();
    for (const code of codes) {
      if (code.purchaserId) ownCircle.add(code.purchaserId);
    }
    for (const purchase of purchases) {
      if (purchase.status !== 'paid' || !purchase.appUserId) continue;
      if (PRODUCTS[purchase.productId]?.family) ownCircle.add(purchase.appUserId);
    }

    // One row per member, so a member holding two seats is still asked once.
    const candidates = new Map<string, any>();
    let startedOwnCircle = 0;
    for (const code of codes) {
      if (!code.usedBy || !code.usedAt || code.revokedAt) continue;
      if (code.startedOwnCircleAt) continue;
      if (ownCircle.has(code.usedBy)) {
        await db.entities.PassCode.update(code.id, {
          startedOwnCircleAt: new Date().toISOString(),
        });
        startedOwnCircle++;
        continue;
      }
      const ageDays = (now - new Date(code.usedAt).getTime()) / DAY;
      if (ageDays < NUDGE_FROM_DAYS || ageDays > NUDGE_UNTIL_DAYS) continue;
      if (code.circleNudgedAt) continue;
      if (!candidates.has(code.usedBy)) candidates.set(code.usedBy, code);
    }

    const ids = [...candidates.keys()];
    if (ids.length === 0) {
      return Response.json({ ok: true, examined: 0, nudged: 0, held: 0, startedOwnCircle });
    }

    // Quiet hours are the inverse of open hours: a member is only nudged inside
    // the part of the day they have not asked us to stay out of.
    const prefs = await filterAll<any>(db.entities.UserPreference, {
      created_by_id: { $in: ids },
    });
    const prefByOwner = new Map(prefs.map((p) => [p.created_by_id, p]));

    const ready: any[] = [];
    let held = 0;
    for (const code of candidates.values()) {
      if (isQuietHours(prefByOwner.get(code.usedBy))) {
        held++;
        continue;
      }
      if (!code.usedByEmail) continue;
      ready.push(code);
    }

    let nudged = 0;
    let failed = 0;
    let unsubscribed = 0;

    // Small batches: the email service rate-limits a burst, and each send is
    // independent, so one failure must not stop the rest.
    for (let i = 0; i < ready.length; i += 5) {
      const batch = ready.slice(i, i + 5);
      const results = await Promise.allSettled(
        batch.map((code) =>
          db.integrations.Core.SendEmail({
            to: code.usedByEmail,
            template_name: 'StartYourCircle',
            variables: { first_name: String(code.usedByName || '').split(' ')[0] || 'there' },
            category: 'marketing',
          }),
        ),
      );
      for (let j = 0; j < results.length; j++) {
        const result = results[j];
        if (result.status !== 'fulfilled') {
          failed++;
          console.error('send-circle-nudges: send failed', batch[j]?.usedByEmail, result.reason?.message || result.reason);
          continue;
        }
        // A member who opted out of this app's email (or whose address hard-bounced)
        // is never retried: the seat is stamped so the next run leaves them alone.
        const send = result.value as any;
        if (send && send.success === false && ['unsubscribed', 'bounced', 'spam'].includes(String(send.reason))) {
          await db.entities.PassCode.update(batch[j].id, {
            circleNudgedAt: new Date().toISOString(),
          });
          unsubscribed++;
          continue;
        }
        if (send && send.success === false) {
          failed++;
          console.error('send-circle-nudges: send refused', batch[j]?.usedByEmail, send.reason || send.message);
          continue;
        }
        await db.entities.PassCode.update(batch[j].id, {
          circleNudgedAt: new Date().toISOString(),
        });
        nudged++;
      }
    }

    console.log('send-circle-nudges', { candidates: ids.length, nudged, held, failed, unsubscribed, startedOwnCircle });
    return Response.json({
      ok: true,
      examined: ids.length,
      nudged,
      held,
      failed,
      unsubscribed,
      startedOwnCircle,
    });
  } catch (error) {
    console.error('send-circle-nudges error', error?.message || error);
    return Response.json({ error: 'Could not send the circle nudges.' }, { status: 500 });
  }
}