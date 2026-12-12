import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Checks the six-digit code that request-profile-verification emailed to the
// account's own address. Only a correct, unexpired code marks the user as
// verified for this edit; the record is retired as soon as it is used, and
// after five wrong guesses.
const MAX_ATTEMPTS = 5;

export default async function (req) {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const body = await req.json().catch(() => ({}));
    const submitted = String(body?.code || '').replace(/\D/g, '').slice(0, 6);
    if (submitted.length !== 6) {
      return Response.json({ error: 'Enter the 6-digit code from your email.' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const page = await base44.asServiceRole.entities.ProfileVerification.filter(
      { userId: user.id },
      { sort: '-created_date', limit: 5 }
    );
    const rows = Array.isArray(page) ? page : (page?.items || []);
    const now = Date.now();
    // A record that has not been entered yet carries usedAt as null, so it is
    // filtered here rather than with a query operator.
    const current = rows.find(
      (r) => !r.usedAt && (!r.expiresAt || new Date(r.expiresAt).getTime() > now)
    );

    if (!current) {
      return Response.json({ error: 'That code has expired. Send a new one.' }, { status: 400 });
    }

    if (String(current.code) !== submitted) {
      const attempts = Number(current.attempts || 0) + 1;
      const retire = attempts >= MAX_ATTEMPTS;
      await base44.asServiceRole.entities.ProfileVerification.update(current.id, {
        attempts,
        ...(retire ? { usedAt: new Date().toISOString() } : {}),
      });
      return Response.json(
        { error: retire ? 'Too many tries. Send a new code.' : "That code didn't match. Try again." },
        { status: 400 }
      );
    }

    await base44.asServiceRole.entities.ProfileVerification.update(current.id, {
      usedAt: new Date().toISOString(),
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('verify-profile-code failed', error?.message || error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}