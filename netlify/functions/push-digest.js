// Netlify scheduled function: daily push digest for Shadow Factions: Nightfall.
// Reads all web-push subscriptions from Supabase and sends each a short
// Arabic digest notification. Runs once a day (see exports.config below).
// Uses the Supabase SERVICE-ROLE key and the VAPID keys from Netlify env
// vars ONLY — they are never in the repo, never in client code. If any env
// var is missing, the function logs and returns 200 (no crash, no retry
// storm); subscriptions that return 410/404 are deleted from the table.
const webpush = require('web-push');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;

// In-function schedule config (Netlify documented form for CommonJS
// functions). No duplicate schedule is set in netlify.toml.
exports.config = { schedule: '@daily' };

exports.handler = async () => {
  if (!SUPABASE_URL || !SERVICE_KEY || !VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.log('push-digest: missing env vars (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY); skipping');
    return { statusCode: 200, body: JSON.stringify({ skipped: true, reason: 'missing env vars' }) };
  }
  webpush.setVapidDetails('mailto:noreply@nightfall.example', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  const headers = { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY, 'Content-Type': 'application/json' };
  let rows;
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/push_subscriptions?select=player_id,subscription', { headers });
    if (!res.ok) { console.log('push-digest: failed to read subscriptions', res.status, await res.text()); return { statusCode: 200, body: JSON.stringify({ skipped: true, reason: 'subscription read failed' }) }; }
    rows = await res.json();
  } catch (e) {
    console.log('push-digest: subscription read error', e && e.message);
    return { statusCode: 200, body: JSON.stringify({ skipped: true, reason: 'subscription read error' }) };
  }
  if (!rows || !rows.length) { console.log('push-digest: no subscriptions'); return { statusCode: 200, body: JSON.stringify({ sent: 0, removed: 0 }) }; }
  const payload = JSON.stringify({ title: 'فصائل الظل: نايتفل', body: 'طاقتك ممتلئة وعقود جديدة بانتظارك في نايتفل!' });
  let sent = 0, removed = 0, failed = 0;
  for (const row of rows) {
    if (!row.subscription) { failed++; continue; }
    try {
      await webpush.sendNotification(row.subscription, payload);
      sent++;
    } catch (e) {
      if (e && (e.statusCode === 410 || e.statusCode === 404)) {
        // Subscription expired/unsubscribed: delete it so we stop trying.
        try {
          await fetch(SUPABASE_URL + '/rest/v1/push_subscriptions?player_id=eq.' + row.player_id, { method: 'DELETE', headers });
          removed++;
        } catch (delErr) { console.log('push-digest: delete failed for', row.player_id, delErr && delErr.message); failed++; }
      } else {
        console.log('push-digest: send failed for', row.player_id, e && e.statusCode, e && e.message);
        failed++;
      }
    }
  }
  console.log('push-digest: done', { sent, removed, failed, total: rows.length });
  return { statusCode: 200, body: JSON.stringify({ sent, removed, failed, total: rows.length }) };
};
