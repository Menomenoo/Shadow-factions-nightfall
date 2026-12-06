# Shadow Factions: Nightfall — فصائل الظل: نايتفل

Standalone, deployable web version of the Arabic RTL dark-fantasy RPG
**Shadow Factions: Nightfall** (Muse artifact v19 parity — v20).

Arabic-only. Cloud-only save via Supabase (email sign-in, `public.profiles`).
Top-up is **simulated only** in this build — no real money moves.

## License — الترخيص

© 2026 Mina (Menomenoo). All rights reserved.

This game is source-available under the **PolyForm Noncommercial License 1.0.0** — see [LICENSE](LICENSE).
You may play it, study it, and share it for noncommercial purposes. Commercial use, selling, or
republishing it as your own game requires a separate written license from the owner.

اللعبة محمية بترخيص PolyForm Noncommercial: الاستخدام الشخصي والتعليمي مسموح، والاستخدام التجاري
(البيع أو النشر كأنها لعبتك) ممنوع بدون إذن كتابي من المالك.

## What is in this repo

- `index.html` — game shell (auth gate, onboarding, top bar, slim immersive bar, bottom nav)
- `styles.css` — dark neon-noir theme, responsive; immersive screens (Market, Companions, Hideout, Top-up, Leaderboard, Quests) hide the top bar and show only a slim back bar
- `app.js` — game logic: auth, cloud save, character, contracts, raids, boss, Arena (real-PvP queue + labelled practice-vs-bot), City War (5 districts), Market, Companions (6), Hideout + themes, Top-up (shard packs / VIP / Battle Pass / faction & name cards), Leaderboard, Quests, Settings (name + 8 avatars), gift codes `NIGHTFALL` / `MOON`, Full Moon Friday, luck wheel, invite code
- `data.js` — catalogs (factions incl. secret 4th **أسياد العدم**, weapons, armors, companions, shard packs, districts)
- `config.js` — runtime config, injected at build time from env vars (placeholders in the repo)
- `netlify.toml` + `scripts/build-config.js` + `package.json` — Netlify build
- `supabase/schema.sql` — operator-only SQL for `profiles` + `pvp_queue` (run once in Supabase SQL Editor; players never see it)
- `manifest.json` — PWA install metadata

## Run locally

```bash
cp .env.example .env   # fill in your publishable key
npm run build          # injects config.js from .env
npm start              # serves on http://localhost:8080
```

Or open `index.html` after `npm run build` — without env vars the game shows a
config warning instead of a fake login.

## Deploy to Netlify (5 minutes)

1. Netlify → **Add new site → Import an existing project** → pick this GitHub repo.
2. Build command: `node scripts/decode-assets.js && node scripts/build-config.js` — Publish directory: `.`
   (already set in `netlify.toml`, so defaults are fine).
3. **Site settings → Environment variables** — add:
   - `SUPABASE_URL` = `https://ewdfqngdbuvmxyllfbjh.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY` = your Supabase **publishable** (anon) key
4. Deploy. Every push to `main` redeploys automatically.
5. In Supabase → Authentication → URL Configuration, add the Netlify site URL
   to **Site URL** and **Redirect URLs** (e.g. `https://your-site.netlify.app/**`).

**Never** put a Supabase secret / service-role key in this repo, in Netlify
env vars for the browser, or in chat. Only the publishable key is used in
client code.

## Supabase setup (once)

Run `supabase/schema.sql` in the Supabase SQL Editor. It creates
`public.profiles` (with `snapshot jsonb` holding the full player state) and
`public.pvp_queue`, with RLS so each player can only read/write their own row.

## What is in v20 (v19 parity)

- **Artwork — real 3D images, no emoji placeholders:** `assets/` holds 60
  images (stored as `*.webp.b64` base64 text in Git because the GitHub
  connector pushes UTF-8 text only; `scripts/decode-assets.js` decodes them
  to real `.webp` files during the Netlify build and locally): 21 weapons (16 gold + 4 shard-only premium + guild champion),
  5 armors, 4 relics, 4 gadgets, 4 crafted Tier-4 items, 6 companions,
  3 hideout buildings, 8 avatars, 4 faction heroes, moon boss. Every item,
  companion, avatar and faction in `data.js` references its image.
  Honest note: the Muse artifact's original image files cannot be exported
  from the Muse bundle, so these are newly generated 3D renders in the same
  dark neon-noir style — same items, same names, same stats, new renders.
- **Real PvP:** matchmaking runs through the `pvp_queue` table in Supabase
  (public SELECT on queue rows — level/elo only — so waiting players can see
  each other; see `supabase/schema.sql`). The game polls every 5s; if no real
  opponent is online within 45 seconds it says so plainly and refunds the
  4 ⚡ entry energy. A bot is never presented as a real player; practice-vs-bot
  is a separate, clearly labelled mode. Every match is recorded in
  `pvp_matches` and resolved server-side by `netlify/functions/pvp-resolve.js`
  (K=32 Elo, needs `SUPABASE_SERVICE_ROLE_KEY` in Netlify env vars), so the
  LOSER's Elo + 30 gold are applied to their profile even if they are offline
  — they are also claimed on next sign-in from `pvp_matches`.
- **Guilds:** shared `guilds` / `guild_members` / `guild_chat` / `guild_wars`
  tables — create/join/leave, donate gold for guild points, guild chat, and
  seasonal guild wars (weekly points, champion sword + title for winners).
- **Friend invites:** redeeming a friend's code gives the redeemer 150 gold
  + 5 shards, and writes an `invite_credits` row so the inviter is credited
  the same on their next sign-in.
- **Full Moon Friday 20:00–22:00 Cairo:** rewards ×2, rare moon boss, countdown.
- **King of the City:** weekly king = top real player by Elo, shown with crown
  on the top bar; only the king can declare a 2-hour faction war.
- **Faction / name cards:** faction card 150 shards, once per season, two-step
  confirm, zeroes old faction war points and leaves the guild; name card
  80 shards, once per season, rejects offensive names; first name change is free.
- **PWA:** `sw.js` service worker caches the shell; notifications for full
  energy / wars / Full Moon while the app is open. Closed-app push still
  needs a push server (not included).
- **Payments:** simulated only. Real payments need a gateway (Paymob for
  Egypt EGP / Xsolla for Egypt+Gulf) + a server webhook that verifies payment
  before granting shards — not wired in this build.

## Beta note

If you run this as an open beta, announce from day 1 that accounts will be
wiped at official launch, and give beta testers a founder reward so they do
not feel cheated.
