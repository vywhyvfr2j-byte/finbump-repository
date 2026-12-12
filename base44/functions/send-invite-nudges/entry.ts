import { createClientFromRequest } from 'npm:@base44/sdk@0.8.64';
import { filterAll } from '../../shared/batchProcess.ts';
import { isQuietHours } from '../../shared/quietHours.ts';
import { createPassFromCredit } from '../../shared/passCodes.ts';
import { resolveAppUrl } from '../../shared/appUrl.ts';
import { PRODUCTS } from '../../shared/familyPackages.ts';

// The invite nudge, in two shapes.
//
//   family     - the member bought a family plan and still has an empty seat.
//                The seat is already paid for, so they get their own invite
//                link, ready to forward.
//   individual - the member pays for their own plan. They have nothing to give
//                away, so they get a plain invitation to pass FinBump to a
//                friend who is trying to keep up with their own people.
//
// Three rules keep either one from becoming spam:
//   - Never twice in 120 days, per member and per kind. Every send is recorded
//     in InviteNudge, and a member with a send inside the window is skipped.
//   - A family invite only goes out while a seat is actually empty (an unspent
//     pass credit), and never to someone who already holds an unused code,
//     because the link is already in their hands.
//   - Never inside a member's quiet hours. They are left un-emailed, so the
//     next daily run reaches them once their open hours begin.

const NUDGE_WINDOW_DAYS = 120;
const MAX_PER_RUN = 40;
const DAY_MS = 24 * 60 * 60 * 1000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const db = base44.asServiceRole;
    const appUrl = resolveAppUrl(req);
    const cutoff = Date.now() - NUDGE_WINDOW_DAYS * DAY_MS;

    // Everyone nudged inside the window is out, for that kind of invite.
    const logs = await filterAll<any>(db.entities.InviteNudge, {});
    const recent = new Set<string>();
    for (const log of logs) {
      if (!log.userId || !log.kind) continue;
      if (new Date(log.sentAt || 0).getTime() > cutoff) recent.add(`${log.kind}:${log.userId}`);
    }
    const canNudge = (kind: string, id: string) => !recent.has(`${kind}:${id}`);

    // --- Family: an unspent pass credit is an empty seat ---
    const credits = await filterAll<any>(db.entities.PassCredit, { status: 'available' });
    const seatOwners = new Map<string, string>();
    for (const credit of credits) {
      if (!credit.ownerId) continue;
      if (!seatOwners.has(credit.ownerId)) seatOwners.set(credit.ownerId, credit.passType || 'annual');
    }

    const codes = await filterAll<any>(db.entities.PassCode, {});
    const holdsCode = new Set<string>();
    for (const code of codes) {
      if (!code.purchaserId || code.usedBy || code.revokedAt) continue;
      holdsCode.add(code.purchaserId);
    }

    const familyTargets = [...seatOwners.keys()].filter(
      (id) => !holdsCode.has(id) && canNudge('family', id),
    );

    // --- Individual: a paid plan of their own, not a family seat ---
    const purchases = await filterAll<any>(db.entities.Base44Purchase, { status: 'paid' });
    const individualTargets: string[] = [];
    const seen = new Set<string>();
    for (const purchase of purchases) {
      const ownerId = purchase.appUserId;
      if (!ownerId || seen.has(ownerId)) continue;
      const product = PRODUCTS[purchase.productId];
      if (!product) continue;
      // Family plans, seat packs and add-on seats belong to the family invite.
      if (product.family || product.seats || product.addOn) continue;
      // Someone with an empty family seat gets the family invite instead.
      if (seatOwners.has(ownerId)) continue;
      seen.add(ownerId);
      if (canNudge('individual', ownerId)) individualTargets.push(ownerId);
    }

    const allTargets = [...new Set([...familyTargets, ...individualTargets])];
    if (allTargets.length === 0) {
      return Response.json({
        ok: true, examined: 0, family: 0, individual: 0, held: 0, failed: 0, skipped: 0,
      });
    }

    const prefs = await filterAll<any>(db.entities.UserPreference, {
      created_by_id: { $in: allTargets },
    });
    const prefByOwner = new Map(prefs.map((p) => [p.created_by_id, p]));

    const readUser = (id: string) =>
      db.entities.User.get(id).catch((e) => {
        console.error('send-invite-nudges: could not read member', id, e?.message || e);
        return null;
      });

    const record = (ownerId: string, kind: string, code?: string | null) =>
      db.entities.InviteNudge.create({
        userId: ownerId,
        kind,
        sentAt: new Date().toISOString(),
        code: code || null,
      }).catch((e) => {
        console.error('send-invite-nudges: could not record nudge', ownerId, e?.message || e);
      });

    let familySent = 0;
    let individualSent = 0;
    let held = 0;
    let failed = 0;
    let skipped = 0;
    const handled = new Set<string>();

    for (const ownerId of familyTargets.slice(0, MAX_PER_RUN)) {
      if (isQuietHours(prefByOwner.get(ownerId))) { held++; continue; }

      const owner = await readUser(ownerId);
      if (!owner?.email || owner.role === 'admin') { skipped++; continue; }

      const passType = seatOwners.get(ownerId) === 'monthly' ? 'monthly' : 'annual';
      const created = await createPassFromCredit(db, {
        ownerId,
        ownerEmail: owner.email,
        passType,
        label: 'Invite link',
      });
      if (created.error) { skipped++; continue; }

      const inviteLink = `${appUrl}/join?code=${encodeURIComponent(created.code)}`;
      const send = await db.integrations.Core.SendEmail({
        to: owner.email,
        template_name: 'ShareYourPass',
        variables: {
          first_name: String(owner.full_name || '').trim().split(/\s+/)[0] || 'there',
          code: created.code,
          invite_link: inviteLink,
          app_link: `${appUrl}/people`,
        },
        category: 'marketing',
      }).catch((e) => ({ success: false, reason: 'error', message: e?.message }));

      if (send?.success === false) {
        failed++;
        console.error('send-invite-nudges: family send refused', ownerId, send.reason || send.message);
        // Hand the seat back, so a member whose email failed is not left holding
        // a code they never heard about and is retried on a later run.
        if (created.codeId) await db.entities.PassCode.delete(created.codeId).catch(() => {});
        await db.entities.PassCredit.update(created.creditId, {
          status: 'available', consumedBy: null, consumedAt: null,
        }).catch(() => {});
        continue;
      }

      await record(ownerId, 'family', created.code);
      handled.add(ownerId);
      familySent++;
    }

    for (const ownerId of individualTargets.slice(0, MAX_PER_RUN)) {
      if (handled.has(ownerId)) continue;
      if (isQuietHours(prefByOwner.get(ownerId))) { held++; continue; }

      const owner = await readUser(ownerId);
      if (!owner?.email || owner.role === 'admin') { skipped++; continue; }

      const inviteLink = `${appUrl}/welcome`;
      const send = await db.integrations.Core.SendEmail({
        to: owner.email,
        template_name: 'ShareFinBump',
        variables: {
          first_name: String(owner.full_name || '').trim().split(/\s+/)[0] || 'there',
          invite_link: inviteLink,
          app_link: inviteLink,
        },
        category: 'marketing',
      }).catch((e) => ({ success: false, reason: 'error', message: e?.message }));

      if (send?.success === false) {
        failed++;
        console.error('send-invite-nudges: individual send refused', ownerId, send.reason || send.message);
        continue;
      }

      await record(ownerId, 'individual');
      individualSent++;
    }

    console.log('send-invite-nudges', {
      familyTargets: familyTargets.length,
      individualTargets: individualTargets.length,
      familySent, individualSent, held, failed, skipped,
    });
    return Response.json({
      ok: true,
      examined: allTargets.length,
      family: familySent,
      individual: individualSent,
      held,
      failed,
      skipped,
    });
  } catch (error) {
    console.error('send-invite-nudges error', error?.message || error);
    return Response.json({ error: 'Could not send the invite nudges.' }, { status: 500 });
  }
}