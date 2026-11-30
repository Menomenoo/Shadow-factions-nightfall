# Shadow Factions: Nightfall — فصائل الظل: نايتفل

Standalone, deployable web version of the Arabic RTL dark-fantasy RPG
**Shadow Factions: Nightfall** (Muse artifact v19 recreation).

Arabic-only. Cloud-only save via Supabase (email sign-in, `public.profiles`).
Top-up is **simulated only** in this build — no real money moves.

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
2. Build command: `node scripts/build-config.js` — Publish directory: `.`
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

## What is simplified vs the Muse artifact (v19)

This is a faithful recreation, not a byte-for-byte export — the Muse
fullstack artifact cannot be exported as a file, so the game was rebuilt
as a static site + Supabase:

- **Real PvP:** matchmaking runs through the `pvp_queue` table in Supabase.
  If no real opponent is online within 45 seconds the game says so plainly
  and refunds the 4 ⚡ entry energy. A bot is never presented as a real player;
  practice-vs-bot is a separate, clearly labelled mode. Cross-player Elo
  application for the *loser* needs a server function (not included) — the
  winner's side is applied locally and saved to their cloud profile.
- **Leaderboard / guilds / guild chat / wars:** leaderboard reads live
  `profiles` rows; guilds, guild chat and seasonal guild wars are stored
  in the player snapshot only in this build (no shared guild server yet).
- **Notifications:** PWA install metadata is included; push notifications
  only fire while the app is open (no service worker in a single-file bundle).
- **Images:** 3D weapon/companion/hideout artwork from the Muse build is not
  bundled here (it lives in the artifact); items use emoji + names. Drop
  artwork into an `assets/` folder and reference it from `data.js` to restore it.
- **Payments:** simulated only. Real payments need a gateway (Paymob for
  Egypt EGP / Xsolla for Egypt+Gulf) + a server webhook that verifies payment
  before granting shards — not wired in this build.

## Beta note

If you run this as an open beta, announce from day 1 that accounts will be
wiped at official launch, and give beta testers a founder reward so they do
not feel cheated.
