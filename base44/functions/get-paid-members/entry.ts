import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { PRODUCTS } from '../../shared/familyPackages.ts';

// Admin-only roster of paying members: who paid, on which plan, and when it next
// renews. Reads the immutable purchase ledger rather than the client-writable
// User.plan field, so the answer cannot be faked from a browser.

// Months between two charges of this product (quarterly products carry interval 3).
function cycleMonths(productDef: any): number | null {
  if (!productDef) return null;
  const n = Number(productDef.interval) || 1;
  return productDef.frequency === 'YEAR' ? 12 * n : n;
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date.getTime());
  d.setMonth(d.getMonth() + months);
  return d;
}

// The next date the member is charged: a trial that has not converted charges on
// its trial end; a live subscription charges one cycle after its last payment,
// rolled forward if that date has already passed.
function nextRenewalFor(purchase: any, productDef: any): string | null {
  if (!productDef || productDef.lifetime) return null;
  if (purchase.autoRenew === false) return null;
  const status = String(purchase.subscriptionStatus || '').toUpperCase();
  if (status === 'CANCELED' || status === 'ENDED') return null;

  const trialEnd = purchase.trialEndDate ? new Date(purchase.trialEndDate) : null;
  if (trialEnd && trialEnd.getTime() > Date.now()) return trialEnd.toISOString();

  const months = cycleMonths(productDef);
  const base = purchase.paidAt ? new Date(purchase.paidAt) : null;
  if (!months || !base) return null;

  let next = addMonths(base, months);
  for (let i = 0; i < 120 && next.getTime() <= Date.now(); i++) next = addMonths(next, months);
  return next.toISOString();
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only.' }, { status: 403 });

    const db = base44.asServiceRole;
    const page = await db.entities.Base44Purchase.filter({ status: 'paid' }, { sort: '-paidAt', limit: 500 });
    const purchases = page?.items ?? [];
    const users = await db.entities.User.list();

    const byId = new Map((users ?? []).map((u: any) => [u.id, u]));
    const byEmail = new Map((users ?? []).map((u: any) => [String(u.email || '').toLowerCase(), u]));

    // One row per buyer, however many payments they have.
    const groups = new Map<string, any[]>();
    for (const p of purchases) {
      // A seat bought for someone else is not the buyer's own plan.
      if (PRODUCTS[p.productId]?.addOn) continue;
      const key = p.appUserId || String(p.buyerEmail || '').toLowerCase();
      if (!key) continue;
      const list = groups.get(key) || [];
      list.push(p);
      groups.set(key, list);
    }

    const rows = Array.from(groups.values()).map((list) => {
      const lifetimeRow = list.find((p) => PRODUCTS[p.productId]?.lifetime || p.grantsLifetimeTier);
      const best = lifetimeRow
        || list.slice().sort((a, b) => new Date(b.paidAt || 0).getTime() - new Date(a.paidAt || 0).getTime())[0];
      const productDef = PRODUCTS[best.productId];
      const lifetime = !!productDef?.lifetime || !!best.grantsLifetimeTier;
      const account = best.appUserId
        ? byId.get(best.appUserId)
        : byEmail.get(String(best.buyerEmail || '').toLowerCase());

      return {
        id: best.id,
        userId: best.appUserId || account?.id || null,
        name: account?.full_name || '',
        email: account?.email || best.buyerEmail || '',
        plan: productDef?.title || best.productName || 'Plan',
        tier: productDef?.tier || null,
        amount: best.amount || '',
        currency: best.currency || 'USD',
        lifetime,
        status: String(best.subscriptionStatus || (lifetime ? 'LIFETIME' : 'ACTIVE')).toUpperCase(),
        autoRenew: best.autoRenew !== false,
        paidAt: best.paidAt || best.created_date || null,
        nextRenewal: lifetime ? null : nextRenewalFor(best, productDef),
      };
    }).sort((a, b) => String(b.paidAt || '').localeCompare(String(a.paidAt || '')));

    return Response.json({ rows, count: rows.length });
  } catch (error: any) {
    console.error('get-paid-members error', error?.message || error);
    return Response.json({ error: 'Could not load paid members.' }, { status: 500 });
  }
}