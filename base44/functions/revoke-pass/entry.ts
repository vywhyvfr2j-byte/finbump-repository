// Revokes a family seat: the plan owner removes a member from their group.
//
// The seat is freed (the pass code goes back to unused, so it can be offered to
// someone else) and the removed member's own plan is recomputed from the
// ledgers — so access ends immediately, unless they hold access another way
// (their own subscription, a different family's pass, or lifetime).
//
// Only the owner who issued the pass may revoke it.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { checkPremiumEntitlement } from "../../shared/entitlement.ts";

export default async function (req) {
  try {
    if (req.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }
    const base44 = createClientFromRequest(req);
    let user = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }
    if (!user) return Response.json({ error: "Sign in to continue." }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const passCodeId = String(body?.passCodeId || "");
    if (!passCodeId) return Response.json({ error: "Missing pass." }, { status: 400 });

    const db = base44.asServiceRole;
    let row = null;
    try {
      row = (await db.entities.PassCode.filter({ id: passCodeId }))?.[0] ?? null;
    } catch (err) {
      // A malformed id is not a server failure — it is simply not a pass.
      console.warn("revoke-pass: unusable pass id", { passCodeId, err: String(err) });
      row = null;
    }
    if (!row) return Response.json({ error: "That pass was not found." }, { status: 404 });
    if (row.purchaserId !== user.id) {
      return Response.json({ error: "Only the plan owner can remove this member." }, { status: 403 });
    }
    if (!row.usedBy) {
      return Response.json({ ok: true, alreadyUnused: true });
    }

    const memberId = row.usedBy;

    // Free the seat: the code becomes unused again and can be shared anew.
    await db.entities.PassCode.update(passCodeId, {
      usedBy: null,
      usedAt: null,
      usedByName: null,
      usedByEmail: null,
      revokedAt: new Date().toISOString(),
    });

    // Recompute the removed member's access from the ledgers rather than
    // assuming it is gone — they may hold a subscription or another pass.
    try {
      const member = (await db.entities.User.filter({ id: memberId }))?.[0];
      const entitlement = await checkPremiumEntitlement(db, memberId, member?.email);
      const nextPlan = entitlement.tier || "free";
      if (member?.plan !== nextPlan) {
        await db.entities.User.update(memberId, { plan: nextPlan });
      }
    } catch (err) {
      console.error("revoke-pass: could not recompute member access", { memberId, err });
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("revoke-pass error", error?.message || error);
    return Response.json({ error: "Could not remove this member." }, { status: 500 });
  }
}