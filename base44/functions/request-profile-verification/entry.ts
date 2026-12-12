import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Sends a six-digit code to the account's own email address before the user is
// allowed to change the name FinBump calls them by. The code is stored on the
// server only (ProfileVerification is admin-readable), so it can never be read
// back out of the app.
const CODE_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;

function maskEmail(email) {
  const [name, domain] = String(email || '').split('@');
  if (!domain) return '';
  const visible = name.slice(0, 1);
  return `${visible}${'*'.repeat(Math.max(1, name.length - 1))}@${domain}`;
}

export default async function (req) {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const email = String(user.email || '').trim().toLowerCase();
    if (!email) return Response.json({ error: 'This account has no email address.' }, { status: 400 });

    // One code per minute per account, so the endpoint cannot be used to flood
    // someone's inbox.
    const page = await base44.asServiceRole.entities.ProfileVerification.filter(
      { userId: user.id },
      { sort: '-created_date', limit: 3 }
    );
    const recent = Array.isArray(page) ? page : (page?.items || []);
    const last = recent[0];
    if (last?.created_date) {
      const waited = (Date.now() - new Date(last.created_date).getTime()) / 1000;
      if (waited < RESEND_COOLDOWN_SECONDS) {
        return Response.json(
          { error: 'Please wait a moment before asking for another code.', retryAfter: Math.ceil(RESEND_COOLDOWN_SECONDS - waited) },
          { status: 429 }
        );
      }
    }

    const bytes = new Uint32Array(1);
    crypto.getRandomValues(bytes);
    const code = String(100000 + (bytes[0] % 900000));
    const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000).toISOString();

    await base44.asServiceRole.entities.ProfileVerification.create({
      userId: user.id,
      email,
      code,
      expiresAt,
      attempts: 0,
    });

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: 'Your FinBump verification code',
        from_name: 'FinBump',
        category: 'transactional',
        body: [
          'Here is your FinBump verification code:',
          '',
          code,
          '',
          `It expires in ${CODE_TTL_MINUTES} minutes. Enter it in FinBump to change the name the app calls you by.`,
          '',
          "If you didn't ask for this, you can ignore this email — nothing changes until the code is entered.",
        ].join('\n'),
      });
    } catch (emailErr) {
      console.error('request-profile-verification: SendEmail failed', emailErr?.message || emailErr);
      return Response.json({ error: "We couldn't send the email. Please try again." }, { status: 502 });
    }

    return Response.json({ ok: true, email: maskEmail(email), expiresInMinutes: CODE_TTL_MINUTES });
  } catch (error) {
    console.error('request-profile-verification failed', error?.message || error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}