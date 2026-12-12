import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Admin-only report of how members found FinBump: each account carries the
// answer it gave during signup, so one roster read is the whole dataset.
const SOURCES = ['friend_family', 'social', 'search', 'other'];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'forbidden', message: 'Admin access required' }, { status: 403 });
    }

    const users = await base44.asServiceRole.entities.User.list('-created_date', 5000);
    const roster = users || [];

    const counts: Record<string, number> = { friend_family: 0, social: 0, search: 0, other: 0 };
    const monthsMap = new Map<string, any>();
    const otherNotes: Array<{ text: string; month: string }> = [];
    let answered = 0;

    for (const u of roster) {
      const key = SOURCES.includes(u.referralSource) ? u.referralSource : null;
      const month = (u.created_date || '').slice(0, 7) || 'unknown';

      let row = monthsMap.get(month);
      if (!row) {
        row = { month, friend_family: 0, social: 0, search: 0, other: 0, answered: 0, total: 0 };
        monthsMap.set(month, row);
      }
      row.total += 1;

      if (key) {
        counts[key] += 1;
        row[key] += 1;
        row.answered += 1;
        answered += 1;
        if (key === 'other' && u.referralSourceOther && otherNotes.length < 50) {
          otherNotes.push({ text: u.referralSourceOther, month });
        }
      }
    }

    const sources = SOURCES.map((key) => ({
      key,
      count: counts[key],
      share: answered ? Math.round((counts[key] / answered) * 1000) / 10 : 0,
    }));

    const months = [...monthsMap.values()].sort((a, b) => (a.month < b.month ? 1 : -1));

    return Response.json({
      totals: { members: roster.length, answered, unanswered: roster.length - answered },
      sources,
      months,
      otherNotes,
    });
  } catch (error) {
    console.error('get-referral-report failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}