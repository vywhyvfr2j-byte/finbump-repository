import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { batchMap, filterAllByCursor } from "../../shared/batchProcess.ts";
import { isQuietHours } from "../../shared/quietHours.ts";

// Scheduled by the "No Ugh Daily Reminder" workflow (6:00am America/Chicago —
// the day's first word has been live since midnight Eastern). Sends every member one
// push saying the day's word is ready, deep-linking to the game.
//
// Optional by design: a member turns it off with the "No Ugh daily reminder"
// switch in Settings (UserPreference.noUghReminder), and the general push
// opt-out (pushNotifications) silences it too. Quiet hours are respected: while
// a member's window is open nothing is sent, and they simply play when they
// open the app themselves.
//
// Security: requires an authenticated admin. The workflow's
// invoke_backend_function activity runs with an admin-level auth context.
//
// Note: SendPushNotification only delivers to a native iOS/Android build with
// push credentials configured. Without one every probe fails, which is a
// configuration state rather than a run failure — the run then reports
// pushNotConfigured and finishes cleanly so the schedule is never auto-paused.

const USER_PAGE = 500;
const MAX_USER_PAGES = 2000;

const TITLE = 'Your games are waiting';
const BODY = 'Today’s word, Ugh Mode and Ugh Unplugged! are ready — a few minutes keeps your streak alive.';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const svc = base44.asServiceRole;

    let sent = 0;
    let failed = 0;
    let skipped = 0;
    let usersSeen = 0;
    let probed = false;
    let notConfigured = false;

    const sendOne = async (recipient: any) => {
      await svc.integrations.Core.SendPushNotification({
        user_id: recipient.id,
        title: TITLE,
        content: BODY,
        action_label: 'Play',
        action_url: '/no-ugh',
      });
    };

    for (let skip = 0, pages = 0; pages < MAX_USER_PAGES; skip += USER_PAGE, pages++) {
      const pageUsers = await svc.entities.User.list('-created_date', USER_PAGE, skip);
      if (pageUsers.length === 0) break;
      usersSeen += pageUsers.length;

      const ids = pageUsers.map((u) => u.id);
      const prefs = await filterAllByCursor<any>(svc.entities.UserPreference, {
        created_by_id: { $in: ids },
      });
      const prefsByUser = new Map();
      for (const p of prefs) prefsByUser.set(p.created_by_id, p);

      const eligible = [];
      for (const u of pageUsers) {
        const pref = prefsByUser.get(u.id);

        // Turned off for No Ugh, or for push altogether.
        if (pref && (pref.noUghReminder === false || pref.pushNotifications === false)) {
          skipped++;
          continue;
        }

        // Quiet hours: nothing is pushed while the member's window is open.
        if (isQuietHours(pref)) {
          skipped++;
          continue;
        }

        eligible.push(u);
      }

      if (eligible.length > 0) {
        // Probe once: if every probe push fails, no native build with push
        // credentials is configured. Report it and stop rather than churn
        // through thousands of failing calls every morning.
        if (!probed) {
          const probeSize = Math.min(10, eligible.length);
          const probeResults = await batchMap(eligible.slice(0, probeSize), sendOne, 10);
          const probeFailed = probeResults.filter((r) => !r.ok).length;

          if (probeFailed === probeSize) {
            for (const r of probeResults) {
              console.error('no ugh push probe failed', r.error?.message || r.error);
            }
            console.warn(
              'push_not_configured: every probe push failed — no native iOS/Android build with push credentials is configured. Recording the run as skipped; the reminder starts delivering by itself once credentials exist.'
            );
            skipped += probeSize;
            notConfigured = true;
            break;
          }

          probed = true;
          for (const r of probeResults) {
            if (r.ok) sent++;
            else failed++;
          }
          eligible.splice(0, probeSize);
        }

        const restResults = await batchMap(eligible, sendOne, 200);
        for (const r of restResults) {
          if (r.ok) sent++;
          else {
            failed++;
            console.error('no ugh push failed', r.error?.message || r.error);
          }
        }
      }

      if (pageUsers.length < USER_PAGE) break;
    }

    return Response.json({
      ok: true,
      sent,
      failed,
      skipped,
      usersSeen,
      probed,
      pushNotConfigured: notConfigured,
      reason: notConfigured ? 'push_not_configured' : undefined,
    });
  } catch (error) {
    console.error(
      'send-no-ugh-reminder error',
      error?.message || error,
      JSON.stringify(error?.response?.data || error?.data || {})
    );
    return Response.json({ error: 'Could not send the No Ugh reminder.' }, { status: 500 });
  }
}