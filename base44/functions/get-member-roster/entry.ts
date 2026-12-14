import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { checkPremiumEntitlement } from '../../shared/entitlement.ts';

// Admin-only roster of every app user with the plan they are actually on, so the
// owner can tell at a glance who holds an active Premium membership. The tier is
// read from the purchase and pass-code ledgers — the same source the app's access
// check uses — never from the client-writable User.plan field.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only.' }, { status: 403 });

    const db = base44.asServiceRole;
    const users = await db.entities.User.list();
    const people = (users ?? []).filter((u: any) => u.email);

    const rows: any[] = [];
    // Six entitlement checks at a time: each one reads the ledgers, and a Worker
    // holds six connections at once.
    for (let i = 0; i < people.length; i += 6) {
      const chunk = people.slice(i, i + 6);
      const settled = await Promise.allSettled(
        chunk.map((u: any) => checkPremiumEntitlement(db, u.id, u.email)),
      );
      chunk.forEach((u: any, idx: number) => {
        const result = settled[idx];
        const entitlement = result.status === 'fulfilled' ? result.value : null;
        rows.push({
          id: u.id,
          name: u.full_name || '',
          email: u.email,
          role: u.role || 'user',
          tier: entitlement?.tier ?? null,
          isLifetime: !!entitlement?.isLifetime,
          joined: u.created_date || null,
        });
      });
    }

    const rank: Record<string, number> = { premium: 0, basic: 1 };
    rows.sort((a, b) => {
      const ra = rank[a.tier] ?? 2;
      const rb = rank[b.tier] ?? 2;
      if (ra !== rb) return ra - rb;
      return String(a.name || a.email).localeCompare(String(b.name || b.email));
    });

    return Response.json({
      rows,
      total: rows.length,
      premiumCount: rows.filter((r) => r.tier === 'premium').length,
    });
  } catch (error: any) {
    console.error('get-member-roster error', error?.message || error);
    return Response.json({ error: 'Could not load members.' }, { status: 500 });
  }
}