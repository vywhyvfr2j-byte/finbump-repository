import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { escapeHtml } from '../../shared/escapeHtml.ts';

// Data-deletion request endpoint. The caller must be signed in, and the request is
// accepted only for the account they are signed in to: the submitted email is
// verified against the authenticated session before anything is written. It only
// records the request and notifies support — no account or data is erased here.
//
// It is still throttled two ways: per account email (so one person cannot repeat
// themselves) and globally per hour (so a script with several accounts cannot
// flood the support inbox or the database).
const MAX_NOTE_CHARS = 1000;
const MAX_REQUESTS_PER_HOUR = 3;
const MAX_GLOBAL_REQUESTS_PER_HOUR = 15;

export default async function (req) {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || '').trim().toLowerCase();
    const note = String(body?.note || '').trim().slice(0, MAX_NOTE_CHARS);
    // 'partial' = erase only the data the person names, keeping the account;
    // 'all' = erase the account and everything attached to it.
    const scope = body?.scope === 'partial' ? 'partial' : 'all';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'Enter the email address on your account.' }, { status: 400 });
    }
    if (scope === 'partial' && !note) {
      return Response.json({ error: 'Tell us which data you would like deleted.' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // Only the signed-in owner may ask for their data to be erased, and only for
    // the account they are signed in to — so nobody can file a deletion request
    // against someone else's account.
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) {
      return Response.json(
        { error: 'Please sign in to the account you want deleted.' },
        { status: 401 },
      );
    }
    const signedInEmail = String(user.email || '').trim().toLowerCase();
    if (!signedInEmail || signedInEmail !== email) {
      return Response.json(
        { error: 'Use the email address of the account you are signed in to.' },
        { status: 403 },
      );
    }

    // One request is enough; repeated submissions from the same address within
    // the hour are refused so the endpoint cannot be used to flood support.
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    // Global ceiling for the whole hour, independent of the address used: a
    // script that rotates emails would otherwise still be able to fill the
    // support inbox and the database. Real deletion requests are rare, so this
    // only ever trips under abuse.
    const recentAny = await base44.asServiceRole.entities.SupportMessage.filter(
      { source: 'deletion_request', created_date: { $gte: since } },
      { limit: MAX_GLOBAL_REQUESTS_PER_HOUR },
    );
    if ((recentAny?.items?.length ?? 0) >= MAX_GLOBAL_REQUESTS_PER_HOUR) {
      console.warn('request-account-deletion: hourly limit reached, request refused');
      return Response.json(
        { error: 'We are receiving a lot of requests right now. Please try again in an hour or email support.' },
        { status: 429 },
      );
    }
    const recent = await base44.asServiceRole.entities.SupportMessage.filter({
      source: 'deletion_request',
      senderEmail: email,
      created_date: { $gte: since },
    });
    if ((recent?.length ?? 0) >= MAX_REQUESTS_PER_HOUR) {
      return Response.json(
        { error: 'We already have your request. Deletion is completed within 30 days.' },
        { status: 429 },
      );
    }

    await base44.asServiceRole.entities.SupportMessage.create({
      senderName:
        scope === 'partial'
          ? 'Data deletion request (some data, account kept)'
          : 'Account deletion request (all data)',
      senderEmail: email,
      message: note || 'Requested deletion of this account and its associated data.',
      source: 'deletion_request',
      status: 'new',
    });

    const supportEmail = secrets.get('SUPPORT_EMAIL');
    if (supportEmail) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: supportEmail,
          subject:
            scope === 'partial'
              ? `Data deletion request (some data) from ${email}`
              : `Account deletion request from ${email}`,
          from_name: 'FinBump Data Deletion',
          body: [
            scope === 'partial'
              ? 'A request to delete SOME data (account kept) was submitted through the public web page.'
              : 'A request to delete the ACCOUNT and all data was submitted through the public web page.',
            '',
            `Account email: ${escapeHtml(email)}`,
            `Submitted: ${new Date().toISOString()}`,
            '',
            scope === 'partial' ? 'Data they asked to be deleted:' : 'Note from the person:',
            note ? escapeHtml(note) : '(none)',
            '',
            'The request is also saved in SupportMessage (source: deletion_request).',
          ].join('\n'),
        });
      } catch (emailErr) {
        // The request is already saved in SupportMessage, so a mail failure must
        // not tell the person their request was lost.
        console.error('request-account-deletion: SendEmail failed (request still saved)', emailErr?.message || emailErr);
      }
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error('request-account-deletion failed:', error?.message || error);
    return Response.json(
      { error: 'Could not send your request. Please try again or email support.' },
      { status: 500 },
    );
  }
}