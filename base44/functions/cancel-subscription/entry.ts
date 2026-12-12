import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { calculateProration, getPlanConfig } from "../../shared/cancellationProration.ts";

// Creates a cancellation request for admin approval. FinBump does not issue
// prorated refunds on any plan, the Family Vault included: canceling stops the
// next renewal and the member keeps access until the end of the period already
// paid for. The "one day of a month includes the whole month" rule still dates
// the request, but refundAmount is always 0.
//
// During the 7-day trial: nothing has been charged; the request is flagged
// isTrial=true so the admin can soft-cancel without revoking trial access.
//
// The actual Wix cancellation happens in approve-cancellation after the
// admin reviews and approves — it is a soft cancel, so the paid period runs
// out and no money is returned.

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Sign in to manage your subscription.' }, { status: 401 });
    }

    // Resolve the user's paid subscription purchase (newest first)
    const purchases = await base44.asServiceRole.entities.Base44Purchase.filter({ appUserId: user.id });
    const paid = (purchases || [])
      .filter((p: any) => p.status === 'paid' && p.subscriptionId)
      .sort((a: any, b: any) => (b.paidAt || '').localeCompare(a.paidAt || ''));
    const target = paid[0];
    if (!target) {
      return Response.json({ error: 'No active subscription found to cancel.' }, { status: 404 });
    }

    // Check for existing pending request
    const existing = await base44.asServiceRole.entities.CancelRequest.filter({
      userId: user.id,
      status: 'pending',
    });
    if (existing && existing.length > 0) {
      return Response.json(
        { error: 'You already have a cancellation request pending review.' },
        { status: 409 }
      );
    }

    // Date the cancellation and confirm it is (or is not) inside the trial.
    // No refund is calculated on any plan — see cancellationProration.ts.
    const now = new Date().toISOString();
    const planConfig = getPlanConfig(target.productId);
    const proration = calculateProration(target.paidAt, target.trialEndDate, now, planConfig);

    // Create the cancellation request (authenticated user context — RLS
    // requires userId to match the signed-in user)
    const request = await base44.entities.CancelRequest.create({
      userId: user.id,
      userEmail: user.email,
      subscriptionId: target.subscriptionId,
      purchaseId: target.id,
      status: 'pending',
      requestDate: now,
      subscriptionStartDate: target.paidAt,
      trialEndDate: target.trialEndDate,
      isTrial: proration.isTrial,
      monthsUsed: proration.monthsUsed,
      effectiveDate: proration.effectiveDate,
      refundAmount: proration.refundAmount,
      annualPrice: planConfig.price,
    });

    return Response.json({
      ok: true,
      requestId: request.id,
      isTrial: proration.isTrial,
      monthsUsed: proration.monthsUsed,
      refundAmount: proration.refundAmount,
      effectiveDate: proration.effectiveDate,
    });
  } catch (error) {
    console.error('cancel-subscription error', error?.message || error);
    return Response.json({ error: 'Cancellation request failed.' }, { status: 500 });
  }
}