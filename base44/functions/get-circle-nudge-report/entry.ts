import { createClientFromRequest } from 'npm:@base44/sdk@0.8.64';
import { listAll } from "../../shared/batchProcess.ts";
import { PRODUCTS } from "../../shared/familyPackages.ts";

// Tracking for the day 60-90 "start your own circle" nudge, read by the growth
// dashboard: how many members sit on someone else's vault, how many have been
// asked, and how many went on to host a circle of their own.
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

    const ownCircle = new Set<string>();
    for (const code of codes) {
      if (code.purchaserId) ownCircle.add(code.purchaserId);
    }
    for (const purchase of purchases) {
      if (purchase.status !== 'paid' || !purchase.appUserId) continue;
      if (PRODUCTS[purchase.productId]?.family) ownCircle.add(purchase.appUserId);
    }

    const members = new Set<string>();
    let nudged = 0;
    let startedOwnCircle = 0;
    let eligibleNow = 0;
    let lastNudgeAt: string | null = null;

    for (const code of codes) {
      if (!code.usedBy || !code.usedAt || code.revokedAt) continue;
      members.add(code.usedBy);

      if (code.startedOwnCircleAt || ownCircle.has(code.usedBy)) startedOwnCircle++;
      if (code.circleNudgedAt) {
        nudged++;
        if (!lastNudgeAt || code.circleNudgedAt > lastNudgeAt) lastNudgeAt = code.circleNudgedAt;
        continue;
      }

      const ageDays = (now - new Date(code.usedAt).getTime()) / DAY;
      if (ageDays >= NUDGE_FROM_DAYS && ageDays <= NUDGE_UNTIL_DAYS) eligibleNow++;
    }

    return Response.json({
      members: members.size,
      nudged,
      startedOwnCircle,
      eligibleNow,
      lastNudgeAt,
    });
  } catch (error) {
    console.error('get-circle-nudge-report error', error?.message || error);
    return Response.json({ error: 'Could not load the circle nudge report.' }, { status: 500 });
  }
}