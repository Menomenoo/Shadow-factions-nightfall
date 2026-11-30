// Netlify Function: resolve a real PvP match server-side.
// POST { winnerId, loserId, winnerName, loserName, winnerElo, loserElo }
// Uses the Supabase SERVICE-ROLE key from Netlify env vars ONLY — it is
// never in the repo, never in client code. If the env vars are missing,
// the function returns 501 and the client falls back to writing a
// pvp_matches row (which the loser claims on next sign-in).
// Elo: standard K=32, expected score from the rating difference.
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'POST only' };
  if (!SUPABASE_URL || !SERVICE_KEY) return { statusCode: 501, body: JSON.stringify({ error: 'server not configured' }) };
  let b;
  try { b = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, body: 'bad json' }; }
  const { winnerId, loserId, winnerName, loserName, winnerElo, loserElo } = b;
  if (!winnerId || !loserId || winnerId === loserId) return { statusCode: 400, body: 'bad players' };
  const expected = (a, c) => 1 / (1 + Math.pow(10, (c - a) / 400));
  const wAfter = Math.max(800, Math.round(winnerElo + 32 * (1 - expected(winnerElo, loserElo))));
  const lAfter = Math.max(800, Math.round(loserElo + 32 * (0 - expected(loserElo, winnerElo))));
  const headers = { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  // Record the match so the loser can claim it even if offline.
  const res = await fetch(SUPABASE_URL + '/rest/v1/pvp_matches', {
    method: 'POST', headers,
    body: JSON.stringify({ winner_id: winnerId, loser_id: loserId, winner_name: winnerName || '', loser_name: loserName || '', winner_elo_after: wAfter, loser_elo_after: lAfter, winner_gold: 160, loser_gold: 30 }),
  });
  if (!res.ok) return { statusCode: 502, body: JSON.stringify({ error: 'match record failed', detail: await res.text() }) };
  // Apply the loser's Elo + consolation gold to their profile snapshot.
  const prof = await fetch(SUPABASE_URL + '/rest/v1/profiles?id=eq.' + loserId + '&select=snapshot', { headers });
  const rows = await prof.json().catch(() => []);
  if (rows && rows[0] && rows[0].snapshot) {
    const snap = rows[0].snapshot;
    snap.elo = lAfter; snap.losses = (snap.losses || 0) + 1; snap.streak = 0; snap.gold = (snap.gold || 0) + 30;
    await fetch(SUPABASE_URL + '/rest/v1/profiles?id=eq.' + loserId, {
      method: 'PATCH', headers,
      body: JSON.stringify({ snapshot: snap, gold: snap.gold, updated_at: new Date().toISOString() }),
    });
  }
  return { statusCode: 200, body: JSON.stringify({ winnerEloAfter: wAfter, loserEloAfter: lAfter }) };
};
