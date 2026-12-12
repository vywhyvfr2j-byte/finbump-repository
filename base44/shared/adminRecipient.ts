// The operator's address, for the scheduled jobs that mail one summary to the
// person running the app (upgrade ideas, launch checklist).
//
// These jobs used to load every account to find the first admin. That read is
// O(users) — a few hundred pages at 100k accounts, spent to recover a single
// email address. Asking for the admin role directly keeps the cost constant no
// matter how large the base gets.
//
// The User entity only takes the positional form (query, sort, limit, skip) and
// answers with an array — an options object is refused.
// The admin lookup is the same for every caller, so it is held briefly in this
// module instead of being re-read on each call: one read per minute at most,
// shared across the jobs running in the same instance.
const CACHE_MS = 60 * 1000;
let cachedAdmin: { email: string } | null = null;
let cachedAt = 0;

export async function findAdminWithEmail(base44: any): Promise<{ email: string } | null> {
  const now = Date.now();
  if (cachedAt && now - cachedAt < CACHE_MS) return cachedAdmin;

  const admins: any[] = await base44.asServiceRole.entities.User.filter(
    { role: 'admin' },
    '-created_date',
    10,
    0,
  );
  cachedAdmin = (admins || []).find((u: any) => u?.email) ?? null;
  cachedAt = now;
  return cachedAdmin;
}