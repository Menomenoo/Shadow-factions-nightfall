/* Shadow Factions: Nightfall — standalone build (v20, v19 parity)
   Arabic-only, RTL. Supabase Auth + cloud-only save in public.profiles
   (snapshot jsonb). No localStorage save of progress.
   Top-up is SIMULATED: no real money moves.
   Real PvP: NO matchmaking queue (v86 — Mina rejected it: «وحشة»).
   The Arena shows a board of REAL players from public.profiles; a
   challenge is an async RANKED fight vs the opponent's saved snapshot
   (power via powerFromSnapshot). The match is resolved on the
   challenger's client and recorded in `pvp_matches` so EITHER side can
   claim their result on next sign-in (v80: the winner claims too — the
   old server function is gone). A bot is NEVER presented as a real
   player; practice-vs-bot was removed in v90 (Mina: no game has it).
   v41 — 11 new features: Endless Tower, co-op raids, daily dungeon, smart
   Nemesis memory, creator codes (both sides rewarded), live faction-war
   map, global chat + friends, real player market (10% commission +
   seller credits), seasonal story, paid cosmetics, real push plumbing. */
(function(){
'use strict';
window.__nightfallBooted = true; /* v129.45.1 — parse+start proof; watchdog self-heals mixed-cache loads */
const D = window.NIGHTFALL_DATA;
const CFG = window.NIGHTFALL_CONFIG || {};
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
/* v106 — blood shards are a DRAWN RED GEM everywhere (Mina, 2026-12-06):
   the droplet emoji rendered as a plain red circle on his phone, so the
   currency icon is now an inline SVG gem (identical on all phones, red to
   keep the blood identity; the name «شظايا الدم» is unchanged). SHARD_GEM
   is for innerHTML contexts; SHARD_TXT ('شظايا') is for plain-text contexts
   (toast() uses textContent, <option> text, stored logActivity text) — a
   word, never an emoji or raw SVG markup. The blood FACTION icon stays the
   droplet emoji (faction identity, not the currency) — see FACTION_ICONS /
   fIcon. v119 — all four resource icons are DRAWN inline SVGs from the
   original's home screen (see shardIcon/energyIcon/goldIcon): a tilted crystal
   shard (picture-exact), a blue-violet bolt for energy, a gold coin
   for gold. No ◆/⚡/🪙 emoji anywhere in the UI; the top bar (index.html)
   carries the same SVGs statically. */
/* v123 — the shard is the picture's TILTED faceted crystal (Mina 2026-12-07:
   "like the picture exactly"): elongated diamond tilted ~30 deg, pointed at
   both ends, deep crimson with bright pink-red facets + white sparkles.
   The old VERTICAL ruby (v119/v120) is gone everywhere incl. index.html. */
const SHARD_GEM = '<img class=\"ic-gem\" src=\"assets/shard-3d.webp\" alt=\"\" decoding=\"async\" onerror=\"window.__imgRetry(this,\'shard-3d\')\">';
function shardIcon(){ return SHARD_GEM; }
const SHARD_TXT = 'شظايا';
/* v123 — energy is the picture's glowing blue-violet bolt (Mina 2026-12-07:
   "like the picture exactly 100%"): sharper zigzag, white-hot core stripe,
   blue-violet gradient body, violet aura + sparkles. Gold coin untouched. */
const ENERGY_FALLBACK_SVG = '<svg class="ic-energy" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="boltGlowG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8B7DF5" stop-opacity=".6"/><stop offset=".6" stop-color="#7C6FF0" stop-opacity=".2"/><stop offset="1" stop-color="#7C6FF0" stop-opacity="0"/></radialGradient><linearGradient id="boltBodyG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C0392B"/><stop offset=".35" stop-color="#8B5CF6"/><stop offset=".65" stop-color="#8B5CF6"/><stop offset="1" stop-color="#922B21"/></linearGradient><linearGradient id="boltCoreG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5EDD8"/><stop offset=".5" stop-color="#8B5CF6"/><stop offset="1" stop-color="#922B21"/></linearGradient></defs><path d="M14 1.5 5.5 13H10L9 22.5 19 10.5h-4.5L14 1.5Z" fill="url(#boltGlowG)" transform="translate(12 12) scale(1.18) translate(-12 -12)" opacity=".7"/><path d="M14 1.5 5.5 13H10L9 22.5 19 10.5h-4.5L14 1.5Z" fill="url(#boltBodyG)" stroke="#7F1D1D" stroke-width="1" stroke-linejoin="round"/><path d="M13.4 4.4 7.3 12.7h3.3L9.8 19.6l7.2-8.7h-3.2L13.4 4.4Z" fill="url(#boltCoreG)" opacity=".9"/><path d="M13.6 5.8 10.4 12h2L11.8 17.6l4.4-5.4h-2.2L13.6 5.8Z" fill="#FFFFFF" opacity=".95"/><path d="M19.2 2.8 19.5 3.75 20.5 4.05 19.5 4.35 19.2 5.3 18.9 4.35 17.9 4.05 18.9 3.75Z" fill="#FFFFFF" opacity=".9"/><path d="M5.4 18.4 5.65 19.15 6.4 19.4 5.65 19.65 5.4 20.4 5.15 19.65 4.4 19.4 5.15 19.15Z" fill="#FFFFFF" opacity=".9"/><circle cx="20" cy="14.5" r=".7" fill="#F5EDD8"/></svg>'; /* v125-fix — the v123 drawn bolt, kept ONLY as the offline fallback if energy-3d.webp fails to load */
function energyIcon(){ return '<img class=\"ic-energy\" src=\"assets/energy-3d.webp\" alt=\"\" decoding=\"async\" onerror=\"window.__imgRetry(this,\'energy-3d\')\">'; }
/* v126 — Mina picked stone-A (tilted violet crystal, 2026-12-07 17:30) +
   swords-A (crossed swords, 2026-12-07 17:31), both after the 48px renders:
   wired as 3D webp images through the same pipeline as SHARD_GEM (img +
   __imgRetry fallback); the old inline SVGs stay as the on-error fallbacks,
   never deleted. Gold untouched (Mina has not picked it yet). */
const STONE_GEM = '<img class=\"ic-stone\" src=\"assets/stone-3d.webp\" alt=\"\" decoding=\"async\" onerror=\"window.__imgRetry(this,\'stone-3d\')\">';
const SWORDS_IMG = '<img class="ic-swords" src="assets/ic-arena-hero.webp?v129.56.16" alt="" decoding="async" onerror="window.__imgRetry(this,\'ic-arena-hero\')">'; /* v129.48.1 generated crossed swords */
/* v127 — Transformation Stone «حجر التحول» (Mina 2026-12-07 17:41): dark violet crystal in shadow claws; the faction-change card becomes a mysterious stone item. Same price/rules as the old card (150 shards, once/season, war lock, war-points reset) — re-skin + ritual only. */
const TRANSFORM_STONE = '<img class="transform-stone-img" src="assets/transform-stone.webp" alt="حجر التحول" decoding="async" onerror="window.__imgRetry(this,\'transform-stone\')">';
/* v119 — gold is a drawn gold coin like the original's home screen
   (round, gold, inner ring, embossed star in the center), not the 🪙 emoji.
   v120 — restyled to Mina's APPROVED slim-coin reference (2026-12-07 08:34):
   thin flat disc, thin rim, recessed groove ring, small spiral/swirl mark
   in the center (star removed), glossy but NOT thick/chunky. Rejected and
   NOT used: thick 3D coin (crescent+star, eclipse, black-crescent, raven,
   plain thick), gold bar, gold pouch. */
function goldIcon(){ return '<svg class="ic-gold" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="goldFace3d" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FCEEA8"/><stop offset=".35" stop-color="#F5D76E"/><stop offset=".65" stop-color="#E9B949"/><stop offset="1" stop-color="#D99A26"/></radialGradient><linearGradient id="goldSwirl3d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#F5D76E"/><stop offset="1" stop-color="#D4AF37"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#goldFace3d)" stroke="#7A5C14" stroke-width="1.4"/><circle cx="12" cy="12" r="9.3" fill="none" stroke="#F5D76E" stroke-width=".8" opacity=".7"/><circle cx="12" cy="12" r="8.2" fill="none" stroke="#A67C00" stroke-width="1.5" opacity="1"/><circle cx="12" cy="12" r="7.9" fill="none" stroke="#FCEEA8" stroke-width=".5" opacity=".6"/><path d="M12.0 7.7 L13.09 7.94 L14.05 8.45 L14.83 9.17 L15.38 10.05 L15.67 11.02 L15.7 12.0 L15.48 12.93 L15.03 13.75 L14.4 14.4 L13.65 14.86 L12.83 15.09 L12.0 15.1 L11.22 14.9 L10.55 14.51 L10.02 13.98 L9.66 13.35 L9.49 12.67 L9.5 12.0 L9.68 11.38 L10.01 10.85 L10.44 10.44 L10.95 10.18 L11.48 10.07 L12.0 10.1 L12.47 10.26 L12.85 10.53 L13.13 10.87 L13.3 11.25 L13.35 11.64 L13.3 12.0 L13.16 12.31 L12.95 12.55 L12.71 12.71 L12.45 12.78 L12.21 12.77 L12.0 12.7" fill="none" stroke="#A67C00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(.35 .45)"/><path d="M12.0 7.7 L13.09 7.94 L14.05 8.45 L14.83 9.17 L15.38 10.05 L15.67 11.02 L15.7 12.0 L15.48 12.93 L15.03 13.75 L14.4 14.4 L13.65 14.86 L12.83 15.09 L12.0 15.1 L11.22 14.9 L10.55 14.51 L10.02 13.98 L9.66 13.35 L9.49 12.67 L9.5 12.0 L9.68 11.38 L10.01 10.85 L10.44 10.44 L10.95 10.18 L11.48 10.07 L12.0 10.1 L12.47 10.26 L12.85 10.53 L13.13 10.87 L13.3 11.25 L13.35 11.64 L13.3 12.0 L13.16 12.31 L12.95 12.55 L12.71 12.71 L12.45 12.78 L12.21 12.77 L12.0 12.7" fill="none" stroke="url(#goldSwirl3d)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="8.6" cy="8.2" rx="2.4" ry="1.4" fill="#FFFFFF" opacity=".5" transform="rotate(-30 8.6 8.2)"/></svg>'; } /* v126 — clarity ONLY (Mina 2026-12-07: keep the coin, "خليها باينة"): spiral stroke 1.5→2.2, rim .9→1.4, groove 1.1→1.5; gold colors + shape unchanged, no replacement */
/* v123 — ONE drawn icon family, gothic redesign (replaces all pictographic emoji in UI
   strings): 24px grid, stroke #16233F 1.5, fills from the game palette
   (navy #16233F, gold #D4AF37, crimson #C0392B on ivory #F5EDD8).
   ic(name) returns the inline SVG for innerHTML contexts; plain-text
   contexts (toast/logActivity/<option>/title) use the Arabic word instead,
   never raw SVG markup. Resource icons stay the named v119/v120 helpers:
   SHARD_GEM/shardIcon() (tilted crystal, picture-exact), energyIcon() (glowing bolt, picture-exact), goldIcon() (coin);
   stoneIcon() below is the same pattern for shadow stones. The blood
   FACTION droplet emoji is kept (faction identity, not the shard icon).
   Two stroke-width exceptions kept as designed (read better bold at 16px):
   next (2.2 chevrons), pause (3.5 bars). */
const ICONS = {
  anchor: '<svg class="ic ic-anchor" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2" fill="#D4AF37"/><path d="M12 7v13M5 12a7 7 0 0 0 14 0M7 14l-2-2M17 14l2-2"/><path d="M10 20l2-2 2 2" stroke="#C0392B" stroke-width="2"/></svg>',
  battery: '<svg class="ic ic-battery" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="15" height="8" rx="2" fill="#16233F"/><rect x="18" y="11" width="3" height="2" fill="#D4AF37"/><rect x="5" y="10" width="7" height="4" fill="#7C6FF0"/><path d="M10 4h4" stroke="#D4AF37" stroke-width="2"/></svg>',
  blackdot: '<svg class="ic ic-blackdot" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7" fill="#16233F" stroke="#D4AF37" stroke-width="1.5"/><circle cx="9.5" cy="9.5" r="1.6" fill="#7C6FF0"/><path d="M15.5 15.5l1.5 1.5" stroke="#F5D76E" stroke-width="1.6"/></svg>',
  bell: '<svg class="ic ic-bell" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a6 6 0 0 1 6 6c0 3 1 4 2 5H4c1-1 2-2 2-5a6 6 0 0 1 6-6z" fill="#16233F"/><path d="M10 3.5h4" stroke="#D4AF37" stroke-width="2"/><circle cx="12" cy="18" r="1.8" fill="#C0392B"/><path d="M12 6l1 2-1 2-1-2z" fill="#D4AF37"/></svg>',
  book: '<svg class="ic ic-book" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1Z" fill="#16233F"/><path d="M5 6.5C8 5.5 10 5.5 12 6.5V18c-2-1-4-1-7 0Z" fill="#F5EDD8"/><path d="M19 6.5c-3-1-5-1-7 0V18c2-1 4-1 7 0Z" fill="#F5EDD8"/><path d="M12 6.5v11.5" stroke="#D4AF37" stroke-width="1.2"/><circle cx="12" cy="16.5" r="1.6" fill="#C0392B"/></svg>',
  boots: '<svg class="ic ic-boots" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h4v9l5 4v3H9Z" fill="#16233F"/><rect x="8" y="19" width="11" height="2" fill="#D4AF37"/><path d="M13 5h2M13 8h2" stroke="#C0392B" stroke-width="1.6"/></svg>',
  box: '<svg class="ic ic-box" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l8-4 8 4v10l-8 4-8-4z" fill="#16233F"/><path d="M12 5v14M4 9l8 4 8-4" stroke="#D4AF37"/><circle cx="12" cy="12" r="1.8" fill="#C0392B"/></svg>',
  brain: '<svg class="ic ic-brain" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5a4 4 0 0 0-3 7 3 3 0 0 0 2 5 4 4 0 0 0 7 1 4 4 0 0 0 3-4 3 3 0 0 0-2-5A4 4 0 0 0 8 5Z" fill="#C0392B"/><path d="M10 9c1 1 3 1 4 0M9 14c1-1 3-1 4 0" stroke="#F5EDD8"/><circle cx="12" cy="6.5" r="1" fill="#7C6FF0"/></svg>',
  brokenheart: '<svg class="ic ic-brokenheart" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20S4 15.5 4 9.5A4.5 4.5 0 0 1 12 7.5V20z" fill="#8B5CF6"/><path d="M12 20s8-4.5 8-10.5A4.5 4.5 0 0 0 12 7.5V20z" fill="#C0392B"/><path d="M12 7.5l-1.5 3 2 2-2 2 1.5 3" stroke="#D4AF37" stroke-width="1.6"/></svg>',
  burst: '<svg class="ic ic-burst" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l1.8 4.2L18 4.5l-1.5 4.2L21 10l-4 2.5L19 17l-4.5-1L12 20l-2.5-4L5 17l2-4.5L3 10l4.5-1.3L6 4.5l4.2 1.7L12 2z" fill="#C0392B"/><circle cx="12" cy="11" r="3" fill="#16233F"/><circle cx="12" cy="11" r="1.2" fill="#F5D76E"/></svg>',
  calendar: '<svg class="ic ic-calendar" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="2" fill="#16233F"/><path d="M4 10h16" stroke="#C0392B" stroke-width="2"/><path d="M8 3v4M16 3v4" stroke="#D4AF37" stroke-width="2"/><circle cx="12" cy="15.5" r="3.2" fill="#C0392B"/><path d="M13.8 13a3.2 3.2 0 1 0 0 5 2.5 2.5 0 0 1 0-5Z" fill="#F5D76E"/></svg>',
  cart: '<svg class="ic ic-cart" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l2-5h12l2 5v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9z" fill="#16233F"/><path d="M9 4l3-2 3 2" stroke="#D4AF37" stroke-width="1.8"/><circle cx="12" cy="13" r="3.4" fill="#D4AF37"/><circle cx="12" cy="13" r="2.2" fill="none" stroke="#B0793B"/><path d="M4 9h16" stroke="#C0392B" stroke-width="2"/></svg>',
  castle: '<svg class="ic ic-castle" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V9h2V6h3v3h4V6h3v3h2v12z" fill="#16233F"/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4z" fill="#D4AF37"/><circle cx="18.5" cy="4" r="1.8" fill="#C0392B"/><path d="M6 13h1.5M16.5 13H18M6 16h1.5M16.5 16H18" stroke="#F5D76E"/></svg>',
  chart: '<svg class="ic ic-chart" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M4 20V4" stroke="#D4AF37" stroke-width="2"/><rect x="7" y="14" width="3.5" height="6" fill="#C0392B"/><rect x="12" y="10" width="3.5" height="10" fill="#D4AF37"/><rect x="17" y="6" width="3.5" height="14" fill="#8B5CF6"/><path d="M7 13l5-4 5-3" stroke="#F5EDD8" stroke-width="1.4"/></svg>',
  checkbox: '<svg class="ic ic-checkbox" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3" fill="#16233F" stroke="#D4AF37"/><path d="M8 12.5l2.5 2.5L16 9.5" stroke="#F5D76E" stroke-width="2.4"/></svg>',
  chat: '<svg class="ic ic-chat" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-4 4v-4H4z" fill="#16233F"/><path d="M8 10.5h.5M12 10.5h.5M16 10.5h.5" stroke="#D4AF37" stroke-width="2.5"/><path d="M18 4l1 2-1 2-1-2z" fill="#C0392B"/></svg>',
  check: '<svg class="ic ic-check" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#D4AF37" stroke-width="2.4"/><path d="M12 3.5l1 1.8-1 1.2-1-1.2z" fill="#C0392B"/></svg>',
  church: '<svg class="ic ic-church" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-9l8-7 8 7v9z" fill="#16233F"/><path d="M12 2v3M10.5 3h3" stroke="#D4AF37" stroke-width="2"/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4z" fill="#C0392B"/><path d="M12 10v5M9.5 12.5h5" stroke="#F5D76E" stroke-width="1.6"/></svg>',
  city: '<svg class="ic ic-city" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21v-10h5v10zM10 21V6h5v15zM16 21v-8h5v8z" fill="#16233F"/><circle cx="18.5" cy="4.5" r="2.2" fill="#C0392B"/><path d="M5 14h1M5 17h1M12 9h1M12 12h1M12 15h1M18 15h1M18 18h1" stroke="#F5D76E"/></svg>',
  clapper: '<svg class="ic ic-clapper" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="16" height="11" rx="1" fill="#16233F"/><path d="M4 9L5 5h15l-1 4z" fill="#C0392B"/><path d="M8 5l-1 4M13 5l-1 4M18 5l-1 4" stroke="#F5EDD8"/><circle cx="12" cy="14.5" r="2" fill="#D4AF37"/></svg>',
  clock: '<svg class="ic ic-clock" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8" fill="#16233F"/><path d="M12 7v5l3.5 2" stroke="#F5D76E" stroke-width="2"/><path d="M12 4.5v1M12 18.5v1M4.5 12H6M18 12h1.5" stroke="#D4AF37"/><path d="M17 4.5a2.5 2.5 0 1 0 2 3.5 1.9 1.9 0 0 1-2-3.5Z" fill="#C0392B"/></svg>',
  coat: '<svg class="ic ic-coat" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l4 2 4-2 3 2-1 14H6L5 6Z" fill="#16233F"/><path d="M8 4l4 2 4-2" stroke="#D4AF37" stroke-width="1.8"/><circle cx="12" cy="10" r="1" fill="#C0392B"/><circle cx="12" cy="14.5" r="1" fill="#C0392B"/><path d="M12 6.5v13" stroke="#7C6FF0" stroke-width="1"/></svg>',
  cross: '<svg class="ic ic-cross" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#C0392B" stroke-width="2.4"/><circle cx="12" cy="12" r="9" fill="none" stroke="#D4AF37"/></svg>',
  crown: '<svg class="ic ic-crown" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18 3 8l5 4 4-7 4 7 5-4-1 10Z" fill="#D4AF37"/><path d="M4 18 3 8l2 1M20 18l1-10-2 1" stroke="#C0392B" stroke-width="1.4"/><circle cx="8" cy="14.5" r="1" fill="#C0392B"/><circle cx="12" cy="14.5" r="1" fill="#16233F"/><circle cx="16" cy="14.5" r="1" fill="#C0392B"/></svg>',
  crystalball: '<svg class="ic ic-crystalball" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="6.5" fill="#7C6FF0"/><path d="M12 3.5a6.5 6.5 0 0 1 0 13 5 5 0 0 0 0-13Z" fill="#16233F" opacity=".45"/><circle cx="9.5" cy="7.5" r="1.5" fill="#F5EDD8"/><path d="M7 17h10l-1.5 3.5h-7L7 17z" fill="#D4AF37"/><path d="M12 8.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="#F5D76E"/></svg>',
  dagger: '<svg class="ic ic-dagger" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 3.5l2 2L9 17l-2-2 11.5-11.5z" fill="#16233F"/><path d="M18.5 3.5l2 2L9 17" stroke="#C0392B" stroke-width="1"/><path d="M6.5 13.5l3 3" stroke="#D4AF37" stroke-width="2.5"/><path d="M5 16.5l2.5 2.5" stroke="#B0793B" stroke-width="2.5"/><circle cx="4.5" cy="19.5" r="1.4" fill="#C0392B"/></svg>',
  demon: '<svg class="ic ic-demon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l3-3.5L12 6.5l4-2 3 3.5-1 5.5c0 3.8-3 6-6 6s-6-2.2-6-6L5 8z" fill="#16233F"/><path d="M6.5 5.5L4.5 3l3 1M17.5 5.5l2-2.5-3 1" stroke="#D4AF37" stroke-width="2"/><circle cx="9.5" cy="11" r="1" fill="#8B5CF6"/><circle cx="14.5" cy="11" r="1" fill="#8B5CF6"/><path d="M8.5 11.5l2 1M15.5 11.5l-2 1" stroke="#8B5CF6" stroke-width="1.8"/><path d="M10 16.5h4" stroke="#F5EDD8" stroke-width="1.8"/></svg>',
  dice: '<svg class="ic ic-dice" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3" fill="#16233F"/><path d="M17 4h1a2 2 0 0 1 2 2v1l-3-3z" fill="#C0392B"/><circle cx="9" cy="9" r="1.4" fill="#F5D76E"/><circle cx="15" cy="9" r="1.4" fill="#F5D76E"/><circle cx="12" cy="12" r="1.4" fill="#C0392B"/><circle cx="9" cy="15" r="1.4" fill="#F5D76E"/><circle cx="15" cy="15" r="1.4" fill="#F5D76E"/></svg>',
  door: '<svg class="ic ic-door" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="1" fill="#16233F"/><path d="M10 6h4v5h-4zM10 13h4v5h-4z" stroke="#D4AF37"/><circle cx="14.5" cy="12" r="1.2" fill="#C0392B" stroke="none"/><path d="M7 3h10" stroke="#D4AF37" stroke-width="2"/></svg>',
  dragon: '<svg class="ic ic-dragon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l4 1.5L12 5.5l3 2 4-1.5-1 5-2 2v3.5l-2 3-2-2-2 2-2-3V13l-2-2-1-5z" fill="#16233F"/><path d="M7 6.5L5 3.5l3 1M17 6.5l2-3-3 1" stroke="#D4AF37" stroke-width="2"/><path d="M9 11.5h2M13 11.5h2" stroke="#8B5CF6" stroke-width="1.8"/><path d="M10 16.5h4" stroke="#F5D76E" stroke-width="1.4"/></svg>',
  edit: '<svg class="ic ic-edit" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19l1-4L16 5l3 3L9 18z" fill="#D4AF37"/><path d="M5 19l1-4 2 2z" fill="#C0392B" stroke="none"/><path d="M14 7l3 3" stroke="#16233F"/><path d="M18 4l1.5 1.5L18 7l-1.5-1.5z" fill="#8B5CF6"/></svg>',
  ff: '<svg class="ic ic-ff" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5l7 7-7 7V5z" fill="#16233F"/><path d="M13 5l7 7-7 7V5z" fill="#C0392B"/><path d="M5 5l7 7-7 7" stroke="#D4AF37" stroke-width="1"/></svg>',
  fire: '<svg class="ic ic-fire" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 3 6 4.5 6 9a6 6 0 0 1-12 0c0-2 1-3.5 2-5 .5 1.5 1.5 2 2.5 2C11 7 11 5 12 3z" fill="#C0392B"/><path d="M12 12c1.5 1.5 3 2.5 3 4.5a3 3 0 0 1-6 0c0-2 1.5-3 3-4.5z" fill="#8B5CF6"/><path d="M12 15.5c.8.8 1.5 1.4 1.5 2.5a1.5 1.5 0 0 1-3 0c0-1.1.7-1.7 1.5-2.5z" fill="#F5D76E"/></svg>',
  frame: '<svg class="ic ic-frame" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="1" fill="#16233F"/><rect x="7" y="8" width="10" height="8" fill="#F5EDD8" stroke="none"/><path d="M7 16l3-3 2 2 2-3 3 4z" fill="#16233F" stroke="none"/><path d="M4 5l2-2M20 5l-2-2M4 19l2 2M20 19l-2 2" stroke="#C0392B" stroke-width="1.6"/></svg>',
  gear: '<svg class="ic ic-gear" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7" fill="#16233F"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#8B5CF6" stroke-width="3"/><circle cx="12" cy="12" r="3" fill="#D4AF37"/><circle cx="12" cy="12" r="1.2" fill="#C0392B"/></svg>',
  gift: '<svg class="ic ic-gift" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v10H4z" fill="#16233F"/><path d="M3 7h18v4H3z" fill="#C0392B"/><path d="M12 7v14M4 13h16" stroke="#D4AF37" stroke-width="2"/><circle cx="12" cy="13" r="2.2" fill="#C0392B"/><path d="M12 11.5a2.2 2.2 0 1 0 0 3 1.7 1.7 0 0 1 0-3Z" fill="#F5D76E"/></svg>',
  globe: '<svg class="ic ic-globe" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8" fill="#16233F"/><path d="M8 10c2-1 3 1 5 0s3 2 1 3-2 3-4 2-3-3-2-5z" fill="#D4AF37" stroke="none"/><path d="M12 4v16M4 12h16" stroke="#C0392B" stroke-width="1.2"/><circle cx="16.5" cy="6.5" r="1.2" fill="#F5D76E"/></svg>',
  gloves: '<svg class="ic ic-gloves" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21v-9a3 3 0 0 1 6 0v3l3-1v4l-3 1v2Z" fill="#16233F"/><rect x="8" y="18" width="11" height="3" fill="#D4AF37"/><path d="M12 9v4M10 12h4" stroke="#C0392B" stroke-width="1.4"/></svg>',
  hall: '<svg class="ic ic-hall" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-6 9 6Z" fill="#D4AF37"/><rect x="5" y="11" width="14" height="8" fill="#16233F"/><path d="M8 11v6M12 11v6M16 11v6" stroke="#F5EDD8"/><path d="M12 3.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="#C0392B"/></svg>',
  hammer: '<svg class="ic ic-hammer" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4l9 3-1.5 4-9-3z" fill="#16233F"/><path d="M6 4l9 3-1.5 4-9-3z" stroke="#D4AF37"/><path d="M13 9l5 11" stroke="#D4AF37" stroke-width="2.5"/><circle cx="10.5" cy="6.5" r="1" fill="#C0392B"/></svg>',
  handshake: '<svg class="ic ic-handshake" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9.5 9 11.5 8 16.5 2 14.5Z" fill="#16233F"/><path d="M22 9.5 15 11.5 16 16.5 22 14.5Z" fill="#16233F"/><path d="M9 11.5 12 9.5 15 11.5 14 16.5 12 17.5 10 16.5Z" fill="#C0392B"/><path d="M12 9.5v8" stroke="#D4AF37" stroke-width="1.2"/></svg>',
  helmet: '<svg class="ic ic-helmet" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6a3 3 0 0 1 6 0Z" fill="#D4AF37"/><path d="M5 13a7 7 0 0 1 14 0v3H5Z" fill="#16233F"/><rect x="4" y="16" width="16" height="2" fill="#C0392B"/><path d="M7 6L5 3l3 1M17 6l2-3-3 1" stroke="#D4AF37" stroke-width="1.8"/><circle cx="12" cy="11" r="1" fill="#8B5CF6"/></svg>',
  hero: '<svg class="ic ic-hero" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13L4 20l3-1M18 13l2 7-3-1" fill="#C0392B"/><circle cx="12" cy="7" r="3.5" fill="#16233F"/><path d="M5 21c0-4 3-6.5 7-6.5S19 17 19 21v.5H5V21z" fill="#16233F"/><path d="M7.5 18h9" stroke="#D4AF37" stroke-width="2"/><path d="M12 3.5a3.5 3.5 0 0 1 2.5 6" stroke="#D4AF37" stroke-width="1.4"/></svg>',
  hole: '<svg class="ic ic-hole" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="14" rx="9" ry="5.5" fill="#7C6FF0"/><ellipse cx="12" cy="14" rx="7" ry="4" fill="#16233F"/><ellipse cx="12" cy="14" rx="3.5" ry="1.8" fill="#C0392B"/><circle cx="12" cy="14" r="1" fill="#F5D76E"/></svg>',
  home: '<svg class="ic ic-home" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6 8 6z" fill="#16233F"/><path d="M6 11h12v9H6z" fill="#8B5CF6"/><path d="M10.5 20v-4a1.5 1.5 0 0 1 3 0v4z" fill="#D4AF37"/><path d="M17.5 3.5a3 3 0 1 0 2.5 4 2.3 2.3 0 0 1-2.5-4Z" fill="#C0392B"/></svg>',
  hourglass: '<svg class="ic ic-hourglass" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l-6 8.5Z" fill="#16233F"/><path d="M6 21h12l-6-8.5Z" fill="#16233F"/><path d="M10 13.5h4l-2 4Z" fill="#C0392B"/><path d="M6 3h12M6 21h12" stroke="#D4AF37" stroke-width="2"/></svg>',
  idcard: '<svg class="ic ic-idcard" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" fill="#16233F"/><rect x="5" y="8" width="5" height="6" fill="#F5EDD8"/><path d="M6.5 14v-2a1.5 1.5 0 0 1 3 0v2z" fill="#16233F"/><circle cx="8" cy="10.5" r="1.2" fill="#C0392B"/><path d="M13 9h5M13 12h5M13 15h5" stroke="#D4AF37"/></svg>',
  lock: '<svg class="ic ic-lock" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#D4AF37" stroke-width="2"/><rect x="6" y="11" width="12" height="9" rx="2" fill="#16233F"/><circle cx="12" cy="15.5" r="1.5" fill="#C0392B"/><path d="M12 15.5v2" stroke="#F5D76E" stroke-width="1.6"/></svg>',
  mage: '<svg class="ic ic-mage" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.5 7h-5L12 3z" fill="#16233F"/><path d="M4 12.5c2.5-1.5 13.5-1.5 16 0l-1.5 2.5h-13L4 12.5z" fill="#16233F"/><path d="M11 7.5l.6 1.2 1.3.2-1 1 .3 1.3-1.2-.6-1.2.6.3-1.3-1-1 1.3-.2.6-1.2z" fill="#F5D76E"/><path d="M6 12.5h12" stroke="#C0392B" stroke-width="1.4"/></svg>',
  map: '<svg class="ic ic-map" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6 9 4l6 2 6-2v14l-6 2-6-2-6 2V6Z" fill="#16233F"/><path d="M9 4v18M15 6v14" stroke="#D4AF37"/><circle cx="12" cy="11" r="2.2" fill="#C0392B"/><path d="M12 9.5l.5 1 1 .1-.7.8.2 1-.9-.5-.9.5.2-1-.7-.8 1-.1z" fill="#F5D76E"/></svg>',
  medal: '<svg class="ic ic-medal" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h4l1 6-3-1.5L7 3z" fill="#C0392B"/><path d="M13 3h4l-1 6-3-1.5L13 3z" fill="#8B5CF6"/><circle cx="12" cy="15" r="5.5" fill="#16233F"/><circle cx="12" cy="15" r="5.5" fill="none" stroke="#D4AF37"/><path d="M12 12.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8z" fill="#D4AF37"/></svg>',
  medal1: '<svg class="ic ic-medal1" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h4l1 6-3-1.5L7 3z" fill="#C0392B"/><path d="M13 3h4l-1 6-3-1.5L13 3z" fill="#8B5CF6"/><circle cx="12" cy="15" r="5.5" fill="#16233F"/><circle cx="12" cy="15" r="5.5" fill="none" stroke="#D4AF37"/><path d="M8.5 13c-.8 2 .5 4 2.5 4.5M15.5 13c.8 2-.5 4-2.5 4.5" stroke="#D4AF37" stroke-width="1.6"/><circle cx="12" cy="15" r="1.4" fill="#F5D76E"/></svg>',
  medal2: '<svg class="ic ic-medal2" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h4l1 6-3-1.5L7 3z" fill="#C0392B"/><path d="M13 3h4l-1 6-3-1.5L13 3z" fill="#8B5CF6"/><circle cx="12" cy="15" r="5.5" fill="#5B6478"/><path d="M8.5 13c-.8 2 .5 4 2.5 4.5M15.5 13c.8 2-.5 4-2.5 4.5" stroke="#8B5CF6" stroke-width="1.6"/><circle cx="12" cy="15" r="1.4" fill="#F5EDD8"/></svg>',
  medal3: '<svg class="ic ic-medal3" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h4l1 6-3-1.5L7 3z" fill="#C0392B"/><path d="M13 3h4l-1 6-3-1.5L13 3z" fill="#8B5CF6"/><circle cx="12" cy="15" r="5.5" fill="#B0793B"/><path d="M8.5 13c-.8 2 .5 4 2.5 4.5M15.5 13c.8 2-.5 4-2.5 4.5" stroke="#8B5CF6" stroke-width="1.6"/><circle cx="12" cy="15" r="1.4" fill="#F5EDD8"/></svg>',
  milmedal: '<svg class="ic ic-milmedal" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h4l1 6-3-1.5L7 3z" fill="#16233F"/><path d="M13 3h4l-1 6-3-1.5L13 3z" fill="#16233F"/><path d="M9 3.5l.8 4M15 3.5l-.8 4" stroke="#F5EDD8" stroke-width="1.2"/><circle cx="12" cy="15" r="5.5" fill="#D4AF37"/><path d="M12 12.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8z" fill="#C0392B"/></svg>',
  moneybag: '<svg class="ic ic-moneybag" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10c0-2 2-3 5-3s5 1 5 3c0 2-1 3-1 5 1 3 0 6-4 6s-5-3-4-6c0-2-1-3-1-5z" fill="#D4AF37"/><path d="M10 7h4" stroke="#16233F" stroke-width="2"/><path d="M13.5 11.5a3 3 0 1 0 1.5 4 2.3 2.3 0 0 1-1.5-4Z" fill="#C0392B"/><circle cx="18" cy="6" r="2" fill="#F5D76E"/></svg>',
  moonfull: '<svg class="ic ic-moonfull" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8" fill="#C0392B"/><circle cx="12" cy="12" r="8" fill="none" stroke="#D4AF37"/><path d="M9 9h1M14 8h1M10 14h1M15 14h1" stroke="#F5D76E" stroke-width="2"/><circle cx="10" cy="10" r="1.6" fill="#8B5CF6"/><circle cx="14.5" cy="14.5" r="1.2" fill="#8B5CF6"/></svg>',
  /* v129.10 — snowflake for the Frost King image fallback (ice-blue on navy). */
  snowflake: '<svg class="ic ic-snowflake" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#8B5CF6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.8" fill="#8B5CF6"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/></svg>',
  moonnew: '<svg class="ic ic-moonnew" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><path d="M16 4a9 9 0 1 0 0 16 7 7 0 0 1 0-16Z" fill="#D4AF37"/><path d="M16 4a9 9 0 1 0 0 16" stroke="#C0392B" stroke-width="1"/></svg>',
  muscle: '<svg class="ic ic-muscle" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c0-5 3-9 7-9 2 0 3 1 3 3v1h5a2 2 0 0 1 0 4h-6v1H4z" fill="#16233F"/><path d="M4 16h4v4H4v-4z" fill="#C0392B"/><circle cx="17" cy="12" r="2.5" fill="#D4AF37"/><path d="M17 10.5v3" stroke="#C0392B" stroke-width="1.4"/></svg>',
  next: '<svg class="ic ic-next" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5l6 7-6 7M12 5l6 7-6 7" stroke="#D4AF37" stroke-width="2.2"/></svg>',
  nightcity: '<svg class="ic ic-nightcity" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21v-8h4v8zM8 21V9h5v12zM14 21v-6h4v6z" fill="#16233F"/><circle cx="18" cy="6" r="2.5" fill="#C0392B"/><path d="M18 3.5a2.5 2.5 0 1 0 0 5 1.9 1.9 0 0 1 0-5Z" fill="#F5D76E"/><path d="M5 15h1M10 12h1M10 16h1M16 17h1" stroke="#F5D76E"/></svg>',
  note: '<svg class="ic ic-note" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h13v16H4z" fill="#16233F"/><path d="M7 8h7M7 11h7M7 14h4" stroke="#F5EDD8"/><path d="M14 16l4-4 2 2-4 4z" fill="#D4AF37"/><path d="M14 16l1-3 2 2z" fill="#C0392B" stroke="none"/></svg>',
  online: '<svg class="ic ic-online" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7" fill="#D4AF37"/><circle cx="12" cy="12" r="7" fill="none" stroke="#D4AF37"/><circle cx="12" cy="12" r="2.5" fill="#F5EDD8"/><path d="M18.5 5.5l1 2-1 2-1-2z" fill="#C0392B"/></svg>',
  pack: '<svg class="ic ic-pack" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 8a2 2 0 0 1 4 0"/><path d="M7 8a5 5 0 0 1 10 0v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z" fill="#16233F"/><rect x="9" y="13" width="6" height="4" rx="1" fill="#D4AF37"/><path d="M12 13v4" stroke="#C0392B" stroke-width="1.4"/></svg>',
  page: '<svg class="ic ic-page" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z" fill="#16233F"/><path d="M10 11h5M10 14h5M10 17h3" stroke="#F5EDD8"/><path d="M14 3v4h4z" fill="#C0392B"/><circle cx="15.5" cy="17.5" r="1.4" fill="#D4AF37"/></svg>',
  palette: '<svg class="ic ic-palette" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a8 8 0 1 0 0 16c1.5 0 2-1 1.5-2-.5-1 .5-2 2-2h2a3 3 0 0 0 3-3c0-5-4-9-8.5-9z" fill="#16233F"/><circle cx="8.5" cy="10" r="1.3" fill="#C0392B" stroke="none"/><circle cx="12.5" cy="8" r="1.3" fill="#8B5CF6" stroke="none"/><circle cx="16" cy="10.5" r="1.3" fill="#D4AF37" stroke="none"/><circle cx="12" cy="14" r="1.3" fill="#7C6FF0" stroke="none"/></svg>',
  pause: '<svg class="ic ic-pause" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5v14M15 5v14" stroke="#C0392B" stroke-width="3.5"/><path d="M9 5v3M15 5v3" stroke="#D4AF37" stroke-width="3.5"/></svg>',
  paw: '<svg class="ic ic-paw" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15.5" rx="4.5" ry="3.8" fill="#16233F"/><circle cx="6.5" cy="10.5" r="1.8" fill="#C0392B"/><circle cx="10" cy="7.8" r="1.8" fill="#C0392B"/><circle cx="14" cy="7.8" r="1.8" fill="#C0392B"/><circle cx="17.5" cy="10.5" r="1.8" fill="#C0392B"/><path d="M12 13.5l1 1.6-1 1.4-1-1.4z" fill="#D4AF37"/></svg>',
  people: '<svg class="ic ic-people" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="16.5" cy="8" r="3" fill="#8B5CF6"/><path d="M13 20c0-3.5 2.5-5 5-5 1.5 0 3 .5 4 1.5" fill="#8B5CF6"/><circle cx="8.5" cy="9" r="3.5" fill="#16233F"/><path d="M2.5 20c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5" fill="#16233F"/><path d="M8.5 5.5a3.5 3.5 0 0 1 2.5 6" stroke="#D4AF37" stroke-width="1.4"/></svg>',
  person: '<svg class="ic ic-person" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4" fill="#16233F"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6" fill="#16233F"/><path d="M12 4a4 4 0 0 1 2.8 6.8" stroke="#D4AF37" stroke-width="1.4"/><path d="M12 12.5l1 1.8-1 1.2-1-1.2z" fill="#C0392B"/></svg>',
  phoneoff: '<svg class="ic ic-phoneoff" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="3" width="8" height="18" rx="2" fill="#16233F"/><rect x="10" y="6" width="4" height="9" fill="#F5EDD8" stroke="none"/><path d="M5 5l14 14" stroke="#8B5CF6" stroke-width="2.5"/><circle cx="12" cy="18" r="1" fill="#D4AF37"/></svg>',
  pick: '<svg class="ic ic-pick" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8c4-4 12-4 16 0l-2 2C14 7 10 7 6 10z" fill="#16233F"/><path d="M4 8c4-4 12-4 16 0" stroke="#D4AF37"/><path d="M12 9l3 11" stroke="#C0392B" stroke-width="2.5"/><circle cx="15" cy="20" r="1.2" fill="#D4AF37"/></svg>',
  plus: '<svg class="ic ic-plus" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14" stroke="#D4AF37" stroke-width="3"/><circle cx="12" cy="12" r="2.2" fill="#C0392B"/></svg>',
  point: '<svg class="ic ic-point" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9h6v6H2Z" fill="#16233F"/><rect x="7" y="9" width="2" height="6" fill="#D4AF37"/><path d="M9 9h5l4-2v3l-2 1 3 1v3l-4 1H9Z" fill="#F5EDD8"/><path d="M18 7l1 2-1 2" stroke="#C0392B" stroke-width="1.6"/></svg>',
  reddot: '<svg class="ic ic-reddot" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7" fill="#C0392B"/><circle cx="12" cy="12" r="7" fill="none" stroke="#D4AF37"/><circle cx="9.5" cy="9.5" r="1.8" fill="#8B5CF6"/><path d="M12 5.5l1 2-1 1.5-1-1.5z" fill="#F5EDD8"/></svg>',
  refresh: '<svg class="ic ic-refresh" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12a7 7 0 1 1-2-4.8" stroke="#D4AF37" stroke-width="2"/><path d="M17 3v4h-4" stroke="#D4AF37" stroke-width="2"/><path d="M5 12a7 7 0 0 0 2 4.8" stroke="#C0392B" stroke-width="2"/><path d="M7 21v-4h4" stroke="#C0392B" stroke-width="2"/></svg>',
  repeat: '<svg class="ic ic-repeat" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12l-3-3" stroke="#D4AF37" stroke-width="2"/><path d="M20 15H8l3 3" stroke="#C0392B" stroke-width="2"/><circle cx="4" cy="9" r="1.2" fill="#D4AF37"/><circle cx="20" cy="15" r="1.2" fill="#C0392B"/></svg>',
  robot: '<svg class="ic ic-robot" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V5" stroke="#D4AF37" stroke-width="2"/><rect x="5" y="8" width="14" height="10" rx="2" fill="#16233F"/><circle cx="9" cy="13" r="1.5" fill="#7C6FF0"/><circle cx="15" cy="13" r="1.5" fill="#7C6FF0"/><path d="M9 16.5h6" stroke="#C0392B" stroke-width="1.6"/><circle cx="12" cy="5" r="1.2" fill="#D4AF37"/></svg>',
  scroll: '<svg class="ic ic-scroll" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5h12v14H6z" fill="#16233F"/><rect x="5" y="4" width="14" height="3" rx="1.5" fill="#D4AF37"/><rect x="5" y="17" width="14" height="3" rx="1.5" fill="#D4AF37"/><circle cx="12" cy="12" r="2" fill="#C0392B"/><path d="M12 10.8l.5 1 1 .1-.7.8.2 1-.9-.5-.9.5.2-1-.7-.8 1-.1z" fill="#F5D76E"/></svg>',
  search: '<svg class="ic ic-search" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5" fill="#16233F"/><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#D4AF37"/><path d="M15.5 15.5L20.5 20.5" stroke="#D4AF37" stroke-width="3"/><path d="M13.5 6.5a6.5 6.5 0 1 0 0 8 5 5 0 0 1 0-8Z" fill="#C0392B" opacity=".5"/><circle cx="8.5" cy="8.5" r="1.4" fill="#F5EDD8"/></svg>',
  shield: '<svg class="ic ic-shield" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 2.5v6c0 4.5-3 7.5-7 9.5-4-2-7-5-7-9.5v-6L12 3z" fill="#16233F"/><path d="M12 5.5l5 1.8v4.2c0 3.2-2.1 5.4-5 6.8-2.9-1.4-5-3.6-5-6.8V7.3l5-1.8z" fill="#C0392B"/><circle cx="12" cy="11.5" r="2.6" fill="#16233F"/><path d="M12 9.8l.6 1.2 1.3.2-1 .9.3 1.3-.9-.5-.9.5.3-1.3-1-.9 1.3-.2z" fill="#D4AF37"/></svg>',
  shop: '<svg class="ic ic-shop" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14v10H5z" fill="#16233F"/><path d="M4 11l1-4h14l1 4z" fill="#C0392B"/><path d="M8 7v4M12 7v4M16 7v4" stroke="#F5EDD8"/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4z" fill="#D4AF37"/><circle cx="12" cy="14.5" r="1.4" fill="#D4AF37"/></svg>',
  slots: '<svg class="ic ic-slots" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="15" rx="2.5" fill="#16233F"/><rect x="5.2" y="8" width="4.3" height="5" rx="1" fill="#F5EDD8"/><rect x="10" y="8" width="4.3" height="5" rx="1" fill="#F5EDD8"/><rect x="14.8" y="8" width="4.3" height="5" rx="1" fill="#F5EDD8"/><path d="M7.3 9.5l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z" fill="#C0392B"/><circle cx="12.1" cy="10.5" r="1" fill="#D4AF37"/><circle cx="16.9" cy="10.5" r="1" fill="#D4AF37"/><rect x="3" y="17" width="18" height="3" fill="#D4AF37"/><path d="M21 7V4" stroke="#C0392B" stroke-width="2"/></svg>',
  soon: '<svg class="ic ic-soon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="13" r="7" fill="#16233F"/><circle cx="11" cy="13" r="7" fill="none" stroke="#D4AF37"/><path d="M11 13V8M11 13l3 2" stroke="#F5D76E" stroke-width="1.8"/><path d="M17 5l4-2-1 4Z" fill="#C0392B"/><circle cx="11" cy="13" r="1.2" fill="#C0392B"/></svg>',
  sparkle: '<svg class="ic ic-sparkle" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill="#D4AF37"/><path d="M18.5 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6z" fill="#C0392B"/><path d="M12 7.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" fill="#F5EDD8"/></svg>',
  star: '<svg class="ic ic-star" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 8.7l5.9-.9L12 2.5z" fill="#C0392B"/><path d="M12 2.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 8.7l5.9-.9L12 2.5z" fill="none" stroke="#D4AF37"/><path d="M12 8.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#D4AF37"/></svg>',
  stone: '<svg class=\"ic ic-stone\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"#16233F\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 4 17 4 12 12Z\" fill=\"#C4B5FD\" stroke=\"none\"/><path d=\"M7 4 4 9 12 12Z\" fill=\"#A78BFA\" stroke=\"none\"/><path d=\"M17 4 20 9 12 12Z\" fill=\"#C0392B\" stroke=\"none\"/><path d=\"M4 9 6 16 12 21 12 12Z\" fill=\"#922B21\" stroke=\"none\"/><path d=\"M20 9 18 16 12 21 12 12Z\" fill=\"#922B21\" stroke=\"none\"/><path d=\"M7 4H17L20 9 18 16 12 21 6 16 4 9Z\" fill=\"none\" stroke=\"#D4AF37\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M12 12 7 4M12 12 17 4M12 12 4 9M12 12 20 9M12 12 6 16M12 12 18 16\" stroke=\"#EDE9FE\" stroke-width=\".5\" fill=\"none\" opacity=\".55\"/><path d=\"M12 5.6 12.3 6.6 13.3 6.9 12.3 7.2 12 8.2 11.7 7.2 10.7 6.9 11.7 6.6Z\" fill=\"#FFFFFF\" stroke=\"none\"/></svg>',
  stopwatch: '<svg class="ic ic-stopwatch" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="3" width="2" height="3" fill="#D4AF37"/><circle cx="12" cy="14" r="7" fill="#16233F"/><circle cx="12" cy="14" r="7" fill="none" stroke="#D4AF37"/><path d="M12 14V9M12 14l3 2" stroke="#F5D76E" stroke-width="1.8"/><circle cx="12" cy="14" r="1.2" fill="#C0392B"/></svg>',
  subway: '<svg class="ic ic-subway" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="16" rx="3" fill="#16233F"/><path d="M8 8h3v3H8zM13 8h3v3h-3z" fill="#F5D76E" stroke="none"/><path d="M8 16h1.5M14.5 16H16" stroke="#C0392B" stroke-width="1.8"/><circle cx="12" cy="13" r="1.2" fill="#7C6FF0"/></svg>',
  swords: '<svg class="ic ic-swords" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3l9.5 9.5-1.8 1.8L3.2 4.8 5 3z" fill="#16233F"/><path d="M19 3l-9.5 9.5 1.8 1.8 9.5-9.5L19 3z" fill="#16233F"/><path d="M10.5 14.5l4 1.5M13.5 14.5l-4 1.5" stroke="#D4AF37" stroke-width="2"/><circle cx="12" cy="19" r="1.6" fill="#C0392B"/><path d="M5 3l2 2M19 3l-2 2" stroke="#C0392B" stroke-width="1.4"/></svg>',
  target: '<svg class="ic ic-target" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#16233F"/><circle cx="12" cy="12" r="6.5" fill="#F5EDD8"/><path d="M15.5 5.5a6.5 6.5 0 1 0 0 13 5.2 5.2 0 0 1 0-13Z" fill="#D4AF37"/><circle cx="12" cy="12" r="3.2" fill="#C0392B"/><circle cx="12" cy="12" r="1.2" fill="#F5D76E"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke="#D4AF37" stroke-width="2"/></svg>',
  ticket: '<svg class="ic ic-ticket" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" fill="#16233F"/><path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" fill="none" stroke="#D4AF37"/><path d="M9 7v10" stroke="#C0392B" stroke-dasharray="2 2"/><path d="M15 10l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z" fill="#D4AF37" stroke="none"/></svg>',
  tools: '<svg class="ic ic-tools" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4a3.5 3.5 0 0 0-4.5 4.5L5 13l2 2 4.5-4.5A3.5 3.5 0 0 0 16 6l-2 2-1.5-.5L12 6z" fill="#D4AF37"/><path d="M6 5l5 2-1 3-5-2z" fill="#16233F"/><path d="M9 8l5 11" stroke="#C0392B" stroke-width="2"/><circle cx="15" cy="5" r="1" fill="#C0392B"/></svg>',
  tower: '<svg class="ic ic-tower" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21V7l1-2V3h2v2h2V3h2v2l1 2v14z" fill="#16233F"/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4z" fill="#D4AF37"/><path d="M12 7v4M10 10h4" stroke="#F5D76E" stroke-width="1.4"/><path d="M16 5l3-1.5-1 2.5z" fill="#C0392B"/></svg>',
  trophy: '<svg class="ic ic-trophy" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v6a5 5 0 0 1-10 0V3z" fill="#D4AF37"/><path d="M7 5H4.8a2.4 2.4 0 0 0 2.4 3.5M17 5h2.2a2.4 2.4 0 0 1-2.4 3.5" stroke="#C0392B" stroke-width="1.6"/><path d="M12 14v3M8 20h8l-1-3h-6l-1 3z" fill="#F5D76E"/><circle cx="12" cy="8" r="1.8" fill="#C0392B"/><path d="M12 6.8l.5 1 1 .1-.7.8.2 1-.9-.5-.9.5.2-1-.7-.8 1-.1z" fill="#F5EDD8"/></svg>',
  voidorb: '<svg class="ic ic-voidorb" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" stroke="#7C6FF0" stroke-width="1.5"/><circle cx="12" cy="12" r="8" fill="#16233F"/><path d="M12 4a8 8 0 0 1 0 16 6 6 0 0 0 0-16Z" fill="#7C6FF0" opacity=".6"/><circle cx="12" cy="12" r="2.5" fill="#C0392B"/><circle cx="12" cy="12" r="1" fill="#F5D76E"/></svg>',
  vortex: '<svg class="ic ic-vortex" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12a2 2 0 0 1 2 2 4 4 0 0 1-4 4 6 6 0 0 1-6-6 8 8 0 0 1 8-8" stroke="#7C6FF0" stroke-width="2.5"/><circle cx="12" cy="12" r="1.5" fill="#C0392B" stroke="none"/><path d="M12 12a2 2 0 0 1 2 2" stroke="#D4AF37" stroke-width="2.5"/></svg>',
  vote: '<svg class="ic ic-vote" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="4" width="4" height="7" fill="#D4AF37"/><rect x="4" y="11" width="16" height="8" rx="1" fill="#16233F"/><path d="M8 11h8" stroke="#F5EDD8"/><path d="M12 4v3" stroke="#C0392B" stroke-width="2"/><circle cx="12" cy="15" r="1.4" fill="#C0392B"/></svg>',
  warn: '<svg class="ic ic-warn" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L21 20H3L12 3.5z" fill="#16233F"/><path d="M12 3.5L21 20H3L12 3.5z" fill="none" stroke="#D4AF37"/><path d="M12 9.5v5" stroke="#C0392B" stroke-width="2.2"/><circle cx="12" cy="17.2" r="1.3" fill="#C0392B"/><path d="M12 3.5l1.5 2.5-1.5 1-1.5-1z" fill="#D4AF37"/></svg>',
  wheel: '<svg class="ic ic-wheel" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12.5" r="8.5" fill="#16233F"/><path d="M12 12.5V4a8.5 8.5 0 0 1 7 3.5l-7 5z" fill="#C0392B"/><path d="M12 12.5l7 5a8.5 8.5 0 0 1-7 3.5v-8.5z" fill="#D4AF37"/><circle cx="12" cy="12.5" r="2" fill="#F5EDD8"/><path d="M12 1l2 3h-4l2-3z" fill="#C0392B"/><circle cx="12" cy="12.5" r="8.5" fill="none" stroke="#D4AF37"/></svg>',
  whitedot: '<svg class="ic ic-whitedot" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7" fill="#F5EDD8"/><circle cx="12" cy="12" r="7" fill="none" stroke="#D4AF37"/><circle cx="12" cy="12" r="2.5" fill="#16233F"/><path d="M12 9.5l.8 1.6 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="#C0392B"/></svg>',
  wind: '<svg class="ic ic-wind" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h9a3 3 0 1 0-3-3" stroke="#16233F" stroke-width="2"/><path d="M3 12h13a3 3 0 1 1-3 3" stroke="#8B5CF6" stroke-width="2"/><path d="M3 16h6a2.5 2.5 0 1 1-2.5 2.5" stroke="#D4AF37" stroke-width="2"/><path d="M18 6l1 2-1 2-1-2z" fill="#C0392B"/></svg>',
  wrench: '<svg class="ic ic-wrench" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#16233F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5a4 4 0 0 0-5.6 5L4 13.4V17h3.6l4.9-4.9a4 4 0 0 0 5-5.6l-2.8 2.8-2.1-.7-.7-2.1z" fill="#16233F"/><path d="M14.5 3.5a4 4 0 0 0-5.6 5L4 13.4" stroke="#D4AF37"/><circle cx="15.5" cy="5" r="1" fill="#C0392B"/></svg>',
};
function ic(n){ if(n==='swords') return SWORDS_IMG; return ICONS[n] || ''; } /* v126 — ic('swords') returns the 3D image everywhere (16 call sites: attack buttons, battle VS emblem, player power, shadow faction icon); ICONS.swords SVG stays as the __imgRetry fallback. */
function stoneIcon(){ return STONE_GEM; }
/* Perf: cache id lookups — renderTop() runs on every action and the old
   code re-queried the same 10 ids each time. byId() keeps the nodes. */
const domCache = {};
function byId(id){ return domCache[id] || (domCache[id] = document.getElementById(id)); }
/* Perf: coalesce cloud saves — bursts of actions (e.g. energy regen +
   a claim in the same second) write once instead of hammering Supabase. */
let saveTimer = null;
function saveSoon(){ if(saveTimer) return; saveTimer = setTimeout(()=>{ saveTimer=null; saveCloud(); }, 800); }
/* Activity feed: last 20 actions with timestamps, shown on Character. */
const DAY_MILESTONES=[{n:3,gold:100},{n:6,gold:200},{n:10,shards:2},{n:15,gold:400},{n:25,shards:3}]; /* v129.42 anti-boredom3 */
function dayMilestoneHtml(){ if(!state) return ''; const d=state.dayActions||{}; const c=(d.date===todayStr())?Math.max(0,Math.round(num(d.count,0))):0;
  const next=DAY_MILESTONES.find(m=>c<m.n);
  const pct=next?Math.min(100,Math.round(c/next.n*100)):100;
  return '<div class="day-strip"><small class="muted">نشاط اليوم — حتى 700 ذهب و5 شظايا</small><div class="bar-track"><i class="bar-fill" style="width:'+pct+'%"></i></div><small class="muted">'+(next?(c+'/'+next.n+' · التالية عند '+next.n+' إجراءات: +'+(next.shards?next.shards+' شظايا':next.gold+' ذهب')):'اكتملت مكافآت اليوم ✓')+'</small></div>'; /* v129.56.16 next milestone labelled as future, not already granted */ }
function bumpDayAction(){ if(!state) return; const t=todayStr(); if(!state.dayActions||state.dayActions.date!==t) state.dayActions={date:t,count:0,claimed:{}};
  state.dayActions.count=Math.max(0,Math.round(num(state.dayActions.count,0)))+1;
  DAY_MILESTONES.forEach(m=>{ if(state.dayActions.count>=m.n && !state.dayActions.claimed[m.n]){ state.dayActions.claimed[m.n]=true;
    if(m.shards) state.shards=Math.max(0,Math.round(num(state.shards,0)))+m.shards; else state.gold=Math.max(0,Math.round(num(state.gold,0)))+m.gold;
    if(typeof nfClaimRollback==='function') nfClaimRollback('milestone','mile:'+cairoDateStr()+':'+m.n, m.gold||0, m.shards||0, 0); /* v129.43 */
    state.activity = Array.isArray(state.activity) ? state.activity : []; state.activity.push({ t: Date.now(), text: 'مكافأة نشاط اليوم ('+m.n+' إجراءات) +'+(m.shards?m.shards+' شظايا':m.gold+' ذهب') }); if(state.activity.length>20) state.activity = state.activity.slice(-20); /* v129.56 playtest: +100 milestone gold now explained in the activity feed, not only a transient toast */
    if(typeof __mileGrant!=='undefined'){ __mileGrant=__mileGrant||{gold:0,shards:0}; __mileGrant.gold+=m.gold||0; __mileGrant.shards+=m.shards||0; } __mileNote=(__mileNote?__mileNote+' — ':'')+'مكافأة نشاط +'+(m.shards?m.shards+' شظايا':m.gold+' ذهب'); setTimeout(()=>{ if(__mileNote){ const t=__mileNote; __mileNote=''; toast(t); } },2500); /* v129.56.12 append, never overwrite; ride window covers slow saves */ /* v129.55 rides the action toast, never dropped */ } }); }
function logActivity(text){ if(!state) return; bumpDayAction(); state.activity = Array.isArray(state.activity) ? state.activity : []; state.activity.push({ t: Date.now(), text: cleanStr(text, '') }); if(state.activity.length>20) state.activity = state.activity.slice(-20); }
function activityTime(t){ try{ return new Date(t).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}); }catch(e){ return ''; } }
let serverTimeOffsetMs = 0; /* v129.41 H8 */
function nowMs(){ return Date.now() + serverTimeOffsetMs; }
function nowDate(){ return new Date(nowMs()); }
async function syncServerTime(){ if(!sb) return; try{ const t0=Date.now(); const { data, error } = await sb.rpc('server_now'); if(!error && data){ const srv=Date.parse(data); if(isFinite(srv)) serverTimeOffsetMs = srv + Math.round((Date.now()-t0)/2) - Date.now(); } }catch(e){} }
function todayStr(){ return cairoDateStr(); } /* v129.47: one Cairo day everywhere */
/* v69 — ONE season number for the whole game (Battle Pass said 742,
   Hall of Legends said 1, Petra was "king of season 741"). The live
   season is 742; the seeded legends' 739–741 are PAST seasons, which
   is consistent history, not a contradiction. */
function currentSeason(){ return 742; }
/* v71 — founder reward: the first 100 players (accounts created at/after
   FOUNDER_LAUNCH_AT) get the «مؤسس» title + 100 blood shards.
   Counting is done by the SECURITY DEFINER RPC claim_founder_slot() —
   client-side counting is impossible (the profiles table has no
   created_at column, and its RLS select policy only lets a player read
   their own row). The RPC increments an atomic counter and returns true
   while slots remain. */
/* v72 hotfix — LAUNCH_AT was '2026-12-04T00:00:00Z', but v71 went live
   2026-12-03 23:06 UTC, so accounts created in the first hour after
   launch (e.g. the verification account, 23:07 UTC) were wrongly
   ineligible. Moved to 23:00 UTC, just before v71 went live. Test
   accounts A (21:31 UTC) and B (22:24 UTC) and Mina's account are all
   still before it. */
const FOUNDER_LAUNCH_AT = '2026-12-03T23:00:00Z';
const FOUNDER_LIMIT = 100;
const FOUNDER_SHARDS = 100;
/* v71 — founder check (runs once per account, from showGame()).
   Eligibility = the account's createdAt (stamped ONLY at character
   creation) is at/after FOUNDER_LAUNCH_AT. Old accounts have no
   createdAt, so they are never eligible. If the RPC is not deployed
   yet, the flag stays unset and the check retries silently next boot. */
async function checkFounder(){
  if(!sb || !user || !state || state.founderChecked) return;
  if(Math.max(1,Math.round(num(state.level,1)))<2) return; /* v129.52 founder eligibility needs L2 server-side; claiming at creation L1 returned 'full' and latched forever (20-account find) */
  if((state.titles||[]).includes('مؤسس')){ state.founderChecked = true; await saveCloud(); return; } /* v129.41 C7 */
  try{
    const t = (typeof state.createdAt === 'number') ? state.createdAt : Date.parse(state.createdAt || '');
    if(!(t >= Date.parse(FOUNDER_LAUNCH_AT))){ state.founderChecked = true; await saveCloud(); return; }
    /* v129 (audit #14) — confirm the save path works BEFORE burning a
       founder slot: the RPC consumes a slot server-side, and if the
       post-grant save then fails the slot is gone and the reward is lost.
       A failed pre-save leaves the slot untouched; the check retries
       silently next boot. */
    const preOk = await saveCloud();
    if(!preOk) return;
    const { data, error } = await sb.rpc('claim_founder_slot');
    if(error) return; /* RPC not deployed yet — retry next boot. */
    if(data==='not_yet') return; /* v129.52 retry at L2, never latch */
    if(data==='already' || data==='full' || !data){ state.founderChecked = true; await saveCloud(); if(data==='full') toast('اكتملت مقاعد المؤسسين الـ100 — شكراً لانضمامك للعبة'); return; } /* v129.41 C7: grant only on 'new' (or legacy true) */
    if(!(await nfClaim('founder','founder:once', 0, FOUNDER_SHARDS, 0, ()=>{ state.founderChecked=true; }))){ if(state.founderChecked) await saveCloud(); return; } /* v129.49 B-M7: transient failure retries next boot, only already_claimed latches */
    grantTitle('مؤسس');
    state.shards = Math.max(0, Math.round(num(state.shards, 0))) + FOUNDER_SHARDS;
    if(!state.activeTitle) state.activeTitle = 'مؤسس';
    state.founderChecked = true;
    /* v129 (audit #14) — the flag and the grant save together in one
       upsert, so they can never diverge; if this save fails, the retry
       loop in saveCloud persists them, and a reload re-runs this check —
       the v129 RPC is per-player idempotent (founder_claims), so no
       second slot is spent. */
    const saved = await saveCloud(); renderTop();
    if(saved) toast('أنت من أول 100 مؤسس في اللعبة! +100 شظية ولقب «مؤسس»');
  }catch(e){ /* silent — retries next boot */ }
}
function grantTitle(name){ if(!name) return false; state.titles = Array.isArray(state.titles) ? state.titles : []; if(state.titles.includes(name)) return false; state.titles.push(name); return true; }
const hasSupabase = CFG.supabaseUrl && !CFG.supabaseUrl.startsWith('__') && CFG.supabasePublishableKey && !CFG.supabasePublishableKey.startsWith('__');
let sb = null;
if (hasSupabase && window.supabase) sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabasePublishableKey);
let user = null, profile = null, state = null, currentScreen = 'character';
/* v100 — Quests tabs (same model as the v98 Leaderboard tabs): 8 tabs,
   daily first. pendingQuestTab is a deep-link tab consumed by one
   navigation (set by __goQuestsTab from a notification). */
const QUEST_TABS = ['today','week','story','achievements']; /* v129.23 — Mina: 9 quest tabs merged to 4 (اليوم/الأسبوع/القصة/الإنجازات); event quests are a section inside «اليوم» while active */
const QUEST_TAB_OLD = { daily:'today', frost:'today', rewards:'today', moon:'today', personal:'week', weekly:'week', legend:'story', story:'story', achievements:'achievements' };
function questTabMigrate(t){ return QUEST_TABS.indexOf(t)>=0 ? t : (QUEST_TAB_OLD[t] || 'today'); }
let pendingQuestTab = null;
let pendingLbTab = null; /* v129.21 — arena-hub deep link (الترتيب / دوري النقاط) */
let pendingWarTab = null; /* v129.32 — city-hub deep link (المدينة / مجلس الفصيل) */
const WAR_TABS = ['city','council']; /* v129.32 — Mina: council gets its own tab beside city under the الحرب icon */
function warTabMigrate(t){ return t==='council' ? 'council' : 'city'; } /* legacy clans/districts/wars -> city */
/* v102 — Character tabs (same model as the v98 Leaderboard / v100 Quests
   tabs): 3 tabs, hero first. */
const CHAR_TABS = ['hero','card']; /* v129.21 — gear tab removed: the equipment panel (المجهّز/الحقيبة) is the one door */
let kingCache = null;

/* v97 — animated combat: while a battle scene is being prepared, toasts
   are buffered instead of shown, so the scene's result panel can show
   the exact same result lines the toast would have shown. The buffer
   only reroutes the message — never the rewards or any math. */
let battleToastBuffer = null;
let __saveFailedAt=0;
let __lvlNote=''; let __mileNote=''; let __lvlGrant=null; let __mileGrant=null; let __suppressLvlToast=false; /* v129.56.16 structured grant breakdown */ /* v129.55 level-up reward merged into the action toast so balances match the message */
function toast(msg,ms){ try{ if(typeof state!=='undefined' && state && typeof renderTop==='function') renderTop(); }catch(e){} /* v129.55 header never lags behind the toast numbers */ if(typeof __lvlNote!=='undefined' && __lvlNote && !/^مستوى جديد/.test(String(msg))){ msg=String(msg)+' — '+__lvlNote; __lvlNote=''; } if(typeof __mileNote!=='undefined' && __mileNote && !/^مكافأة نشاط/.test(String(msg))){ msg=String(msg)+' — '+__mileNote; __mileNote=''; } if(typeof __saveFailedAt!=='undefined' && __saveFailedAt && !/تعذّر|لم يُحفظ|غير كاف|بالفعل|لم ت|لا |وصلت|تحتاج/.test(String(msg))){ msg='لم يُحفظ بعد — ابقَ في اللعبة وسيُحاول تلقائياً'; __saveFailedAt=0; } if(battleToastBuffer){ battleToastBuffer.push(String(msg)); return; } /* v129.47 no false success after failed save */ const t=byId('toast'); if(!t) return; toast._q = toast._q || []; /* v129.17 (playtest 2026-12-10 #3) — a toast queue: the old single-slot toast was overwritten by the next toast, so gainXp's level-up toast («مستوى جديد! +200 ذهب، +2 شظايا») vanished the instant __claimContract toasted the contract completion — the reward landed but the player only ever saw the contract toast. A toast that arrives while one is showing now queues (max 3, oldest dropped) and plays after the current one hides, in call order — every grant toast is actually seen. */ if(!t.classList.contains('hidden')){ if(toast._q.length>=5) toast._q.shift(); toast._q.push({msg:String(msg),ms:ms}); return; } t.textContent=msg; t.classList.remove('hidden'); clearTimeout(toast._t); toast._t=setTimeout(()=>{ t.classList.add('hidden'); const nx=(toast._q||[]).shift(); if(nx) toast(nx.msg||nx,nx.ms); },Math.max(2200,Math.round(num(ms,2200)))); }
function notify(title, body){ try{ if('Notification' in window && Notification.permission==='granted') new Notification(title,{body}); }catch(e){} toast(title+' — '+body); }
function showModal(html){ byId('modal-body').innerHTML=html; byId('modal').classList.remove('hidden'); const mc=document.querySelector('.modal-card'); if(mc) mc.scrollTop=0; const mclose=byId('modal-close'); if(mclose){ mclose.className='btn ghost modal-close-ghost'; if(mclose.style) mclose.style.display = /إلغاء/.test(html) ? 'none' : ''; } /* v129.51.1 one primary */ /* v129.36 no 3-button confirms */ const mb=byId('modal-body'); if(mb) mb.scrollTop=0; } /* v129.36 tester HIGH: modals open at top */
let __nfConfirmResolve=null;
function nfConfirm(title, body, yesLabel){ return new Promise(res=>{ __nfConfirmResolve=res; showModal('<h3>'+title+'</h3><p>'+body+'</p><button class="btn primary" onclick="window.__nfConfirmAnswer(1)">'+(yesLabel||'تأكيد')+'</button> <button class="btn" onclick="window.__nfConfirmAnswer(0)">إلغاء</button>'); }); }
window.__nfConfirmAnswer = v=>{ try{ byId('modal').classList.add('hidden'); }catch(e){} const r=__nfConfirmResolve; __nfConfirmResolve=null; if(r) r(!!v); }; /* v129.53 in-game confirm, native confirm() auto-dismissed = dead button */
/* Top-level screens: #auth-screen, #onboarding-screen, #game-screen.
   This was missing in the standalone build, so every call to it threw
   and checkSession() wrongly reported "server unavailable". */
function showScreen(sel){ $$('.screen').forEach(s=>s.classList.remove('active')); const el=$(sel); if(el) el.classList.add('active'); }
const _b_modal_close=$('#modal-close'); if(_b_modal_close) _b_modal_close.onclick = ()=> $('#modal').classList.add('hidden');
function err(msg){ const e=$('#auth-error'); e.textContent=msg; e.classList.remove('hidden'); hideAuthDiag(); }
/* v129.14 (HIGH-2 diag) — سطر تشخيصي صغير تحت #auth-error: الخطوة التي
   فشلت + رسالة الخطأ الحقيقية المختصرة. بلا بيانات حساسة أبداً: تُحذف
   الروابط والبريد وتُقص الرسالة إلى 120 حرفاً. يظهر فقط عند فشل الدخول. */
function hideAuthDiag(){ const d=document.getElementById('auth-diag'); if(d) d.classList.add('hidden'); }
function authDiag(step, e){
  const el = document.getElementById('auth-diag'); if(!el) return;
  let m = (e && e.message) ? String(e.message) : String(e||'');
  if(/^timeout:/i.test(m)) m = 'انتهاء مهلة 8 ثوانٍ ('+m.slice(8)+')';
  m = m.replace(/https?:\/\/\S+/g,'[رابط]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[بريد]').replace(/\s+/g,' ').slice(0,120);
  el.textContent = 'تشخيص: '+step+' — '+m;
  el.classList.remove('hidden');
}
function fmt(n){ const v=Number(n); return (Number.isFinite(v)?Math.round(v):0).toLocaleString('en-US'); }
/* v129 (audit #13) — compact top-bar numbers at 7 digits: 1,234,567 gold
   is ~87px + the 1.45em coin icon, wider than one stat cell (~80px at
   390px), so it overflowed every screen. >=1M shows as 1.23M (the full
   value stays in the element's title); below 1M nothing changes. */
function fmtTop(n){ const v=Math.max(0, Math.round(num(n, 0))); if(v>=1000000){ const m=Math.round(v/10000)/100; return (m%1===0?m.toFixed(0):String(m))+'M'; } return fmt(v); }
/* Old cloud saves (from the Muse version) can carry EXPLICIT bad values:
   null, NaN, and even the literal strings "null" / "undefined" / "NaN"
   (stringified when the old save was written). A plain spread over
   defaults does NOT fix those — "null" is a truthy string, so ?? and ||
   pass it through and the screen literally renders "null"/"undefined"/"NaN".
   Every field must be sanitized with these helpers before it is rendered
   or saved back to the cloud. */
function isBad(v){ if(v===null||v===undefined) return true; if(typeof v==='number') return !Number.isFinite(v); if(typeof v==='string'){ const t=v.trim().toLowerCase(); return t===''||t==='null'||t==='undefined'||t==='nan'; } return true; }
function num(v, fb){ const n=Number(v); return Number.isFinite(n)?n:fb; }
function cleanStr(v, fb){ return (typeof v==='string' && !isBad(v)) ? v.trim() : fb; }
/* v26 — bar maximums, matched to the original (Meno: health 170/170,
   energy 32/32, XP 630/696 at level 4):
   - XP need: 100 * level^1.4 (level 4 -> 696).
   - maxEnergy: base 20 + 3 per level (+10 while VIP is active).
   - maxHealth: 100 + 5 per stamina point (the stamina row says
     "+5 صحة قصوى لكل نقطة"), never below the stored maxHealth or the
     current health — old saves hold 170 from the original's gear
     stamina bonuses, which the standalone catalog does not model
     per-stat, so the stored value must not be lowered. */
/* v129.16 — منحنى خبرة جديد (بداية سريعة جداً على نمط BiteFight، مينا 2026-12-10 20:02):
   القديم 100×level^1.4 جعل المستوى 50 يأخذ 48 يوماً للاعب العادي (والوصول لمستوى 10
   9 أيام) — لاعب يقعد أسابيع في مستوى بلا جديد فيزهق. الجديد: احتياجات صغيرة جداً
   للمستويات 1–10 (مجموعها 1,180 خبرة — مستوى 10 في ~يوم عادي و~ثلث يوم نشيط)،
   ثم منحدر 0.35→1.0 للمستويات 11–19، ثم 750×(1+0.02×level) بعدها — فزمن المستوى
   يثبت ~1.5 يوم عادي في كل المراحل (مع مضاعف الدخل xpLevelMult أدناه).
   مستوى 1 يحتاج 100: عقد m1 واحد (73×2×1.02=149 خبرة) أو عقدا m2 (65+65) يرفعان
   اللاعب — مستوى 1→2 في ~دقيقتين كما في BiteFight. */
function xpNeedFor(lvl){ const l=Math.max(1, Math.round(num(lvl,1))); const early=[0,120,180,240,300,320,340,360,380,400,420]; if(l<=10) return early[l]; const ramp=Math.min(1, 0.35+0.075*(l-10)); return Math.round(750*(1+0.02*l)*ramp); } /* v129.47 early pacing: one contract ~= L2 (was L5 on Sunday stacking), L5 ~= 840 XP */
/* v27 correction (superseded by v68): the original showed Meno at 32/32 WITH VIP active
   (30 days) and altar level 1 — so neither the VIP "+10 طاقة قصوى"
   nor the altar "+2 طاقة قصوى" perk was added to the displayed cap.
   The cap was exactly 20 + 3 per level (level 4 -> 32). The VIP card
   still lists "+10 طاقة قصوى" as a perk, exactly as the original does.
   v68 (Mina 2026-12-03 "وصلحها"): the perks are REAL now — +10 while VIP
   is active, +2 per altar level, both computed in calcMaxEnergy like the
   v67 cp6 bonus, so they can never stack or linger. The cap is no longer
   exactly 20 + 3/level when VIP/altar apply. */
function calcMaxEnergy(s){ const lvl=Math.max(1, Math.round(num(s.level,1))); const vip=(s && num(s.vipUntil,0)>Date.now())?10:0; const altar=2*Math.max(0, Math.round(num(s && s.hideout && s.hideout.altar, 1))); return 20 + lvl*3 + (lvl<=5?20:Math.max(0,20-(lvl-5)*2)) + compEnergyBonusFor(s) /* v129.47 taper */ /* v129.42 anti-boredom1: no energy wall to L5 */ + vip + altar + ((s && s.faction && typeof districtCacheLive!=='undefined' && districtCacheLive && districtControls('subway')===s.faction) ? 1 : 0); /* v119 (H-08) — subway +1 max energy when your faction controls it. */ }
/* v121 (Batch 3, H-06) — offline energy: the live tick (bottom of the
   file) only runs while the tab is open, so a phone player who closes
   the tab regained 0 — 8 hours closed = 0 ⚡ vs 480 (level ≤5) or 240
   (level 6+) with the tab open. Grant elapsed-time energy from the
   last save timestamp (energyAt, stamped on every saveCloud; the
   profile row's updated_at is the fallback for saves made before
   v121), same rate as the live tick (1/min at every level — v129
   fixed the L6 cliff), capped at maxEnergy. Elapsed is clamped to
   12h and never
   negative, so moving the clock forward can't farm energy — and the
   maxEnergy cap bounds any grant to one bar at most. Pure: testable
   in the harness with a fake state. */
function offlineEnergyGrant(s, nowMs, fallbackMs){
  if(!s || typeof s!=='object') return 0;
  let last = Math.max(0, Math.round(num(s.energyAt, 0)));
  const now = Math.max(0, Math.round(num(nowMs, 0)));
  /* v129.53 — a future energyAt (device clock skew at last save)
     must not kill the grant: fall back to the server updated_at. */
  if(!last || (now && last > now + 5*60000)){ const fb = Math.max(0, Math.round(num(fallbackMs, 0))); if(fb>0 && Number.isFinite(fb)) last = fb; else if(last > now + 5*60000) last = 0; }
  if(!last) return 0;
  if(!now || now<=last) return 0;
  const elapsedMin = Math.min(12*60, (now-last)/60000);
  if(elapsedMin<=0) return 0;
  const perMin = (Math.max(1,Math.round(num(s.level,1)))<=5?2:1); /* v129.42 faster regen to L5 · v129 (audit N2) — the L6 cliff: regen halved at level 6 (1,440 -> 720/day), so levelling up punished the player. Constant 1/min at every level. */
  const room = Math.max(0, Math.round(num(calcMaxEnergy(s), 0)) - Math.max(0, Math.round(num(s.energy, 0))));
  return Math.max(0, Math.min(room, Math.floor(elapsedMin*perMin)));
}
function calcMaxHealth(s, oldMax){
  /* v129.17 fix pass 2 (Dec 11/12 playtests: header HP stuck 75/125) —
     max HP used BASE stamina only while the character sheet promises
     +5 max HP per TOTAL stamina point (base+gear). Use statTotals when
     available (guarded: partial saves / harness extraction). */
  let st = Math.max(0, Math.round(num(s.stats && s.stats.stamina, 5)));
  try{ if(typeof statTotals==='function'){ const t = statTotals(s); if(t && isFinite(t.stamina)) st = Math.max(st, Math.round(t.stamina)); } }catch(e){}
  return Math.max(Math.max(1, Math.round(num(oldMax, 100))), 100 + st*5, Math.max(0, Math.round(num(s.health, 100))));
}
/* v129.26 — cancelled categories (آثار/عباءات/أدوات, Mina 2026-12-12):
   purchase definitions kept ONLY so the one-time refund migration in
   sanitizeState can repay full price + enhance gold. Not in catalog. */
const CANCELLED_GEAR_V26 = {
  'r-metro':{kind:'gold',price:300,power:2}, 'r5':{kind:'gold',price:1200,power:10},
  'r-falcon-eye':{kind:'shard',price:144,power:12}, 'r-meteor-heart':{kind:'shard',price:180,power:15},
  'r-shadow-king':{kind:'shard',price:216,power:18},
  'ck-night-cloak':{kind:'gold',price:300,power:3}, 'ck-tech-cape':{kind:'gold',price:800,power:5},
  'ck-blood-robe':{kind:'gold',price:1500,power:8}, 'ck-void-cloak':{kind:'shard',price:164,power:11},
  'ck-shadow-king':{kind:'shard',price:209,power:14}, 'ck-void-storm':{kind:'shard',price:254,power:17},
  'g5':{kind:'gold',price:900,power:9}, 'g-ghost-matrix':{kind:'gold',price:2000,power:12},
  'c3':{kind:'craft',gold:1500,scrap:10,power:18},
};
function sanitizeState(s, row){
  const _corrupt = s && typeof s==='object' && ['gold','level','inventory','equipped'].some(k=>s[k]!=null && ((k==='inventory'&&!Array.isArray(s[k]))||(k==='equipped'&&typeof s[k]!=='object')||((k==='gold'||k==='level')&&!Number.isFinite(Number(s[k])))));
  if(_corrupt) setTimeout(()=>{ try{toast('لاحظنا تلفاً في بعض بيانات الحفظ وأصلحناه من نسخة الملف — تحقق من رصيدك');}catch(e){} },1500); /* v129.51.1 no silent sanitize */
  if(!s || typeof s!=='object') s = {};
  const d = defaultState('لاعب','shadow');
  /* Profile-row columns are the fallback for the core fields when the
     snapshot value is bad (e.g. snapshot.name === "undefined" while the
     row username is the real name "Meno"). */
  const nameFb = (row && cleanStr(row.username, null)) || 'لاعب';
  if(isBad(s.name)) s.name = (row && !isBad(row.username)) ? String(row.username).trim() : nameFb;
  const factionIds = D.factions.map(f=>f.id);
  if(!factionIds.includes(s.faction)) s.faction = (row && factionIds.includes(row.faction)) ? row.faction : 'shadow';
  if(isBad(s.energy) && row) s.energy = row.energy;
  if(isBad(s.health) && row) s.health = row.health;
  if(isBad(s.gold) && row) s.gold = row.gold;
  if(isBad(s.shards) && row) s.shards = row.shards;
  if(isBad(s.level) && row) s.level = row.level;
  if(isBad(s.xp) && row) s.xp = row.xp;
  const nums = { level:1, xp:0, gold:500, shards:20, energy:20, maxEnergy:20, health:100, maxHealth:100, elo:1000, wins:0, losses:0, streak:0, warPoints:0, seasonPoints:0, tournamentPoints:0, scrap:0, legacy:0, season:742, vipUntil:0, passXp:0, factionCard:0, nameCard:0, nameChangesThisSeason:0, factionChangesThisSeason:0, flashClaimedCycle:-1, contractsDone:0, raidWins:0, contractsWeek:0, raidWinsWeek:0, guildDonated:0, guildPoints:0, skillCooldownAt:0, warDeclaredUntil:0 };
  Object.keys(nums).forEach(k=>{ s[k]=num(s[k], nums[k]); });
  /* v129.41 M5/M6: balances never negative, never NaN-wiped to new-player defaults */
  ['gold','shards','scrap','warPoints','seasonPoints','tournamentPoints','elo','wins','losses','contractsDone'].forEach(k=>{ s[k]=Math.max(0, Math.round(num(s[k], 0))); });
  /* v69 — the season is one global number (currentSeason), not a
     per-player value: old saves that stored 1 migrate to 742 here. */
  s.season = currentSeason();
  s.level=Math.max(1, Math.round(s.level)); s.xp=Math.max(0, Math.round(s.xp));
  /* v129.16 — level-up reward marker: the highest level whose reward was already granted.
     Inits to the CURRENT level (not 0) so existing players get nothing retroactive —
     they start earning from their next level-up; new players start at level 1.
     v129.17 (E-6) — the marker is NEVER lowered: it must survive a legacy reset (level back to 1). */
  if(typeof s.lvlRewardUpTo!=='number' || isNaN(s.lvlRewardUpTo)) s.lvlRewardUpTo=Math.max(1, Math.round(s.level));
  /* v129.17 (E-6) — the old clamp to the current level let a legacy player re-farm +5,400 gold + 18 shards by re-leveling 1→10 after a tab reload. The marker stays at the highest level ever rewarded. */
  s.lvlRewardUpTo=Math.max(0, Math.round(s.lvlRewardUpTo));
  s.energy=Math.max(0, Math.round(s.energy)); s.maxEnergy=Math.max(1, Math.round(s.maxEnergy));
  if(s.energy>s.maxEnergy) s.energy=s.maxEnergy;
  s.health=Math.max(0, Math.round(s.health)); s.maxHealth=Math.max(1, Math.round(s.maxHealth));
  s.stats = (s.stats && typeof s.stats==='object') ? s.stats : {};
  ['attack','defense','speed','crit','stamina'].forEach(k=>{ s.stats[k]=Math.max(0, Math.round(num(s.stats[k], 5))); });
  /* v26 — recompute bar maximums from the corrected formulas. If a value
     was full under its OLD cap, keep it full under the new cap (Meno:
     energy 20/20 -> 32/32, health 170/100 -> 170/170); otherwise clamp
     into the new range. Health can never exceed its max. */
  const oldMaxE = Math.max(1, Math.round(num(s.maxEnergy, 20)));
  const oldMaxH = Math.max(1, Math.round(num(s.maxHealth, 100)));
  s.maxEnergy = calcMaxEnergy(s);
  s.maxHealth = calcMaxHealth(s, oldMaxH);
  s.energy = Math.max(0, Math.min(s.maxEnergy, Math.round(s.energy))); /* v129.56.15 never refill in sanitize: energy==oldMax after a spend + cap recompute refilled it (nemesis -5 vanished) */
  /* fix pass 2 — heal by the max-HP delta (training/equipping raises
     current HP too, not only when already full); a plain damage loss
     does not change the max, so the district −10 penalty survives. */
  if(s.health >= oldMaxH) s.health = s.maxHealth;
  else s.health = Math.max(0, Math.min(s.maxHealth, Math.round(s.health) + Math.max(0, s.maxHealth - oldMaxH)));
  /* fix pass 2 — one-time unstick: health had no heal/regen path at all,
     so any old loss froze the header forever (75/125 across levels). */
  if(!s.hpFixV1){ s.hpFixV1 = true; s.health = s.maxHealth; }
  s.inventory = Array.isArray(s.inventory) ? s.inventory.filter(x=>typeof x==='string' && !isBad(x)) : [];
  s.equipped = (s.equipped && typeof s.equipped==='object') ? s.equipped : {};
  ['weapon','armor','gloves','boots','helmet'] /* v129.26 — 5 slots (Mina) */.forEach(k=>{ if(isBad(s.equipped[k])) s.equipped[k]=null; });
  /* v32 — Meno's equipped relic/gadget in the original ("شظية تاج نايتفل" /
     "حذاء خطى الشبح", seen in her 2026-12-01 screenshots) were missing
     from this rebuild's catalog, so an old save can carry ids no item
     matches and the slots render empty. Map an unknown equipped relic id
     to r5 and an unknown equipped gadget id to g5 — the only relic/gadget
     the original has that this catalog lacked. Known ids are untouched. */
  /* v45 — the catalog was rebuilt from the original's screenshots: the
     old ids w18 (نصل ملك الليل, was a gold weapon), deal1 (the deal
     card), a3 (درع قلب المدينة, was an armor) and r1 (أثر العين
     الساهرة, was a relic) are now crafted / regular items under new
     ids. Remap them so old saves keep their gear (Meno's equipped
     weapon was w18 → c1). Other retired ids (old w1–w16, a1/a2/a4/a5,
     r2–r4, g1–g4) have no original equivalent and stay in the
     inventory as-is. */
  const ID45 = { w18:'c1', deal1:'w-rust-shard-blade', a3:'c2', r1:'c3' };
  s.inventory = [...new Set(s.inventory.map(id=>ID45[id]||id))];
  ['weapon','armor','gloves','boots','helmet'] /* v129.26 — 5 slots (Mina) */.forEach(k=>{ if(ID45[s.equipped[k]]) s.equipped[k]=ID45[s.equipped[k]]; });
  /* v62 — self-heal: an equipped item that was never in the inventory
     (old/original saves) returns to the bag, so unequipping it can
     never lose it. Items already lost this way cannot be recovered —
     the reference is gone from the save — this only repairs what is
     still equipped. */
  ['weapon','armor','gloves','boots','helmet'] /* v129.26 — 5 slots (Mina) */.forEach(k=>{ const id=s.equipped[k]; if(id && !(s.inventory||[]).includes(id)) s.inventory.push(id); });
  /* v129.26 — Mina cancelled آثار/عباءات/أدوات (5 categories only:
     سلاح/درع/خوذة/قفازات/حذاء). One-time migration: every owned or
     equipped cancelled piece (incl. crafted c3 أثر العين الساهرة) is
     removed and refunded at FULL purchase price in its buying currency
     (gold->gold, shards->shards; crafted = gold + stones back), plus
     the full enhance gold spent on it (stones spent on enhance are
     not refunded, same rule as selling). Idempotent: items are gone
     after the first run and gearRefundV26 latches. A one-time notice
     (pendingGearRefund) lists the totals on next game open. */
  if(!s.gearRefundV26){
    s.gearRefundV26 = true;
    const ownedIds = [...new Set([].concat(s.inventory||[], Object.values(s.equipped||{}).filter(Boolean)))];
    let rGold=0, rShards=0, rScrap=0, rCount=0;
    ownedIds.forEach(id=>{
      const def = CANCELLED_GEAR_V26[id]; if(!def) return;
      rCount++;
      if(def.kind==='craft'){ rGold+=def.gold; rScrap+=def.scrap; }
      else if(def.kind==='shard') rShards+=def.price;
      else rGold+=def.price;
      const enhLvl = Math.max(0, Math.min(5, Math.round(num((s.enhance||{})[id], 0))));
      for(let d=1; d<=enhLvl; d++) rGold += enhanceCost(def, d).gold;
      if(s.enhance) delete s.enhance[id];
    });
    if(rCount>0){
      s.inventory = (s.inventory||[]).filter(id=>!CANCELLED_GEAR_V26[id]);
      Object.keys(s.equipped||{}).forEach(k=>{ if(CANCELLED_GEAR_V26[s.equipped[k]]) s.equipped[k]=null; });
      s.gold = Math.max(0, Math.round(num(s.gold,0))) + rGold;
      s.shards = Math.max(0, Math.round(num(s.shards,0))) + rShards;
      s.scrap = Math.max(0, Math.round(num(s.scrap,0))) + rScrap;
      s.pendingGearRefund = { gold:rGold, shards:rShards, scrap:rScrap, count:rCount };
    }
  }
  delete s.equipped.relic; delete s.equipped.gadget; delete s.equipped.cloak;
  /* v129.13 — السلاح الأسطوري باسمك (w19-named) أُلغي بقرار مينا
     (2026-12-10): أي نسخة مملوكة — مخزون أو مجهّزة (المجهّز أُعيد
     للمخزون في كتلة v62 أعلاه) — تتحول مرة واحدة إلى قيمتها 1,900
     ذهب وتُحذف. لا دفع مزدوج: الذهب يُضاف فقط حين يكون السلاح
     موجوداً، وبعد التحويل لا يعود موجوداً في أي تحميل لاحق. */
  if((s.inventory||[]).includes('w19-named')){
    s.inventory = s.inventory.filter(x=>x!=='w19-named');
    s.gold = Math.max(0, Math.round(num(s.gold, 0))) + 1900;
  }
  if(s.equipped && s.equipped.weapon==='w19-named') s.equipped.weapon = null;
  s.companions = Array.isArray(s.companions) ? s.companions.filter(x=>typeof x==='string' && !isBad(x)) : [];
  /* v110 — companions are per-faction now (6 per faction, same 6 roles).
     Migrate old shared ids cp1–cp6 to the SAME ROLE in the player's
     CURRENT faction (shadow player owning cp4 drone → shadow defense
     companion; tech player owning cp4 → the drone itself; blood player
     owning cp1 cat → blood gold companion). Levels and the active
     companion migrate with the id. Idempotent, grants nothing extra,
     never duplicates. Runs after s.faction is normalized above. */
  const CP_MIGRATE = { cp1:'1', cp2:'2', cp3:'3', cp4:'4', cp5:'5', cp6:'6' };
  const migrateComp = id => CP_MIGRATE[id] ? ('cp-'+s.faction+'-'+CP_MIGRATE[id]) : id;
  if(s.companions.some(x=>CP_MIGRATE[x])){
    const newLevels = {};
    Object.keys(s.companionLevels||{}).forEach(k=>{ const nk=migrateComp(k); newLevels[nk]=Math.max(Math.round(num(newLevels[nk],0)), Math.round(num(s.companionLevels[k],1))); }); /* v129.56.15 duplicate old/new ids keep higher level */
    s.companionLevels = newLevels;
    s.companions = [...new Set(s.companions.map(migrateComp))];
    if(s.activeCompanion && CP_MIGRATE[s.activeCompanion]) s.activeCompanion = migrateComp(s.activeCompanion);
  }
  /* v112 — self-heal: companions of ANOTHER faction (e.g. left over from a
     faction switch before the conversion existed) convert to the same
     role in the current faction — same level, new art. Idempotent; a
     no-op when everything already matches the current faction. */
  if(s.companions.some(x=>/^cp-(shadow|tech|blood|void)-\d$/.test(x) && x.indexOf('cp-'+s.faction+'-')!==0)) convertCompanionsToFaction(s, s.faction);
  s.companionLevels = (s.companionLevels && typeof s.companionLevels==='object') ? s.companionLevels : {};
  Object.keys(s.companionLevels).forEach(k=>{ s.companionLevels[k]=Math.max(1, Math.min(10, Math.round(num(s.companionLevels[k], 1)))); });
  s.hideout = (s.hideout && typeof s.hideout==='object') ? s.hideout : {};
  /* v112 — HIDEOUT CAP 10 (Mina 2026-12-06 23:17, live bug: __upgradeHideout
     had no cap — his security was already 14, cost 597,030 = hideoutCost(14)).
     Clamp every building to 10 AND refund the gold paid for the removed
     levels (hideoutCost(l) for l=10..old-1). Idempotent: a second run finds
     nothing above 10 and refunds 0. The energy cap is recomputed too, so
     a clamped altar (+2/level) stops granting phantom max energy. */
  let hideoutRefund = 0;
  ['vault','security','altar'].forEach(k=>{
    const old = Math.max(1, Math.round(num(s.hideout[k], 1)));
    if(old>10){ for(let l=10; l<old; l++) hideoutRefund += hideoutLegacyCost(l); s.hideout[k]=10; }
    else s.hideout[k]=old;
  });
  if(hideoutRefund>0){ s.gold = Math.max(0, Math.round(num(s.gold, 0))) + hideoutRefund; s.maxEnergy = calcMaxEnergy(s); s.energy = Math.min(Math.round(num(s.energy, 0)), s.maxEnergy); }
  /* v125 — hideout rooms: migrate legacy vault/security/altar → rooms.
     vault → room 1 (vault), altar → room 6 (moon), security → room 4
     (watch, the defense/intel room). All other rooms start at 0. Runs
     once (roomsMigrated flag); the legacy keys stay as mirrors of the
     rooms so calcMaxEnergy / vaultProtected / hideoutSecLvl keep working. */
  s.hideout.rooms = (s.hideout.rooms && typeof s.hideout.rooms==='object') ? s.hideout.rooms : {};
  if(!s.hideout.roomsMigrated){
    s.hideout.rooms.vault = Math.max(0, Math.min(10, Math.round(num(s.hideout.vault, 1))));
    s.hideout.rooms.watch = Math.max(0, Math.min(10, Math.round(num(s.hideout.security, 1))));
    s.hideout.rooms.moon = Math.max(0, Math.min(10, Math.round(num(s.hideout.altar, 1))));
    ['den','forge','nemesis','library','sanctum'].forEach(k=>{ s.hideout.rooms[k]=0; });
    s.hideout.roomsMigrated = true;
  }
  HIDEOUT_ROOM_IDS.forEach(k=>{ s.hideout.rooms[k]=Math.max(0, Math.min(10, Math.round(num(s.hideout.rooms[k], 0)))); });
  hideoutSyncMirrors(s);
  s.hideout.theme = cleanStr(s.hideout.theme, 'قمري بنفسجي');
  /* v43 — hideout boosts (3 x 3 levels, bought with gold) and the gold
     mine's last-collect timestamp. Both live in the player state so they
     save to the cloud like everything else; no new tables. */
  s.hideout.boosts = (s.hideout.boosts && typeof s.hideout.boosts==='object') ? s.hideout.boosts : {};
  ['gold','xp','train'].forEach(k=>{ s.hideout.boosts[k]=Math.max(0, Math.min(3, Math.round(num(s.hideout.boosts[k], 0)))); });
  /* v129.20 — hideout rework: one builder slot; old saves have no
     `building` field -> null. hideoutBuildTick validates the slot
     (duration tamper-proofing) and completes offline builds. Existing
     room/boost levels are grandfathered — gates bind the NEXT upgrade. */
  if(!s.hideout.building || typeof s.hideout.building!=='object') s.hideout.building = null;
  hideoutBuildTick(s);
  /* v125-fix — the gold mine is restored (Mina: «اوك رجعة»): it pays
     30 gold/hour × moon-room level, 8h cap, from its own card; the
     vault keeps its small interest. mineAt is sanitized on its own —
     it must NOT carry over into vaultAt (a stale pre-v125 mineAt would
     grant a free 8h vault-interest payout, up to 400 gold). */
  s.hideout.vaultAt = Math.max(0, Math.round(num(s.hideout.vaultAt, 0)));
  s.hideout.mineAt = Math.max(0, Math.round(num(s.hideout.mineAt, 0)));
  s.quests = (s.quests && typeof s.quests==='object') ? s.quests : {};
  /* Daily / weekly quest cycles — reset progress when the day or the
     week rolls over, exactly like the original (daily quests renew
     every day, weekly quests every week). */
  const today = todayStr();
  if(s.questDate!==today){ s.questDate=today; s.quests={}; s.dailyClaimed={}; s.goldToday={ date:today, amount:0 }; }
  s.dailyClaimed = (s.dailyClaimed && typeof s.dailyClaimed==='object') ? s.dailyClaimed : {};
  s.goldToday = (s.goldToday && typeof s.goldToday==='object' && s.goldToday.date===today) ? s.goldToday : { date:today, amount:0 };
  s.goldToday.amount = Math.max(0, Math.round(num(s.goldToday.amount, 0)));
  /* v129.1 — daily energy-potion counter resets with the day (same pattern as goldToday). */
  s.potionEnergyDay = (s.potionEnergyDay && typeof s.potionEnergyDay==='object' && s.potionEnergyDay.date===today) ? s.potionEnergyDay : { date:today, count:0 };
  s.potionEnergyDay.count = Math.max(0, Math.min(5, Math.round(num(s.potionEnergyDay.count, 0))));
  const wk = weekKey();
  if(s.questWeek!==wk){ s.questWeek=wk; s.weeklyClaimed={}; s.goldWeek={ week:wk, amount:0 }; s.weeklyBossHits=0; s.contractsWeek=0; s.raidWinsWeek=0; } /* v129 (audit N3) — the weekly counters reset with the week, so wq1/wq2 can no longer self-complete from lifetime totals. */
  s.goldWeek = (s.goldWeek && typeof s.goldWeek==='object' && s.goldWeek.week===wk) ? s.goldWeek : { week:wk, amount:0 };
  s.goldWeek.amount = Math.max(0, Math.round(num(s.goldWeek.amount, 0)));
  s.weeklyBossHits = Math.max(0, Math.round(num(s.weeklyBossHits, 0)));
  /* v119 (Batch 2, H-18) — one-power rescale migration: damage now uses
     calcPower (≈4–5× the old totalPower) and every boss HP formula is
     ×4. Stored HP from before v119 is old-scale — rescale it once so a
     half-damaged boss keeps its progress instead of becoming nearly
     full again. Guarded by powerScaleV so it runs exactly once. */
  if(s.powerScaleV!==119){
    const sc4 = v=> Math.max(0, Math.round(num(v, 0)))*4;
    if(s.boss && typeof s.boss==='object'){ if(num(s.boss.hp,0)>0) s.boss.hp=sc4(s.boss.hp); if(num(s.boss.maxHp,0)>0) s.boss.maxHp=sc4(s.boss.maxHp); }
    if(num(s.moonBossHp,0)>0) s.moonBossHp=sc4(s.moonBossHp);
    if(s.weeklyBoss && typeof s.weeklyBoss==='object'){ if(num(s.weeklyBoss.hp,0)>0) s.weeklyBoss.hp=sc4(s.weeklyBoss.hp); if(num(s.weeklyBoss.maxHp,0)>0) s.weeklyBoss.maxHp=sc4(s.weeklyBoss.maxHp); }
    if(s.dungeon && typeof s.dungeon==='object'){ if(num(s.dungeon.roomHp,0)>0) s.dungeon.roomHp=sc4(s.dungeon.roomHp); if(num(s.dungeon.roomMaxHp,0)>0) s.dungeon.roomMaxHp=sc4(s.dungeon.roomMaxHp); }
    if(s.seasonStory && typeof s.seasonStory==='object'){ ['bossHp','bossMaxHp'].forEach(k=>{ const o=s.seasonStory[k]; if(o && typeof o==='object') Object.keys(o).forEach(ch=>{ if(num(o[ch],0)>0) o[ch]=sc4(o[ch]); }); }); }
    if(s.tower && typeof s.tower==='object'){ if(num(s.tower.bossHp,0)>0) s.tower.bossHp=sc4(s.tower.bossHp); if(num(s.tower.bossMaxHp,0)>0) s.tower.bossMaxHp=sc4(s.tower.bossMaxHp); }
    s.powerScaleV=119;
  }
  /* v129.52 — deflate HP inflated by the unlatched powerScaleV clamp
     (SQL36 capped the flag +1/save, so the x4 rescale re-ran every
     reload: boss 880->225,280). Cap stored HP at 2x the honest
     formula for the player's level, preserving damage fraction. */
  { const _lvl=Math.max(1,Math.round(num(s.level,1)));
    const _cap=(o,hpK,maxK,cap)=>{ if(o&&typeof o==='object'&&num(o[maxK],0)>cap&&cap>0){ const f=Math.max(0,Math.min(1,num(o[hpK],0)/num(o[maxK],1))); o[maxK]=cap; o[hpK]=Math.round(cap*f); } };
    _cap(s.boss,'hp','maxHp',4*(420+_lvl*20)*2);
    _cap(s.dungeon,'roomHp','roomMaxHp',(600+_lvl*80)*2);
    /* v129.53 — tower cap from the honest formula for THIS floor+level
       (towerBossHp x2): the old flat 5300 cut honest high-floor HP
       (floor100/L14 honest 17,490) while inflated 3.5M survived at 5300. */
    const _floor=Math.max(1,Math.round(num(s.tower&&s.tower.floor,1)));
    _cap(s.tower,'bossHp','bossMaxHp',Math.round((150+_floor*25)*(1+(_lvl-1)*0.05))*4*2);
    /* v129.53 — season-story chapter bosses were never deflated:
       cap each chapter at 2x storyBossHp(chapter, level). */
    if(s.seasonStory&&typeof s.seasonStory==='object'&&s.seasonStory.bossMaxHp&&typeof s.seasonStory.bossMaxHp==='object'){
      Object.keys(s.seasonStory.bossMaxHp).forEach(k=>{ const ch=Math.max(0,Math.round(num(k,0)));
        const cap=Math.round((250+ch*250)*(1+(_lvl-1)*0.05))*4*2;
        if(num(s.seasonStory.bossMaxHp[k],0)>cap){ const f=Math.max(0,Math.min(1,num(s.seasonStory.bossHp&&s.seasonStory.bossHp[k],0)/num(s.seasonStory.bossMaxHp[k],1)));
          s.seasonStory.bossMaxHp[k]=cap; if(s.seasonStory.bossHp) s.seasonStory.bossHp[k]=Math.round(cap*f); } });
    }
    if(num(s.moonBossHp,0)>4*(320+_lvl*20)*2) s.moonBossHp=4*(320+_lvl*20);
    /* v129.56.10 — cap = the v129.54 week-reset formula for the current
       level, not flat 8500: the flat cap shrank a scaled Cardinal
       (L17 10880) back to 8500 on the first reload of the week.
       Inflated legacy HP (34000 at low level) still deflates. */
    _cap(s.weeklyBoss,'hp','maxHp',Math.round(8500*(1+Math.max(0,_lvl-10)*0.04)));
  }
  /* v120 — Cardinal base HP 10400 → 8500 (Mina 2026-12-07 «قلل صحة
     الكاردينال»): the v119 ×4 rescale made the weekly solo boss harder
     for fresh L1 (~75 mean hits vs 61 before). Rescale stored HP
     proportionally so mid-week progress is kept, never wiped; a new
     week resets to 8500. Guarded by cardinalV so it runs exactly once.
     v129.14 — also heals maxHp 34000: fresh accounts created after v120
     got 8500×4 from the v119 migration (the week-reset below never fired
     for them — see the raw-week fix). Same proportional rescale. */
  if(s.cardinalV!==121){
    if(s.weeklyBoss && typeof s.weeklyBoss==='object' && (num(s.weeklyBoss.maxHp,0)===10400 || num(s.weeklyBoss.maxHp,0)===34000)){
      const _wbMax=num(s.weeklyBoss.maxHp,0);
      s.weeklyBoss.hp=Math.max(0, Math.round(num(s.weeklyBoss.hp,0)*8500/_wbMax));
      s.weeklyBoss.maxHp=8500;
    }
    s.cardinalV=121;
  }
  /* Weekly boss (الكاردينال الأحمر) — shared weekly HP, as in the original. v120: base 8500 (was 10400 = 2600×4 in v119; Mina «قلل صحة الكاردينال» — fresh L1 back to ~61 mean hits). */
  s.weeklyBoss = (s.weeklyBoss && typeof s.weeklyBoss==='object') ? s.weeklyBoss : {};
  s.weeklyBoss.hp = Math.max(0, Math.round(num(s.weeklyBoss.hp, 8500)));
  s.weeklyBoss.maxHp = Math.max(1, Math.round(num(s.weeklyBoss.maxHp, 8500)));
  /* v129.14 (verification find 2026-12-10) — fresh accounts fought a
     34000-HP Cardinal: the v119 ×4 migration ran on the fresh default
     (8500→34000), and the week-reset below never fired because
     cleanStr('', wk) returns wk — week was already wk when compared.
     Compare the RAW week first. */
  const _wbWeek = s.weeklyBoss.week;
  s.weeklyBoss.week = cleanStr(s.weeklyBoss.week, wk);
  if(_wbWeek!==wk){ const _chp=Math.round(8500*(1+Math.max(0,Math.round(num(s.level,1))-10)*0.04)); s.weeklyBoss={ hp:_chp, maxHp:_chp, week:wk }; } /* v129.54 cardinal scales past L10 */
  /* v129.10 — Frost Week event state (season 742). A stored key different
     from EVENT_FROST.key resets EVERYTHING (so a later season's rerun with
     a new key starts fresh, exactly like the weekly-boss week rollover
     above). HP is set once at first sanitize during the event and then
     persists like moonBossHp — a reload never refills the boss, and a
     killed boss (bossHp 0, bossMaxHp > 0) is never re-initialized. */
  if(!s.eventFrost || typeof s.eventFrost!=='object' || s.eventFrost.key!==EVENT_FROST.key){
    const fhp0=frostBossHp(s.level); /* v129.14 root-cause fix — مرّر مستوى اللاعب الذي يُنظَّف، لا state العام (null أثناء الدخول) */
    s.eventFrost = { key:EVENT_FROST.key, hits:0, novaCount:0, bossHp:fhp0, bossMaxHp:fhp0, killed:false, contracts:0, pvpWins:0, bossHits:0, claimed:{},
      /* v129.18 — shared-boss fields (spec §7): a fresh event state is
         born migrated (v2), nothing retroactive to grant. */
      tierQualified:false, tierClaimed:{}, lastSeenTierDeath:0, tokens:0, tokensEarned:0, totalDamage:0,
      daily:{ date:'', prog:{}, claimed:{} }, shopBought:{}, lbClaimed:false, lbSeeded:true, v2:true, bossCache:{}, tokensConverted:false };
  } else {
    const ef = s.eventFrost;
    ef.hits = Math.max(0, Math.round(num(ef.hits, 0)));
    ef.novaCount = Math.max(0, Math.min(2, Math.round(num(ef.novaCount, 0))));
    ef.bossHp = Math.max(0, Math.round(num(ef.bossHp, 0)));
    ef.bossMaxHp = Math.max(0, Math.round(num(ef.bossMaxHp, 0)));
    ef.killed = !!ef.killed;
    ef.contracts = Math.max(0, Math.round(num(ef.contracts, 0)));
    ef.pvpWins = Math.max(0, Math.round(num(ef.pvpWins, 0)));
    ef.bossHits = Math.max(0, Math.round(num(ef.bossHits, 0)));
    ef.claimed = (ef.claimed && typeof ef.claimed==='object') ? ef.claimed : {};
    const cl = {};
    ['q1','q2','q3','q4','q5'].forEach(q=>{ if(ef.claimed[q]) cl[q]=true; });
    ef.claimed = cl; /* rebuild: unknown keys (e.g. a stale q9) are dropped, not kept */
    if(ef.bossMaxHp<=0 && !ef.killed){ const fhp=frostBossHp(s.level); ef.bossHp=fhp; ef.bossMaxHp=fhp; } /* v129.14 root-cause fix — s.level لا state العام */
    if(ef.bossHp>ef.bossMaxHp) ef.bossHp=ef.bossMaxHp;
    /* v129.18 — one-time migration to the SHARED boss (spec §7, mirrors
       frost_state_ensure v2 in SQL 08): the global pool starts clean at
       Tier I — a solo kill is NOT deducted from it and does not count as
       Tier I fallen. What the player earned stays: q4/title/old rewards,
       retroactive tokens 2×hits + 40 on a kill, and the dealt damage
       seeds the contribution leaderboard (lbSeeded=false → frost_hit /
       first state fetch plants it server-side). */
    if(!ef.v2){
      const seedDmg = Math.max(0, ef.bossMaxHp - (ef.killed ? 0 : ef.bossHp));
      const retro = 2*ef.hits + (ef.killed ? 40 : 0);
      ef.tierQualified = !!ef.killed;
      ef.killed = false; /* redefined: global Tier III fallen (display) */
      ef.tierClaimed = {}; ef.lastSeenTierDeath = 0;
      ef.tokens = retro; ef.tokensEarned = retro;
      ef.totalDamage = seedDmg;
      ef.daily = { date:'', prog:{}, claimed:{} };
      ef.shopBought = {}; ef.lbClaimed = false; ef.lbSeeded = false;
      ef.bossCache = {}; ef.tokensConverted = false;
      ef.v2 = true;
    }
    ef.tierQualified = !!ef.tierQualified;
    ef.tierClaimed = (ef.tierClaimed && typeof ef.tierClaimed==='object') ? ef.tierClaimed : {};
    const tc = {}; ['1','2','3'].forEach(t=>{ if(ef.tierClaimed[t]) tc[t]=true; }); ef.tierClaimed = tc;
    ef.lastSeenTierDeath = Math.max(0, Math.min(3, Math.round(num(ef.lastSeenTierDeath, 0))));
    ef.tokens = Math.max(0, Math.round(num(ef.tokens, 0)));
    ef.tokensEarned = Math.max(ef.tokens, Math.round(num(ef.tokensEarned, 0)));
    ef.totalDamage = Math.max(0, Math.round(num(ef.totalDamage, 0)));
    ef.daily = (ef.daily && typeof ef.daily==='object') ? ef.daily : { date:'', prog:{}, claimed:{} };
    ef.daily.date = cleanStr(ef.daily.date, '');
    ef.daily.prog = (ef.daily.prog && typeof ef.daily.prog==='object') ? ef.daily.prog : {};
    ef.daily.claimed = (ef.daily.claimed && typeof ef.daily.claimed==='object') ? ef.daily.claimed : {};
    const dp = {}, dc = {};
    (EVENT_FROST.dailyQuests||[]).forEach(q=>{ const v=Math.max(0, Math.round(num(ef.daily.prog[q.id], 0))); if(v>0) dp[q.id]=v; if(ef.daily.claimed[q.id]) dc[q.id]=true; });
    ef.daily.prog = dp; ef.daily.claimed = dc;
    ef.shopBought = (ef.shopBought && typeof ef.shopBought==='object') ? ef.shopBought : {};
    const sb2 = {};
    (EVENT_FROST.shop||[]).forEach(it=>{ const v=Math.max(0, Math.min(it.limit, Math.round(num(ef.shopBought[it.id], 0)))); if(v>0) sb2[it.id]=v; });
    ef.shopBought = sb2;
    ef.lbClaimed = !!ef.lbClaimed;
    ef.lbSeeded = ef.lbSeeded!==false;
    ef.bossCache = (ef.bossCache && typeof ef.bossCache==='object') ? ef.bossCache : {};
    /* v129.18 — leftover frost tokens convert 1 = 10 gold at first entry
       after the claim window closes (spec §3), once, with a toast queued
       for renderTop. */
    if(!ef.tokensConverted && Date.now() >= Date.parse(EVENT_FROST.claimEnd)){
      ef.tokensConverted = true;
      if(ef.tokens>0){ const conv = ef.tokens*10; ef.tokens = 0; s.gold = Math.max(0, Math.round(num(s.gold, 0))) + conv; if(typeof window!=='undefined') window.__frostTokenToast = conv; }
    }
  }
  s.achievements = (s.achievements && typeof s.achievements==='object') ? s.achievements : {};
  s.weeklyClaimed = (s.weeklyClaimed && typeof s.weeklyClaimed==='object') ? s.weeklyClaimed : {};
  s.legendQuests = (s.legendQuests && typeof s.legendQuests==='object') ? s.legendQuests : {};
  Object.keys(s.legendQuests).forEach(k=>{ s.legendQuests[k]=Math.max(0, Math.min(3, Math.round(num(s.legendQuests[k], 0)))); });
  /* v118 (Batch 1, H-16) — persistent claim flag: the old guard was
     inventory-only, so selling w13/w14 (950/1,500 🪙) reopened the free
     claim forever. The flag is checked in __claimLegend and in the
     Quests render. Self-heal: swords claimed before v118 (no flag
     existed) count as claimed, so selling one can never reopen it. */
  s.legendClaimed = (s.legendClaimed && typeof s.legendClaimed==='object') ? s.legendClaimed : {};
  Object.keys(s.legendClaimed).forEach(k=>{ if(s.legendClaimed[k]) s.legendClaimed[k]=true; else delete s.legendClaimed[k]; });
  (D.legendChains||[]).forEach(ch=>{ if((s.inventory||[]).includes(ch.reward)) s.legendClaimed[ch.id]=true; });
  s.enhance = (s.enhance && typeof s.enhance==='object') ? s.enhance : {};
  Object.keys(s.enhance).forEach(k=>{ s.enhance[k]=Math.max(0, Math.min(5, Math.round(num(s.enhance[k], 0)))); });
  /* v128 — potions: one timed buff per category (combat/wealth/war), each
     { id, until } (ms). Energy potions are instant and leave no entry.
     Expired or unknown ids are pruned here — sanitizeState runs on every
     load AND every renderTop, so a stale buff can never linger. */
  s.potions = (s.potions && typeof s.potions==='object') ? s.potions : {};
  ['combat','wealth','war'].forEach(cat=>{ const p=s.potions[cat]; if(!p || typeof p!=='object' || !(D.potions||[]).some(x=>x.id===p.id) || Math.max(0, Math.round(num(p.until, 0)))<=Date.now()) delete s.potions[cat]; else s.potions[cat]={ id:p.id, until:Math.max(0, Math.round(num(p.until, 0))) }; });
  s.passClaimed = Array.isArray(s.passClaimed) ? s.passClaimed.filter(x=>Number.isFinite(Number(x)) && Number(x)>=1 && Number(x)<=20).map(x=>Math.round(Number(x))) : [];
  /* v129.55 — saves from before the season reset have no passSeason:
     their passXp was earned THIS season, so a missing/invalid
     passSeason means the current season (keep passXp). Only a real
     older season number resets in awardPassXp. */
  if(!(Number.isFinite(Number(s.passSeason)) && Math.round(Number(s.passSeason))>0)) s.passSeason = currentSeason();
  else s.passSeason = Math.round(Number(s.passSeason));
  s.skillCooldownAt = Math.max(0, Math.round(num(s.skillCooldownAt, 0)));
  s.energyAt = Math.max(0, Math.round(num(s.energyAt, 0))); /* v121 (Batch 3, H-06) — last-save timestamp for the offline-energy grant; 0 = unknown (no grant on the first v121 load — the profile updated_at is the fallback there). */
  s.warDeclaredWeek = cleanStr(s.warDeclaredWeek, ''); /* v119 (H-03) — declared-war week gate. */
  s.skillActive = !!s.skillActive;
  const ac0 = s.activeContract;
  if(ac0 && typeof ac0==='object' && !isBad(ac0.id) && Number.isFinite(Number(ac0.endsAt)) && Number.isFinite(Number(ac0.reward))){
    s.activeContract = { id:String(ac0.id), reward:Math.max(0, Math.round(Number(ac0.reward))), endsAt:Math.round(Number(ac0.endsAt)), xp:Math.max(0, Math.round(Number(ac0.xp)||30)), drop:Math.max(0, Math.min(100, Math.round(Number(ac0.drop)||15))), goldTotal:(Number.isFinite(Number(ac0.goldTotal))&&Number(ac0.goldTotal)>0)?Math.round(Number(ac0.goldTotal)):null, xpTotal:(Number.isFinite(Number(ac0.xpTotal))&&Number(ac0.xpTotal)>0)?Math.round(Number(ac0.xpTotal)):null, dropLocked:(Number.isFinite(Number(ac0.dropLocked)))?Math.max(0,Math.min(100,Math.round(Number(ac0.dropLocked)))):null }; /* v129.56.10 locked totals survive sanitize */
  } else { s.activeContract = null; }
  s.contractsDone = Math.max(0, Math.round(num(s.contractsDone, 0)));
  s.raidWins = Math.max(0, Math.round(num(s.raidWins, 0)));
  s.contractsWeek = Math.max(0, Math.round(num(s.contractsWeek, 0)));
  s.raidWinsWeek = Math.max(0, Math.round(num(s.raidWinsWeek, 0)));
  s.guildDonated = Math.max(0, Math.round(num(s.guildDonated, 0)));
  s.guildPoints = Math.max(0, Math.round(num(s.guildPoints, 0)));
  s.giftCodes = Array.isArray(s.giftCodes) ? s.giftCodes : [];
  s.merchantBought = Array.isArray(s.merchantBought) ? s.merchantBought : [];
  s.inviteCode = cleanStr(s.inviteCode, 'NF-'+Math.random().toString(36).slice(2,7).toUpperCase());
  s.avatar = cleanStr(s.avatar, 'av1');
  s.activeTitle = cleanStr(s.activeTitle, '');
  /* v69 — titles are EARNED ONLY. The v33/v35 fallback used to seed
     'المنقذ' into every save (including brand-new accounts that had
     never fought the Moon boss), and the default state owned it too.
     Now: a corrupted activeTitle falls back to the first OWNED title
     (or none); a save with no title at all simply has no badge until
     it earns one. Existing saves keep the titles they already own. */
  const KNOWN_TITLES = (D.titles||[]).map(t=>t.name).concat((D.livingTitles||[]).map(t=>t.name)).concat(['بطل حرب النقابات الموسمي','بطل العشيرة','بطل الفصيل','ملك المدينة','المثابر','صائد الزعماء','أول أسياد العدم','بطل الدوري','قاتل الأساطير','سيد العدم','مقاتل الجمعة','فاتح البرج']);
  if(!Array.isArray(s.titles)) s.titles=[];
  s.clanMemorial = cleanStr(s.clanMemorial, ''); /* v129.28 — memorial title seeded by SQL 11 */
  s.titles = s.titles.filter(t=>KNOWN_TITLES.includes(t) || (s.clanMemorial && t===s.clanMemorial));
  if(s.activeTitle && !KNOWN_TITLES.includes(s.activeTitle)) s.activeTitle = s.titles.length ? s.titles[0] : '';
  if(!s.activeTitle && s.titles.length) s.activeTitle = s.titles[0];
  s.guild = cleanStr(s.guild, null); s.guildId = cleanStr(s.guildId, null);
  /* v129.28 — clans cancelled: legacy clan fields are dropped from the
     save; the council is the one door now. */
  delete s.partyRoomId; delete s.partyTrap; delete s.trainDuels; /* v129.51.3 party rooms + free training duels removed (Mina) */
  s.warTab = s.warTab==='council' ? 'council' : 'city'; /* v129.32 — city|council; legacy saves land on city */
  s.leaderCallDismissed = cleanStr(s.leaderCallDismissed, ''); /* v129.23.2 — key of the leader-call banner this player dismissed; a NEW call has a new key and reappears */
  s.leaderCallSeen = cleanStr(s.leaderCallSeen, ''); /* v129.23.2 — key of the leader-call splash already seen on open; closing it marks seen, a NEW call splashes again */
  s.frostSplashSeenDate = cleanStr(s.frostSplashSeenDate, '');
  s.frostFinalDismissed = cleanStr(s.frostFinalDismissed, ''); /* v129.53 final-days announcement dismissed key */ /* v129.24.1 — Cairo date the frost event splash was last closed; it splashes once per day on open */
  /* v98 — Leaderboard tabs (players / points / hall): sanitize like warTab. */
  s.lbTab = (s.lbTab==='points'||s.lbTab==='hall') ? s.lbTab : 'players';
  /* v100 — Quests tabs: sanitize like lbTab. Default is the daily tab. */
  s.questTab = questTabMigrate(s.questTab); /* v129.23 — saved old tab ids map to the 4 merged tabs */
  /* v102 — Character tabs: sanitize like questTab. Default is the hero tab. */
  s.charTab = (CHAR_TABS.indexOf(s.charTab)>=0) ? s.charTab : 'hero';
  s.activeCompanion = cleanStr(s.activeCompanion, null);
  /* v129.52.1 — no deactivate UI exists, so active=null while companions
     are owned is always damage (server clamp nulled it when a recruit
     vanished, day-2 20-account find): re-activate the newest owned. */
  if((!s.activeCompanion || !(s.companions||[]).includes(s.activeCompanion)) && (s.companions||[]).length) s.activeCompanion = s.companions[s.companions.length-1];
  s.freeNameChangeUsed = !!s.freeNameChangeUsed; s.passPremium = !!s.passPremium;
  s.starterClaimed = !!s.starterClaimed; s.firstTopupClaimed = !!s.firstTopupClaimed; s.king = !!s.king;
  s.wheelDate = cleanStr(s.wheelDate, '');
  /* v129.3 — the last wheel prize (text + date) survives the v69
     renderQuests rebuild: the prize line used to live only in the DOM
     (#wheel-result textContent) and was wiped when the card re-rendered
     right after the spin, so the player saw «أدرتها اليوم» with no
     prize. A prize from another day never shows. */
  s.wheelLastPrize = (s.wheelLastPrize && typeof s.wheelLastPrize==='object') ? { date:cleanStr(s.wheelLastPrize.date, ''), text:cleanStr(s.wheelLastPrize.text, '') } : { date:'', text:'' };
  /* v71 — founder reward: createdAt is an ISO string stamped ONLY at
     character creation (or a legacy numeric epoch from old saves, which
     we preserve). It must NEVER be defaulted to now here — a default
     would make every old account look newly created and eligible.
     founderChecked is a plain boolean flag. */
  s.createdAt = (typeof s.createdAt === 'number' && s.createdAt > 0) ? s.createdAt : cleanStr(s.createdAt, '');
  s.founderChecked = !!s.founderChecked;
  /* v23 new features — all safely defaulted so old saves never break. */
  s.titles = Array.isArray(s.titles) ? s.titles.filter(t=>typeof t==='string' && !isBad(t)) : [];
  s.dailyGiftDate = cleanStr(s.dailyGiftDate, '');
  s.dailyGiftCount = Math.max(0, Math.round(num(s.dailyGiftCount, 0)));
  s.loginReward = (s.loginReward && typeof s.loginReward==='object') ? s.loginReward : {};
  s.loginReward.lastDate = cleanStr(s.loginReward.lastDate, '');
  s.loginReward.streak = Math.max(0, Math.round(num(s.loginReward.streak, 0))); /* fix pass 2 — streak itself is uncapped (only the 7-day reward cycle wraps) */
  s.loginReward.day = Math.max(0, Math.min(7, Math.round(num(s.loginReward.day, 0)))); s.loginReward.note = cleanStr(s.loginReward.note, ''); /* v129.56.15 gift amount stays visible */
  s.boss = (s.boss && typeof s.boss==='object') ? s.boss : {};
  s.boss.date = cleanStr(s.boss.date, '');
  s.boss.hp = Math.max(0, Math.round(num(s.boss.hp, 0)));
  s.boss.maxHp = Math.max(1, Math.round(num(s.boss.maxHp, 1)));
  s.boss.done = !!s.boss.done;
  s.activity = Array.isArray(s.activity) ? s.activity.filter(a=>a && typeof a==='object' && !isBad(a.text)).slice(-20) : [];
  /* v111 — the Nemesis is back (properly): every player has a personal
     rival from the first load. Level tracks the player (level+2 base,
     +1 per fight, capped at level+12) so he stays a challenge. */
  if(!s.nemesis || typeof s.nemesis!=='object') s.nemesis = { name:(NEMESIS_RIVALS[s.faction]||NEMESIS_RIVALS.shadow).name, level:Math.max(1, Math.round(num(s.level,1))+2), defeats:0, beats:0 };
  const _nl = Math.max(1, Math.round(num(s.level,1)));
  s.nemesis.level = Math.max(_nl+2, Math.min(_nl+12, Math.round(num(s.nemesis.level, _nl+2))));
  s.nemesis.defeats = Math.max(0, Math.round(num(s.nemesis.defeats, 0)));
  s.nemesis.beats = Math.max(0, Math.round(num(s.nemesis.beats, 0)));
  /* v112 — the stored rival name is derived from the faction (see
     NEMESIS_RIVALS): a faction switch swaps the rival, the record stays. */
  s.nemesis.name = (NEMESIS_RIVALS[s.faction] || NEMESIS_RIVALS.shadow).name;
  s.nemesisFightDate = cleanStr(s.nemesisFightDate, '');
  /* v112 — traderDay is the UTC day number (same basis as the rotation):
     old saves stored a local-date string, which num() turns into 0 —
     the bought list then resets once on next use and heals itself. */
  s.traderDay = Math.max(0, Math.round(num(s.traderDay, 0)));
  s.traderBought = Array.isArray(s.traderBought) ? s.traderBought.filter(x=>typeof x==='string') : [];
  /* v129.22 — trader exclusives state (spec §8): 3-day cycle counter,
     stones bought this cycle (cap 10), daily-deal date + bought flag.
     Old rotation state heals itself: counters reset on first open. */
  s.traderCycle = Math.max(0, Math.round(num(s.traderCycle, 0)));
  s.traderStonesBought = Math.max(0, Math.min(10, Math.round(num(s.traderStonesBought, 0))));
  s.traderDealDate = cleanStr(s.traderDealDate, '');
  s.traderDealBought = !!s.traderDealBought;
  s.traderDealPinned = (s.traderDealPinned && typeof s.traderDealPinned==='object' && typeof s.traderDealPinned.date==='string' && s.traderDealPinned.deal && typeof s.traderDealPinned.deal==='object') ? s.traderDealPinned : null; /* v129.56.15 pinned deal */
  s.energyRefills = Math.max(0, Math.round(num(s.energyRefills, 0))); /* v129.22 — stored full-energy refills from trader deals */
  /* v112 — طريق العدم (the secret-faction trial chain): four persistent
     stage flags + the season the player last joined the void (one join
     per season). Old saves get a fresh, all-false path. */
  s.voidPath = (s.voidPath && typeof s.voidPath==='object') ? s.voidPath : {};
  s.voidPath.level10 = !!s.voidPath.level10;
  s.voidPath.blade = !!s.voidPath.blade;
  s.voidPath.pvp10 = !!s.voidPath.pvp10;
  s.voidPath.voidLord = !!s.voidPath.voidLord;
  s.voidJoinedSeason = Math.max(0, Math.round(num(s.voidJoinedSeason, 0)));
  /* v41 — new snapshot fields, all safely defaulted for old saves. */
  const wk41 = weekKey();
  s.tower = (s.tower && typeof s.tower==='object') ? s.tower : {};
  s.tower.week = cleanStr(s.tower.week, '');
  s.tower.cleared100Week = cleanStr(s.tower.cleared100Week, '');
  /* v121 (Batch 3, M-12) — progress persists across weeks now: only the
     week stamp rolls over. The old reset (floor → 1 every Monday) made
     floor 100 need ~14,000 ⚡ inside one week — impossible (max weekly
     regen is 5,040 ⚡ even with the tab open 24/7). Floor rewards are
     now once-ever per floor, not weekly; `best` still tracks the peak. */
  if(s.tower.week!==wk41){ s.tower.week = wk41; }
  s.tower.best = Math.max(0, Math.round(num(s.tower.best, 0)));
  s.tower.floor = Math.max(1, Math.min(100, Math.round(num(s.tower.floor, 1))));
  s.tower.bossHp = Math.max(0, Math.round(num(s.tower.bossHp, 0)));
  s.tower.bossMaxHp = Math.max(1, Math.round(num(s.tower.bossMaxHp, 1)));
  /* v121 (Batch 3, M-12) — HP growth +45 → +25 per floor: rescale the
     stored current-floor boss HP proportionally so partial damage is
     kept, never wiped. Guarded by towerV so it runs exactly once. */
  if(s.towerV!==121){
    const fl=Math.max(1, Math.min(100, Math.round(num(s.tower.floor, 1))));
    const tRatio=(150+fl*25)/(150+fl*45);
    if(num(s.tower.bossHp,0)>0) s.tower.bossHp=Math.max(0, Math.round(num(s.tower.bossHp,0)*tRatio));
    if(num(s.tower.bossMaxHp,0)>0) s.tower.bossMaxHp=Math.max(1, Math.round(num(s.tower.bossMaxHp,0)*tRatio));
    s.towerV=121;
  }
  s.dungeon = (s.dungeon && typeof s.dungeon==='object') ? s.dungeon : {};
  const today41 = todayStr();
  if(s.dungeon.date!==today41){ s.dungeon = { date:today41, rooms:0, entries:0, done:false, roomHp:0, roomMaxHp:0, trapRoom:null, extraEntries:0, extraDate:'', extra:false }; }
  s.dungeon.rooms = Math.max(0, Math.min(5, Math.round(num(s.dungeon.rooms, 0))));
  s.dungeon.entries = Math.max(0, Math.round(num(s.dungeon.entries, 0)));
  s.dungeon.extraEntries = Math.max(0, Math.min(1, Math.round(num(s.dungeon.extraEntries, 0))));
  s.dungeon.extraDate = cleanStr(s.dungeon.extraDate, '');
  s.dungeon.extra = !!s.dungeon.extra;
  s.dungeon.done = !!s.dungeon.done;
  s.dungeon.roomHp = Math.max(0, Math.round(num(s.dungeon.roomHp, 0)));
  s.dungeon.roomMaxHp = Math.max(0, Math.round(num(s.dungeon.roomMaxHp, 0)));
  /* v129.8 — trap room number (1–5) or null; the daily reset above clears it. */
  s.dungeon.trapRoom = num(s.dungeon.trapRoom, 0) >= 1 ? Math.max(1, Math.min(5, Math.round(num(s.dungeon.trapRoom, 0)))) : null;
  /* v129.53 dungeon redesign: pending loot pool + path effects */
  s.dungeon.lootGold = Math.max(0, Math.min(3000, Math.round(num(s.dungeon.lootGold, 0))));
  s.dungeon.lootStones = Math.max(0, Math.min(20, Math.round(num(s.dungeon.lootStones, 0))));
  s.dungeon.decision = !!s.dungeon.decision;
  s.dungeon.outcome = ['complete','fell','exit'].includes(s.dungeon.outcome) ? s.dungeon.outcome : (s.dungeon.done?'complete':'');
  s.dungeon.nextMult = Math.max(0.5, Math.min(2, num(s.dungeon.nextMult, 1) || 1));
  s.dungeon.lootMult = Math.max(0.5, Math.min(3, num(s.dungeon.lootMult, 1) || 1));
  s.dungeon.path = cleanStr(s.dungeon.path, '').slice(0, 20);
  s.nemesisMemory = (s.nemesisMemory && typeof s.nemesisMemory==='object') ? s.nemesisMemory : {};
  s.nemesisMemory.high = cleanStr(s.nemesisMemory.high, '');
  s.nemesisMemory.low = cleanStr(s.nemesisMemory.low, '');
  s.nemesisMemory.learned = cleanStr(s.nemesisMemory.learned, '');
  s.creatorStats = (s.creatorStats && typeof s.creatorStats==='object') ? s.creatorStats : {};
  s.creatorStats.signups = Math.max(0, Math.round(num(s.creatorStats.signups, 0)));
  s.creatorStats.earnedGold = Math.max(0, Math.round(num(s.creatorStats.earnedGold, 0)));
  s.creatorStats.earnedShards = Math.max(0, Math.round(num(s.creatorStats.earnedShards, 0)));
  s.friends = Array.isArray(s.friends) ? s.friends.filter(f=>f && typeof f==='object' && !isBad(f.code)) : [];
  /* v118 (Batch 1, H-14) — per-friend daily duel counts: keep only
     today's entries (count is capped at 3 in __challengeFriend). */
  s.friendDuelDay = (s.friendDuelDay && typeof s.friendDuelDay==='object') ? s.friendDuelDay : {};
  Object.keys(s.friendDuelDay).forEach(k=>{ const v=s.friendDuelDay[k]; if(!v || typeof v!=='object' || v.date!==todayStr()){ delete s.friendDuelDay[k]; return; } v.count=Math.max(0, Math.min(3, Math.round(num(v.count, 0)))); });
  s.seasonStory = (s.seasonStory && typeof s.seasonStory==='object') ? s.seasonStory : {};
  s.seasonStory.chapter = Math.max(0, Math.min(4, Math.round(num(s.seasonStory.chapter, 0))));
  s.seasonStory.done = Array.isArray(s.seasonStory.done) ? s.seasonStory.done.filter(x=>Number.isFinite(Number(x)) && Number(x)>=0 && Number(x)<4).map(x=>Math.round(Number(x))) : [];
  /* v118 (Batch 1, C-03) — story-boss HP persists per chapter (same
     tower pattern as the dungeon below). */
  s.seasonStory.bossHp = (s.seasonStory.bossHp && typeof s.seasonStory.bossHp==='object') ? s.seasonStory.bossHp : {};
  s.seasonStory.bossMaxHp = (s.seasonStory.bossMaxHp && typeof s.seasonStory.bossMaxHp==='object') ? s.seasonStory.bossMaxHp : {};
  Object.keys(s.seasonStory.bossHp).forEach(k=>{ const v=Math.max(0, Math.round(num(s.seasonStory.bossHp[k], 0))); if(v>0) s.seasonStory.bossHp[k]=v; else delete s.seasonStory.bossHp[k]; });
  Object.keys(s.seasonStory.bossMaxHp).forEach(k=>{ s.seasonStory.bossMaxHp[k]=Math.max(1, Math.round(num(s.seasonStory.bossMaxHp[k], 1))); });
  s.cosmetics = (s.cosmetics && typeof s.cosmetics==='object') ? s.cosmetics : {};
  s.cosmetics.frame = ['','gold','blood','neon'].includes(s.cosmetics.frame) ? s.cosmetics.frame : '';
  /* v109 — 'gold' + 'ninja' skins deleted (Mina: not variants of the
     faction hero); an equipped one sanitizes to '' (default skin). */
  s.cosmetics.skin = ['','faction-shadow','faction-tech','faction-blood','faction-void','faction-shadow-2','faction-shadow-3','faction-shadow-3-classic','faction-tech-2','faction-tech-3','faction-blood-2','faction-blood-3','faction-void-2','faction-void-3'].includes(s.cosmetics.skin) ? s.cosmetics.skin : '';
  /* v58 — a faction skin owned before a faction change is not usable by the new faction: unequip it (ownership stays; it can be re-equipped if the player returns to that faction). v60 — skin ids now carry a -2/-3 suffix, so compare only the faction part (slice(8).split('-')[0]). */
  if(s.cosmetics.skin && s.cosmetics.skin.indexOf('faction-')===0 && ['shadow','tech','blood','void'].includes(s.faction) && s.cosmetics.skin.slice(8).split('-')[0]!==s.faction) s.cosmetics.skin='';
  s.cosmetics.hideoutTheme = ['','gold','shadow'].includes(s.cosmetics.hideoutTheme) ? s.cosmetics.hideoutTheme : '';
  /* v109 — prune ownership of the two deleted skins (a deleted skin can
     never be bought/equipped again; the classic auto-grant below is
     unaffected). */
  s.cosmeticsOwned = Array.isArray(s.cosmeticsOwned) ? s.cosmeticsOwned.filter(x=>typeof x==='string' && !isBad(x) && x!=='skin-gold' && x!=='skin-ninja') : [];
  /* v109 — owners of faction-shadow-3 own the classic art too: v108
     replaced the original art with the 3D render, and the classic skin
     IS that original art — they bought it already, so it is granted
     free (no second charge). sanitizeState runs on every load, so the
     grant self-heals for old saves. */
  if(s.cosmeticsOwned.includes('skin-faction-shadow-3') && !s.cosmeticsOwned.includes('skin-faction-shadow-3-classic')) s.cosmeticsOwned.push('skin-faction-shadow-3-classic');
  s.pushEnabled = !!s.pushEnabled;
  s.marketCredits = Math.max(0, Math.round(num(s.marketCredits, 0)));
  s.raidContrib = (s.raidContrib && typeof s.raidContrib==='object') ? s.raidContrib : {};
  if(s.raidContrib.week!==wk41){ s.raidContrib = { week:wk41, dmg:0, hits:0, claimedWeek:cleanStr(s.raidContrib.claimedWeek, '') }; }
  s.raidContrib.dmg = Math.max(0, Math.round(num(s.raidContrib.dmg, 0)));
  s.raidContrib.hits = Math.max(0, Math.round(num(s.raidContrib.hits, 0)));
  s.raidContrib.claimedWeek = cleanStr(s.raidContrib.claimedWeek, '');
  /* v42 — bounties + district ownership, all safely defaulted for old saves. */
  s.bountiesLocal = Array.isArray(s.bountiesLocal) ? s.bountiesLocal.filter(b=>b && typeof b==='object' && !isBad(b.target)).map(b=>({ id:cleanStr(b.id, 'local-'+Date.now()), target:cleanStr(b.target, ''), amount:Math.max(100, Math.min(10000, Math.round(num(b.amount, 100)))), placer:cleanStr(b.placer, ''), mine:!!b.mine, status:['active','claimed','cancelled'].includes(b.status)?b.status:'active' })).filter(b=>b.status==='active') : [];
  s.districtOwned = (s.districtOwned && typeof s.districtOwned==='object') ? s.districtOwned : {};
  Object.keys(s.districtOwned).forEach(id=>{
    const o = s.districtOwned[id];
    if(!o || typeof o!=='object' || !D.districts.some(dd=>dd.id===id)){ delete s.districtOwned[id]; return; }
    s.districtOwned[id] = { ownerName:cleanStr(o.ownerName, s.name||'لاعب'), faction:D.factions.some(f=>f.id===o.faction)?o.faction:(s.faction||'shadow'), lastTax:cleanStr(o.lastTax, '') };
  });
  /* v42 — elections, tournament, spectate/bets, all safely defaulted for old saves. */
  const wk42 = weekKey();
  s.electionVote = (s.electionVote && typeof s.electionVote==='object') ? s.electionVote : {};
  s.electionVote.week = cleanStr(s.electionVote.week, '');
  s.electionVote.candidate = cleanStr(s.electionVote.candidate, '');
  s.leaderBonusWeek = cleanStr(s.leaderBonusWeek, '');
  s.deputyRewardWeek = cleanStr(s.deputyRewardWeek, '');
  if(!s.pendingGrant || typeof s.pendingGrant!=='object'){ s.pendingGrant=null; } else { s.pendingGrant.grantId = cleanStr(s.pendingGrant.grantId, ''); s.pendingGrant.amount = Math.max(0, Math.round(num(s.pendingGrant.amount, 0))); if(!s.pendingGrant.grantId || !s.pendingGrant.amount) s.pendingGrant = null; }
  s.pendingMarket = (s.pendingMarket && typeof s.pendingMarket==='object') ? s.pendingMarket : null;
  if(s.pendingMarket){
    s.pendingMarket.kind = cleanStr(s.pendingMarket.kind, '');
    s.pendingMarket.itemId = cleanStr(s.pendingMarket.itemId, '');
    s.pendingMarket.listingId = cleanStr(s.pendingMarket.listingId, '');
    s.pendingMarket.sellerId = cleanStr(s.pendingMarket.sellerId, '');
    s.pendingMarket.price = Math.max(0, Math.round(num(s.pendingMarket.price, 0)));
    s.pendingMarket.at = Math.max(0, Math.round(num(s.pendingMarket.at, 0)));
    if(!s.pendingMarket.kind || !s.pendingMarket.itemId) s.pendingMarket = null;
  }
  s.tournament = (s.tournament && typeof s.tournament==='object') ? s.tournament : {};
  if(s.tournament.week!==wk42){ s.tournament = { week:'', round:0, wins:0, lost:false, champion:false, realRoundPending:false }; }
  s.tournament.week = cleanStr(s.tournament.week, '');
  s.tournament.round = Math.max(0, Math.min(2, Math.round(num(s.tournament.round, 0))));
  s.tournament.wins = Math.max(0, Math.min(3, Math.round(num(s.tournament.wins, 0))));
  s.tournament.lost = !!s.tournament.lost;
  s.tournament.champion = !!s.tournament.champion;
  s.tournament.realRoundPending = !!s.tournament.realRoundPending;
  /* v63 — story first-read tracking, weekly tournament settlement, clan champion. */
  if(!s.readChapters || typeof s.readChapters!=='object') s.readChapters={};
  Object.keys(s.readChapters).forEach(k=>{ s.readChapters[k]=!!s.readChapters[k]; });
  s.tournamentWeek = cleanStr(s.tournamentWeek, '');
  if(!s.tournamentLast || typeof s.tournamentLast!=='object') s.tournamentLast=null;
  /* v129.28 — faction champion inherits the old clan counters so a
     claim already made this week never pays twice. */
  if(!s.factionWeekContrib || typeof s.factionWeekContrib!=='object') s.factionWeekContrib = (s.clanWeekContrib && typeof s.clanWeekContrib==='object') ? s.clanWeekContrib : {week:'', pts:0};
  s.factionWeekContrib.week = cleanStr(s.factionWeekContrib.week, '');
  s.factionWeekContrib.pts = Math.max(0, Math.round(num(s.factionWeekContrib.pts, 0)));
  s.factionChampionWeek = cleanStr(s.factionChampionWeek || s.clanChampionWeek, '');
  s.fundDonateDay = cleanStr(s.fundDonateDay || s.clanDonateDay, '');
  s.councilMigrationSeen = !!s.councilMigrationSeen;
  /* v129.6 (#9) — frozen raid-boss max HP for the current week (persisted,
     so a reload mid-week keeps the same max). */
  if(!s.raidMaxHp || typeof s.raidMaxHp!=='object') s.raidMaxHp={week:'', hp:0};
  s.raidMaxHp.week = cleanStr(s.raidMaxHp.week, '');
  s.raidMaxHp.hp = Math.max(0, Math.round(num(s.raidMaxHp.hp, 0)));
  /* v129.6 (#8) — pending fight rewards (Nemesis / friendly duel) whose
     tab closed mid-animation; applied once at boot, then cleared. */
  for(const k of ['nemesisPending','duelPending']){
    if(!s[k] || typeof s[k]!=='object'){ s[k]=null; continue; }
    s[k].gold = Math.max(0, Math.round(num(s[k].gold, 0)));
    s[k].shards = Math.max(0, Math.round(num(s[k].shards, 0)));
    s[k].xp = Math.max(0, Math.round(num(s[k].xp, 0)));
    s[k].win = !!s[k].win;
  }
  s.pendingBet = (s.pendingBet && typeof s.pendingBet==='object') ? s.pendingBet : null;
  if(s.pendingBet){
    s.pendingBet.amount = Math.max(0, Math.round(num(s.pendingBet.amount, 0)));
    s.pendingBet.at = Math.max(0, Math.round(num(s.pendingBet.at, 0)));
    s.pendingBet.betId = cleanStr(s.pendingBet.betId, '');
    if(!s.pendingBet.amount) s.pendingBet = null;
  }
  s.betsLocal = Array.isArray(s.betsLocal) ? s.betsLocal.filter(b=>b && typeof b==='object') : [];
  s.lastBetResult = (s.lastBetResult && typeof s.lastBetResult==='object') ? { amount:Math.max(0, Math.round(num(s.lastBetResult.amount, 0))), won:!!s.lastBetResult.won, payout:Math.max(0, Math.round(num(s.lastBetResult.payout, 0))), at:Math.max(0, Math.round(num(s.lastBetResult.at, 0))) } : null;
  /* v42 — Hall of Legends. (The 20v20 mega battle was removed in v86 —
     state.mega is kept only so old saves still sanitize.) */
  s.legendsBeaten = (s.legendsBeaten && typeof s.legendsBeaten==='object') ? s.legendsBeaten : {};
  Object.keys(s.legendsBeaten).forEach(k=>{ if(typeof s.legendsBeaten[k]!=='string') delete s.legendsBeaten[k]; });
  s.legendSavedSeason = Math.max(0, Math.round(num(s.legendSavedSeason, 0)));
  s.mega = (s.mega && typeof s.mega==='object') ? s.mega : {};
  const wk42mega = weekKey();
  s.mega.lastWin = (s.mega.lastWin && typeof s.mega.lastWin==='object') ? s.mega.lastWin : { won:false, week:'' };
  s.mega.lastWin.won = !!s.mega.lastWin.won;
  s.mega.lastWin.week = cleanStr(s.mega.lastWin.week, '');
  if(s.mega.week!==wk42mega){ s.mega = { week:wk42mega, enlisted:false, faction:cleanStr(s.mega.faction, ''), dmg:0, claimedWeek:cleanStr(s.mega.claimedWeek, ''), lastWin:s.mega.lastWin }; }
  s.mega.week = cleanStr(s.mega.week, wk42mega);
  s.mega.enlisted = !!s.mega.enlisted;
  s.mega.faction = cleanStr(s.mega.faction, '');
  s.mega.dmg = Math.max(0, Math.round(num(s.mega.dmg, 0)));
  s.mega.claimedWeek = cleanStr(s.mega.claimedWeek, '');
  /* v42 — personalized quests: claimed flags + daily PvP counter reset
     together when the day rolls over; daily war-gold counter carries its
     own date so a stale value can never leak into tomorrow's quest. */
  const today42 = todayStr();
  s.pquests = (s.pquests && typeof s.pquests==='object') ? s.pquests : {};
  if(s.pquests.date!==today42){ s.pquests = { date:today42, claimed:{} }; s.pqPvpWins = 0; }
  s.pquests.date = cleanStr(s.pquests.date, today42);
  s.pquests.claimed = (s.pquests.claimed && typeof s.pquests.claimed==='object') ? s.pquests.claimed : {};
  Object.keys(s.pquests.claimed).forEach(k=>{ s.pquests.claimed[k] = !!s.pquests.claimed[k]; });
  s.pqPvpWins = Math.max(0, Math.round(num(s.pqPvpWins, 0)));
  /* v69 — lifetime real-PvP record + Moon-boss flag (defaults for old saves). */
  s.realPvpWins = Math.max(0, Math.round(num(s.realPvpWins, 0)));
  s.realPvpLosses = Math.max(0, Math.round(num(s.realPvpLosses, 0)));
  s.moonBossBeatenEver = !!s.moonBossBeatenEver;
  /* v69 (playtest #2) — once-per-pack top-up claims, open matchmaking
     search timestamp, cached power (defaults for old saves). */
  s.topupPacksClaimed = Array.isArray(s.topupPacksClaimed) ? s.topupPacksClaimed.filter(x=>typeof x==='string') : [];
  s.pvpSearchAt = Math.max(0, Math.round(num(s.pvpSearchAt, 0)));
  /* v86 — the matchmaking queue is gone (Mina: «وحشة»): pvpSearchAt is
     kept only so old saves still sanitize; the boot hook zeroes it.
     boardChallenges tracks ranked board challenges per opponent per
     day: { playerId: { date, count } }, max 3/day each. */
  s.boardChallenges = (s.boardChallenges && typeof s.boardChallenges==='object') ? s.boardChallenges : {};
  Object.keys(s.boardChallenges).forEach(k=>{ const r=s.boardChallenges[k]; if(!r || typeof r!=='object'){ delete s.boardChallenges[k]; return; } r.date=cleanStr(r.date, ''); r.count=Math.max(0, Math.min(3, Math.round(num(r.count, 0)))); });
  /* v129.29 — revenge list: daily bonus cap + cleared names (72h TTL) */
  /* v129.30 — نصل الملك + الألقاب الحية: حالة الحامل في اللقطة (قوة
     النصل تظهر في حساب قوة الخصم)، وعدّادات أفعال الألقاب. */
  s.kingsBlade = (s.kingsBlade && typeof s.kingsBlade==='object' && ['shadow','tech','blood','void'].includes(s.kingsBlade.faction))
    ? { faction:s.kingsBlade.faction, since:Math.max(0, Math.round(num(s.kingsBlade.since, 0))) } : null;
  s.bladeShardDay = cleanStr(s.bladeShardDay, '');
  s.deedStats = (s.deedStats && typeof s.deedStats==='object') ? s.deedStats : {};
  ['leaderWins','bladeCaptures','revengeWins','upsetWins','donations'].forEach(k=>{
    s.deedStats[k] = Math.max(0, Math.round(num(s.deedStats[k], 0))); });
  s.revengeDay = cleanStr(s.revengeDay, '');
  s.revengeCount = Math.max(0, Math.min(3, Math.round(num(s.revengeCount, 0))));
  s.revengeCleared = (s.revengeCleared && typeof s.revengeCleared==='object') ? s.revengeCleared : {};
  Object.keys(s.revengeCleared).forEach(k=>{ const t=Math.max(0, Math.round(num(s.revengeCleared[k], 0))); if(!t || Date.now()-t > 72*60*60*1000) delete s.revengeCleared[k]; else s.revengeCleared[k]=t; });
  /* v87 — new-player journey: { step: 0–3, done }. step is re-derived
     from real progress (contractsDone / today's boss / weapon owned) by
     syncJourney, so a veteran can never be stuck behind a step they
     already did; done is the once-only reward gate. */
  s.newPlayerJourney = (s.newPlayerJourney && typeof s.newPlayerJourney==='object') ? s.newPlayerJourney : {};
  s.newPlayerJourney.step = Math.max(0, Math.min(3, Math.round(num(s.newPlayerJourney.step, 0))));
  s.newPlayerJourney.done = !!s.newPlayerJourney.done;
  if(Array.isArray(s.newPlayerJourney.steps)) s.newPlayerJourney.steps = s.newPlayerJourney.steps.slice(0,3).map(x=>!!x);
  s.boughtWeapon = !!s.boughtWeapon;
  s.powerCache = Math.max(0, Math.round(num(s.powerCache, 0)));
  s.pqWarToday = (s.pqWarToday && typeof s.pqWarToday==='object' && s.pqWarToday.date===today42) ? s.pqWarToday : { date:today42, amount:0 };
  s.pqWarToday.amount = Math.max(0, Math.round(num(s.pqWarToday.amount, 0)));
  /* v42 — the day's frozen personalized-quest ids (see generatePersonalQuests). */
  s.pqDay = (s.pqDay && typeof s.pqDay==='object' && s.pqDay.date===today42) ? s.pqDay : { date:today42, ids:[] };
  s.pqDay.date = cleanStr(s.pqDay.date, today42);
  s.pqDay.ids = Array.isArray(s.pqDay.ids) ? s.pqDay.ids.filter(id=>typeof id==='string') : [];
  /* v112 — catch-up: a stage whose trigger is already met (level, blade,
     PvP wins) completes on load, with its cryptic hint (once ever).
     v113 hotfix — the catch-up must NEVER block login: if anything in the
     void-path check throws, login continues without the catch-up. */
  try{ checkVoidPath(s); }catch(e){}
  return s;
}
/* Image helper: every item/avatar/faction has a real 3D image in assets/.
   img = file stem; try .webp, then .png. No emoji placeholder for items. */
/* v39 — images must NEVER silently vanish. The old onerror chain tried
   a .png that does not exist anywhere, then display:none — so one
   transient failure on slow 4G hid the image for good (Mina: "كل صور
   فى لعبة مش ظاهرة", 2026-12-02 20:40 EET; server-side all 62 assets
   return HTTP 200 on both hosts, so the failure was client-side).
   Now: retry the webp once (cache-busted), and if it still fails show
   a placeholder box with an emoji instead of hiding. Also dropped
   loading="lazy": on slow networks below-the-fold market/hideout
   images looked permanently missing; eager loading lets them arrive. */
function imgTag(stem, cls, alt){
  if(!stem) return '';
  return '<img class="'+(cls||'item-img')+'" src="assets/'+stem+'.webp" alt="'+(alt||'')+'" decoding="async" loading="lazy" onerror="window.__imgRetry(this,\''+stem+'\')">'; /* v129.17 (playtest #5) — lazy: off-screen card images no longer block the list (market 120 weapons, companions, hideout); in-viewport images still load immediately. */
}
window.__imgRetry = (el, stem)=>{
  if(!el.dataset.retried){ el.dataset.retried='1'; el.style.visibility='hidden'; el.onload=()=>{ el.style.visibility=''; }; setTimeout(()=>{ el.src='assets/'+stem+'.webp?r=1'; }, 600); return; } /* v129.56.15 no broken-image X while retrying */
  const em = stem.indexOf('gl')===0?''+ic('gloves')+'':stem.indexOf('bt')===0?''+ic('boots')+'':stem.indexOf('hm')===0?''+ic('helmet')+'':stem.indexOf('ck')===0?''+ic('coat')+'':/^cp/.test(stem)?''+ic('paw')+'':stem==='war-helmet'?''+ICONS.medal+'':/^w|^p/.test(stem)?''+ic('swords')+'':stem.indexOf('av')===0?''+ic('person')+'':/^a/.test(stem)?''+ic('shield')+'':/^r/.test(stem)?''+ic('crystalball')+'':/^g/.test(stem)?''+ic('wrench')+'':/^c/.test(stem)?''+ic('hammer')+'':stem.indexOf('hideout')===0?''+ic('castle')+'':stem.indexOf('faction')===0?''+ic('swords')+'':stem==='trader'?''+ic('mage')+'':stem==='moon-boss'?''+ic('moonfull')+'':stem==='boss-cardinal'?''+ic('church')+'':stem==='event-frost-king'?''+ic('snowflake')+'':stem.indexOf('shard')===0?''+ic('crystalball')+'':stem.indexOf('energy')===0?ENERGY_FALLBACK_SVG:stem.indexOf('stone')===0?''+ICONS.stone+'':(stem.indexOf('swords')===0||stem==='ic-arena-hero')?''+ICONS.swords+'':stem.indexOf('transform')===0?''+ic('crystalball')+'':''+ic('dagger')+''; /* v129.10 — a failed Frost King image falls back to the ice-blue snowflake icon */
  const ph = document.createElement('div');
  ph.className = (el.className||'item-img') + ' img-fallback';
  ph.innerHTML = em;
  el.replaceWith(ph);
};
function avatarImg(av){ return av && av.img ? imgTag(av.img,'avatar-img',av.name) : ic('moonnew'); }
function findItem(id){ return D.findItem(id); }
function allWeapons(){ return D.weapons; }

function defaultState(name, faction){
  return { name, faction, level:1, xp:0, gold:500, shards:20, energy:45, maxEnergy:45, /* v129.52 born at calcMaxEnergy L1 (20+3+20+2 altar), no 20->45 jump */ health:100, maxHealth:100,
    stats:{ attack:5, defense:5, speed:5, crit:5, stamina:5 }, inventory:[], equipped:{ weapon:null, armor:null, gloves:null, boots:null, helmet:null } /* v129.26 — 5 slots */,
    scrap:0, companions:[], activeCompanion:null, companionLevels:{},
    hideout:{ vault:1, security:1, altar:1, theme:'قمري بنفسجي', boosts:{ gold:0, xp:0, train:0 }, mineAt:0, vaultAt:0, roomsMigrated:true, rooms:{ vault:1, den:0, forge:0, watch:1, nemesis:0, moon:1, library:0, sanctum:0 }, building:null },
    vipUntil:0, passPremium:false, passXp:0,
    factionCard:0, nameCard:0, nameChangesThisSeason:0, factionChangesThisSeason:0, freeNameChangeUsed:false,
    elo:1000, wins:0, losses:0, streak:0, warPoints:0, seasonPoints:0, tournamentPoints:0,
    guild:null, guildId:null, warTab:'city', lbTab:'players', questTab:'today', charTab:'hero', titles:[], activeTitle:'',
    quests:{}, achievements:{}, loginStreak:1, lastLogin:Date.now(), giftCodes:[], inviteCode:'NF-'+Math.random().toString(36).slice(2,7).toUpperCase(),
    inviteRedeemed:false, legacy:0, king:false, season:742,
    nemesis:null, nemesisFightDate:'', voidPath:{level10:false,blade:false,pvp10:false,voidLord:false}, voidJoinedSeason:0, legendQuests:{}, legendClaimed:{}, merchantBought:[], traderDay:0, traderBought:[], traderCycle:0, traderStonesBought:0, traderDealDate:'', traderDealBought:false, traderDealPinned:null, energyRefills:0, flashClaimedCycle:-1, wheelDate:'', wheelLastPrize:{date:'',text:''}, starterClaimed:false, firstTopupClaimed:false,
    contractsDone:0, raidWins:0, contractsWeek:0, raidWinsWeek:0, guildDonated:0, guildPoints:0, enhance:{}, activeContract:null, skillCooldownAt:0, skillActive:false, passClaimed:[], weeklyClaimed:{},
    questDate:'', questWeek:'', dailyClaimed:{}, goldToday:{ date:'', amount:0 }, potionEnergyDay:{ date:'', count:0 }, goldWeek:{ week:'', amount:0 }, weeklyBossHits:0, weeklyBoss:{ hp:8500, maxHp:8500, week:'' },
    /* v129.10 — Frost Week event state (season 742; key mismatch resets it — see sanitizeState). */
    eventFrost:{ key:'frost-742', hits:0, novaCount:0, bossHp:0, bossMaxHp:0, killed:false, contracts:0, pvpWins:0, bossHits:0, claimed:{}, tierQualified:false, tierClaimed:{}, lastSeenTierDeath:0, tokens:0, tokensEarned:0, totalDamage:0, daily:{ date:'', prog:{}, claimed:{} }, shopBought:{}, lbClaimed:false, lbSeeded:true, v2:true, bossCache:{}, tokensConverted:false }, /* v129.18 — shared-boss fields */
    dailyGiftDate:'', dailyGiftCount:0, loginReward:{ lastDate:'', streak:0, day:0 }, boss:{ date:'', hp:0, maxHp:1, done:false }, activity:[],
    /* v41 — new snapshot fields (all defaulted in sanitizeState too). */
    tower:{ week:'', best:0, floor:1, bossHp:0, bossMaxHp:1, cleared100Week:'' },
    dungeon:{ date:'', rooms:0, entries:0, done:false, roomHp:0, roomMaxHp:0, extraEntries:0, extraDate:'', extra:false },
    nemesisMemory:{ high:'', low:'', learned:'' },
    creatorStats:{ signups:0, earnedGold:0, earnedShards:0 },
    friends:[], friendDuelDay:{}, seasonStory:{ chapter:0, done:[], bossHp:{}, bossMaxHp:{} },
    cosmetics:{ frame:'', skin:'', hideoutTheme:'' }, cosmeticsOwned:[],
    pushEnabled:false, marketCredits:0, raidContrib:{ week:'', dmg:0, hits:0, claimedWeek:'' },
    /* v42 — bounties + district ownership. */
    bountiesLocal:[], districtOwned:{},
    /* v42 — elections, tournament, spectate/bets (all defaulted in sanitizeState too). */
    electionVote:{ week:'', candidate:'' }, leaderBonusWeek:'', deputyRewardWeek:'',
    tournament:{ week:'', round:0, wins:0, lost:false, champion:false, realRoundPending:false },
    /* v63 — story first-read tracking, weekly tournament settlement, clan champion. */
    readChapters:{}, tournamentWeek:'', tournamentLast:null,
    factionWeekContrib:{week:'', pts:0}, factionChampionWeek:'', fundDonateDay:'', clanMemorial:'', councilMigrationSeen:false,
    revengeDay:'', revengeCount:0, revengeCleared:{}, /* v129.29 قائمة الثأر */
    kingsBlade:null, bladeShardDay:'', deedStats:{ leaderWins:0, bladeCaptures:0, revengeWins:0, upsetWins:0, donations:0 }, /* v129.30 نصل الملك + الألقاب الحية */
    raidMaxHp:{week:'', hp:0}, nemesisPending:null, duelPending:null, pendingGrant:null,
    pendingBet:null, pendingMarket:null, betsLocal:[], lastBetResult:null,
    /* v42 — Hall of Legends. (The 20v20 mega battle was removed in v86 —
       state.mega is kept only so old saves still sanitize.) */
    legendsBeaten:{}, legendSavedSeason:0,
    mega:{ week:'', enlisted:false, faction:'', dmg:0, claimedWeek:'', lastWin:{ won:false, week:'' } },
    /* v42 — personalized quests + named legendary weapon (sanitized below). */
    pquests:{ date:'', claimed:{} },
    pqDay:{ date:'', ids:[] },
    pqPvpWins:0,
    /* v69 — LIFETIME real-PvP record (pqPvpWins resets daily for the
       personal quest, so it cannot be the lifetime counter) + the
       Moon-boss flag that earns the «المنقذ» title. */
    realPvpWins:0, realPvpLosses:0, moonBossBeatenEver:false,
    /* v69 (playtest #2) — simulated top-up packs claimed once per pack
       (pack ids), an open matchmaking search (ms timestamp, refunded on
       boot if abandoned), and a cached calcPower for other screens. */
    topupPacksClaimed:[], pvpSearchAt:0, powerCache:0, boardChallenges:{}, warDeclaredUntil:0, warDeclaredWeek:'',
    /* v87 — new-player journey (3 steps) + market weapon purchase flag. */
    newPlayerJourney:{ step:0, done:false }, boughtWeapon:false,
    pqWarToday:{ date:'', amount:0 },
    /* v97 — animated combat scenes (toggle in Settings; default on). */
    battleAnim:true, sound:true, /* v129.56.9 */
    /* v128 — potions: one timed buff per category { id, until }. */
    potions:{},
  };
}
/* v78 — enhancement bonus: each +1 level adds +1 effective power
   (max +5 → +5; was +2/level → +10 before v129.17). ONE pair of helpers used by every player-facing
   power formula and display, so enhancing an item visibly raises
   stats, the 🔥 power number and combat power together. Shop/market
   catalog cards keep showing base power; sell values are unchanged.
   v129.17 (E-2) — the rung cap: an item's enhanced power can never
   exceed the next market-ladder weapon power above its base power, so
   Enhance can no longer bypass the ladder (a full set used to give +80
   for 24,000 gold — 300 gold/power vs the next weapon step's 25,000 at
   L20 / 112,500 at L50; now a p42 weapon enhances at most to p43, the
   L21 weapon). maxEnhLevelFor() is the single cap every caller uses:
   the player-level cap AND the rung cap, whichever is lower. */
/* v116 — enhBonus/effPower take an optional state object (default: the live
   global state) so a saved snapshot can be scored with the exact same
   derivation as the live player. All existing callers pass nothing. */
let _ladderRungs=null;
/* v129.26 — enhance cap mirrors the item's OWN category ladder (spec
   §5.3): next rung = next power in the same category + currency, so a
   gear piece can never enhance past the next piece of its own ladder
   (weapons keep their exact old behaviour). Crafted/exclusive pieces
   cap against their slot category's gold ladder. */
function itemCategoryList(it){ if(!it) return D.weapons||[]; if(it.slot){ const bySlot={weapon:D.weapons,armor:D.armors,gloves:D.gloves,boots:D.boots,helmet:D.helmets}; if(bySlot[it.slot]) return bySlot[it.slot]; } return [D.weapons,D.armors,D.gloves,D.boots,D.helmets].find(list=>(list||[]).some(x=>x.id===it.id)) || D.weapons || []; }
function ladderRungPowers(it){ const list=itemCategoryList(it); const cur=(it&&(it.kind==='shard'||(it.kind==='trader'&&it.cur==='shard')))?'shard':'gold'; const ps={}; (list||[]).forEach(w=>{ const wk=(w.kind==='shard'||(w.kind==='trader'&&w.cur==='shard'))?'shard':'gold'; if(wk===cur) ps[Math.max(0, Math.round(num(w.power,0)))]=1; }); return Object.keys(ps).map(Number).sort((a,b)=>a-b); }
function nextLadderPowerAbove(p, it){ const ps=ladderRungPowers(it); for(let i=0;i<ps.length;i++){ if(ps[i]>p) return ps[i]; } return Infinity; }
function maxEnhLevelFor(it, s){ if(!it) return 0; s=(s&&typeof s==='object')?s:state; const lvlCap=maxEnhLevel(s?s.level:1); const p=Math.max(0, Math.round(num(it.power,0))); const nxt=nextLadderPowerAbove(p, it); if(!isFinite(nxt)) return lvlCap; return Math.max(0, Math.min(lvlCap, nxt-p)); }
function enhBonus(it, s){ if(!it) return 0; s = (s && typeof s==='object') ? s : state; return Math.max(0, Math.min(maxEnhLevelFor(it, s), Math.round(num((s.enhance||{})[it.id], 0)))); }
function effPower(it, s){ if(!it) return 0; return Math.max(0, Math.round(num(it.power,0))) + enhBonus(it, s); }
/* v129.30 — قوة نصل الملك: سلاح سلم الذهب عند مستوى الحامل +15%.
   معرّفة هنا قبل gearBonus حتى يعمل حساب القوة في كل السياقات. */
function ladderWeaponPower(level){
  const lvl = Math.max(1, Math.min(100, Math.round(num(level, 1))));
  let best = 0;
  (D.weapons||[]).forEach(w=>{
    if(w.kind!=='gold' || !w.minLevel) return;
    if(w.minLevel<=lvl) best = Math.max(best, Math.max(0, Math.round(num(w.power, 0))));
  });
  return best || 21; /* مستوى 1–4: أول سلم صريح (L5 قوة 21) */
}
function bladePowerForLevel(level){ return Math.ceil(ladderWeaponPower(level)*1.15); }
function weaponEffPower(w, s){
  s = (s && typeof s==='object') ? s : state;
  let p = effPower(w, s);
  if(s && s.kingsBlade) p = Math.max(p, bladePowerForLevel(s.level));
  return p;
}

/* v119 (Batch 2, H-18) — ONE power formula: totalPower now IS calcPowerFor,
   the same derivation as the top-bar 🔥 number, the Arena board and the
   v115 PvP roll. Before this, damage used totalPower (fresh L1: 15) while
   every display used calcPower (fresh L1: 116) — two different "power"
   numbers for the same character. All hit damage and every boss HP
   formula are rescaled ×4 with it (see the rescale table in
   v119-summary.md); hits-to-kill stay within ±1–2 for the solo content. */
function totalPower(){ return calcPowerFor(state); }
function gainXp(n, exact){ /* v119 (M-07) — xpGainFor shared with previewXp; v129.56.10 exact=true grants the locked total as-is (contract accepted earlier). */ const applied=exact?Math.max(0,Math.round(num(n,0))):xpGainFor(n); state.xp += applied; const beforeLvl=Math.max(1, Math.round(num(state.level, 1))); let need = xpNeedFor(state.level); let leveled=false; while(state.xp>=need){ state.level++; leveled=true; state.xp-=need; need = xpNeedFor(state.level); } if(leveled){ /* v129.16 — level-up reward at EVERY level (Mina 2026-12-10 19:58): 100×level gold + 2 shards per level gained, auto-granted once per level (lvlRewardUpTo marker — sanitizeState inits it to the current level, so existing players get nothing retroactive). Total L1→L100: 504,900 gold + 198 shards — modest vs contract income (~11–25 days of active gold income spread over the whole journey). The grant rides the level transition itself, so it can never double-claim: the level only ever moves forward and the marker only moves forward with it. */ const upTo=Math.max(0, Math.round(num(state.lvlRewardUpTo, 0))); const start=Math.max(beforeLvl, upTo); let rg=0, rs=0; for(let L=start+1; L<=state.level; L++){ rg+=100*L; rs+=2; } let lvlTotal=rg; if(rg>0||rs>0){ state.gold=Math.max(0, Math.round(num(state.gold, 0)))+rg; const lvlBonus=trackGold(rg); lvlTotal=rg+lvlBonus; /* v129.17 (E-7) — level-reward gold now counts toward daily q4 (5,000 gold) and weekly wq3 via trackGold, like every other gold gain; the companion bonus lands on top like everywhere else. */ state.shards=Math.max(0, Math.round(num(state.shards, 0)))+rs; state.lvlRewardUpTo=state.level; if(typeof logActivity==='function') logActivity('مكافأة المستوى '+state.level+' +'+lvlTotal+' ذهب، +'+rs+' شظايا'); } if(typeof SYSTEM_GATES!=='undefined')Object.keys(SYSTEM_GATES).forEach(k=>{ const g=SYSTEM_GATES[k]; if(beforeLvl<g.lvl && state.level>=g.lvl) setTimeout(()=>toast('فتح نظام جديد: '+g.name+'!'),600); }); __lvlNote='مستوى جديد '+state.level+(rg>0?' ومكافأته +'+lvlTotal+' ذهب، +'+rs+' شظايا':''); if(typeof __lvlGrant!=='undefined') __lvlGrant={gold:lvlTotal,shards:rs,level:state.level}; if(!battleToastBuffer && !(typeof __suppressLvlToast!=='undefined' && __suppressLvlToast)) toast('مستوى جديد! أنت الآن مستوى '+state.level+' — خبرة '+Math.max(0,Math.round(num(state.xp,0)))+'/'+xpNeedFor(state.level)+(rg>0?' — مكافأة المستوى: +'+lvlTotal+' ذهب، +'+rs+' شظايا':'')); /* v129.38 — toast xp/need from same xpNeedFor as header */ /* v73 — a level-up refills energy to full (the classic mobile-RPG trick: levels slow down, so it costs nothing long-term, and a new player stops hitting an empty bar after 4 actions). Max is recomputed first, since it grows with level. */ if(typeof refreshMaxEnergy==='function') refreshMaxEnergy(); state.energy = Math.max(1, Math.round(num(state.maxEnergy, 20))); state.health = Math.max(1, Math.round(num(state.maxHealth, 100))); /* fix pass 2 — level-up heals HP fully, like energy */ } checkVoidPath(); if(state.level>=2 && !state.founderChecked && typeof checkFounder==='function') setTimeout(()=>checkFounder(),800); return applied; } /* v129.52 founder at L2 */
/* v73 — one place that awards Battle Pass XP. The Top-up card promises
   XP from contracts, raids, challenges and the boss, but only contracts
   and boss kills ever awarded it — raids and daily-quest claims gave 0,
   so the bar sat at 0/100 after a full day of play. */
function awardPassXp(n){ if(!state) return; if(state.passSeason!==currentSeason()){ state.passSeason=currentSeason(); state.passXp=0; state.passClaimed=[]; state.passPaidClaimed=[]; state.passPremium=false; } /* v129.54 season reset */ state.passXp = Math.max(0, Math.round(num(state.passXp, 0))) + Math.max(0, Math.round(num(n, 0))); }
/* Earned Legacy gold bonus (+5% per past legacy) — system removed 2026-12-12, but an already-earned bonus is kept, not stripped. */
function legacyMult(){ return 1; } /* v129.47: Legacy removed — snapshot legacy no longer mints */
/* Crit + combo (deterministic rules, random roll like the rest of combat):
   crit chance = 5% + stats.crit; crit => reward x1.5. Combo: streak>=3 => x1.5 extra, total capped at x2. */
function combatBonus(base){
  const critChance = 5 + Math.max(0, Math.round(num(state.stats&&state.stats.crit, 5))) + compCritBonus();
  const crit = Math.random()*100 < critChance;
  const combo = Math.max(0, Math.round(num(state.streak, 0)))>=3;
  let mult = 1; if(crit) mult*=1.5; if(combo) mult*=1.5; if(mult>2) mult=2;
  return { total: Math.round(base*mult), crit, combo, mult };
}
/* Legend-chain stage check (live from state). */
function legendStageDone(chainId, idx, st){
  /* v113 hotfix — the stage check used to read the GLOBAL state, but
     sanitizeState calls checkVoidPath(s) during login while the global
     state is still null, so every login threw "Cannot read properties of
     null (reading 'nemesis')" and loadProfile reported "server
     unavailable". The state to check is now passed in (falls back to the
     global when callers run in-game with state assigned). */
  const S = st || state; if(!S) return false;
  const c = (D.legendChains||[]).find(x=>x.id===chainId); if(!c) return false;
  const key = c.stages[idx].key;
  if(key==='nemesis') return (S.nemesis?Math.max(0, Math.round(num(S.nemesis.defeats, 0))):0)>=1;
  if(key==='raids3') return Math.max(0, Math.round(num(S.raidWins, 0)))>=3;
  if(key==='level8') return Math.max(1, Math.round(num(S.level, 1)))>=8;
  if(key==='contracts10') return Math.max(0, Math.round(num(S.contractsDone, 0)))>=10;
  if(key==='pvp5') return Math.max(0, Math.round(num(S.realPvpWins, 0)))>=5;
  if(key==='level10') return Math.max(1, Math.round(num(S.level, 1)))>=10;
  return false;
}
function legendDoneCount(chainId, st){ const c=(D.legendChains||[]).find(x=>x.id===chainId); if(!c) return 0; let n=0; for(let i=0;i<c.stages.length;i++) if(legendStageDone(chainId,i,st)) n++; return n; }
/* Achievement condition (live from state). */
function achievementMet(id){
  switch(id){
    case 'first-win': return Math.max(0, Math.round(num(state.wins, 0)))>=1 || Math.max(0, Math.round(num(state.raidWins, 0)))>=1;
    case 'level-5': return Math.max(1, Math.round(num(state.level, 1)))>=5;
    case 'level-10': return Math.max(1, Math.round(num(state.level, 1)))>=10;
    case 'contracts-10': return Math.max(0, Math.round(num(state.contractsDone, 0)))>=10;
    case 'first-raid': return Math.max(0, Math.round(num(state.raidWins, 0)))>=1;
    case 'first-pvp': return Math.max(0, Math.round(num(state.realPvpWins, 0)))>=1;
    case 'moon-savior': return !!state.moonBossBeatenEver;
    case 'first-clan': return !!(state.electionVote && state.electionVote.candidate); /* v129.28 — «صوت الفصيل» */
    case 'war-1000': return Math.max(0, Math.round(num(state.warPoints, 0)))>=1000;
    case 'companion': return (state.companions||[]).length>=1;
    case 'premium-weapon': return (state.inventory||[]).some(x=>['p1','p2','p3','p4'].includes(x));
    case 'level-25': return state.level>=25;
    case 'level-50': return state.level>=50;
    case 'contracts-100': return Math.max(0,Math.round(num(state.contractsDone,0)))>=100;
    case 'pvp-25': return Math.max(0,Math.round(num(state.realPvpWins,0)))>=25;
    case 'tower-50': return Math.max(0,Math.round(num((state.tower||{}).best,0)))>=50;
    default: return false;
  }
}
/* v129.38 — real achievement progress from player state (tester residual:
   achievements were a text wall with no progress). cur is capped at
   target for display; met logic stays in achievementMet above. */
function achievementProgress(id){
  const n=v=>Math.max(0, Math.round(num(v, 0)));
  switch(id){
    case 'first-win': return { cur:Math.min(1, Math.max(n(state.wins), n(state.raidWins))), target:1 };
    case 'level-5': return { cur:Math.min(5, Math.max(1, n(state.level))), target:5 };
    case 'level-10': return { cur:Math.min(10, Math.max(1, n(state.level))), target:10 };
    case 'contracts-10': return { cur:Math.min(10, n(state.contractsDone)), target:10 };
    case 'first-raid': return { cur:Math.min(1, n(state.raidWins)), target:1 };
    case 'first-pvp': return { cur:Math.min(1, n(state.realPvpWins)), target:1 };
    case 'moon-savior': return { cur:state.moonBossBeatenEver?1:0, target:1 };
    case 'first-clan': return { cur:(state.electionVote && state.electionVote.candidate)?1:0, target:1 };
    case 'war-1000': return { cur:Math.min(1000, n(state.warPoints)), target:1000 };
    case 'companion': return { cur:Math.min(1, (state.companions||[]).length), target:1 };
    case 'premium-weapon': return { cur:(state.inventory||[]).some(x=>['p1','p2','p3','p4'].includes(x))?1:0, target:1 };
    case 'level-25': return { cur:Math.min(25,state.level), target:25 };
    case 'level-50': return { cur:Math.min(50,state.level), target:50 };
    case 'contracts-100': return { cur:Math.min(100,n(state.contractsDone)), target:100 };
    case 'pvp-25': return { cur:Math.min(25,n(state.realPvpWins)), target:25 };
    case 'tower-50': return { cur:Math.min(50,n((state.tower||{}).best)), target:50 };
    default: return { cur:0, target:1 };
  }
}
function progressBarHtml(cur, target, label){
  const t=Math.max(1, Math.round(num(target, 1)));
  const c=Math.max(0, Math.min(t, Math.round(num(cur, 0))));
  const pct=Math.round((c/t)*100);
  return `<div class="quest-bar" role="progressbar" aria-valuenow="${c}" aria-valuemin="0" aria-valuemax="${t}" aria-label="${label||'التقدم'}"><i class="${c>=t?'done':''}" style="width:${pct}%"></i></div><p class="quest-meta">${label?label+' · ':''}${c.toLocaleString('en-US')}/${t.toLocaleString('en-US')}</p>`;
}
function weeklyProgress(id){
  if(id==='wq1') return Math.max(0, Math.round(num(state.contractsWeek, 0))); /* v129 (audit N3) — weekly counter, not the lifetime contractsDone. */
  if(id==='wq2') return Math.max(0, Math.round(num(state.raidWinsWeek, 0))); /* v129 (audit N3) — weekly counter, not the lifetime raidWins. */
  if(id==='wq3') return Math.max(0, Math.round(num(state.goldWeek && state.goldWeek.amount, 0)));
  if(id==='wq4') return Math.max(0, Math.round(num(state.weeklyBossHits, 0)));
  return 0;
}
/* ---------- v42 — personalized quests + named legendary weapon ---------- */
/* Small deterministic hash (day + player name -> stable order all day). */
function pqHash(str){ let h=0; for(let i=0;i<str.length;i++){ h=((h*31)+str.charCodeAt(i))|0; } return Math.abs(h); }
/* Daily war-points counter for the personalized "اجمع 50 نقطة حرب" quest.
   Called wherever war points are granted by combat (raid / rival raid /
   real PvP win). Donations do NOT count — combat only. */
function trackWarToday(n){
  if(!state || !(n>0)) return;
  const t=todayStr();
  if(!state.pqWarToday || state.pqWarToday.date!==t) state.pqWarToday={ date:t, amount:0 };
  state.pqWarToday.amount=Math.max(0, Math.round(num(state.pqWarToday.amount, 0)))+Math.round(n);
}
function pqWarTodayAmount(){
  const t=todayStr();
  if(!state.pqWarToday || state.pqWarToday.date!==t) return 0;
  return Math.max(0, Math.round(num(state.pqWarToday.amount, 0)));
}
function pqGoldTodayAmount(){
  const t=todayStr();
  if(!state.goldToday || state.goldToday.date!==t) return 0;
  return Math.max(0, Math.round(num(state.goldToday.amount, 0)));
}
/* Personalized quests: 3 per day, generated from the player's own stats
   and history. Deterministic per day (seed = todayStr() + player name).
   Progress is computed LIVE from state (like weeklyProgress()), never
   stored — only the claimed flags live in state.pquests.claimed. */
/* Personalized quests: 3 per day, generated from the player's own stats
   and history. Progress is computed LIVE from state (like weeklyProgress()),
   never stored — only the claimed flags live in state.pquests.claimed.
   v42 integrator fix — the day's 3 quest ids are frozen in state.pqDay
   on first generation: before this, the list was re-derived from live
   state on every render, so a quest VANISHED the moment the player
   completed it (win a PvP match -> wins>0 -> pq-pvp drops out of the
   pool; recruit a companion -> pq-companion drops out) and its reward
   could never be claimed. Now the list is stable all day; only the
   progress numbers move. */
function personalQuestDefs(){
  const t=statTotals();
  const statNames={ attack:'الهجوم', defense:'الدفاع', speed:'الرشاقة', stamina:'التحمّل', crit:'الحرجة' };
  const keys=['attack','defense','speed','crit','stamina'];
  let weakest='attack';
  keys.forEach(k=>{ if(t[k]<t[weakest]) weakest=k; });
  const towerBest=Math.max(0, Math.round(num((state.tower||{}).best, 0)));
  /* Each gap quest carries inPool: true only while the gap is real.
     inPool is consulted ONLY on the day's first generation (see below);
     the stored ids keep a quest visible all day even after its gap closes. */
  const gaps=[
    { id:'pq-train-'+weakest, name:'درّب '+statNames[weakest]+' — 5 تدريبات اليوم', target:5, prog:()=>Math.max(0, Math.round(num(state.quests.q3, 0))), reward:{ gold:200, shards:0 }, inPool:true } /* v129.53 was identical to daily q3 */,
    { id:'pq-raid2', name:'اضرب زعيم الغارة أو الكاردينال 10 ضربات اليوم', target:10, prog:()=>Math.max(0, Math.round(num(state.quests.q2, 0))), reward:{ gold:250, shards:0 }, inPool:Math.max(0, Math.round(num(state.raidWins, 0)))<3 } /* v129.53 was identical to daily q2 */,
    { id:'pq-pvp', name:'اربح مبارزة حقيقية واحدة', target:1, prog:()=>Math.max(0, Math.round(num(state.pqPvpWins, 0))), reward:{ gold:0, shards:5 }, inPool:Math.max(0, Math.round(num(state.wins, 0)))===0 },
    { id:'pq-war', name:'اجمع 50 نقطة حرب اليوم', target:50, prog:()=>pqWarTodayAmount(), reward:{ gold:200, shards:0 }, inPool:Math.max(0, Math.round(num(state.warPoints, 0)))<100 },
    { id:'pq-tower', name:'اصعد إلى الطابق 5 في برج الظل', target:5, prog:()=>Math.max(0, Math.round(num((state.tower||{}).best, 0))), reward:{ gold:0, shards:5 }, inPool:towerBest<5 },
    { id:'pq-companion', name:'جنّد مرافقاً', target:1, prog:()=>(state.companions||[]).length>=1?1:0, reward:{ gold:100, shards:0 }, inPool:(state.companions||[]).length===0 },
    { id:'pq-friend', name:'أضف صديقاً واحداً', target:1, prog:()=>(state.friends||[]).length>=1?1:0, reward:{ gold:100, shards:0 }, inPool:(state.friends||[]).length===0 },
    { id:'pq-gold', name:'اكسب 400 ذهب اليوم', target:400, prog:()=>pqGoldTodayAmount(), reward:{ gold:0, shards:3 }, inPool:Math.max(0, Math.round(num(state.gold, 0)))<1000 },
    { id:'pq-dungeon', name:'طهّر غرفة في الزنزانة اليومية', target:1, prog:()=>Math.max(0, Math.round(num((state.dungeon||{}).rooms, 0))), reward:{ gold:100, shards:0 }, inPool:!(state.dungeon||{}).done },
  ];
  const generics=[
    { id:'pq-contracts4', name:'أكمل 4 عقود اليوم', target:4, prog:()=>Math.max(0, Math.round(num(state.quests.q1, 0))), reward:{ gold:220, shards:0 } } /* v129.53 was identical to daily q1 (double claim) */,
    { id:'pq-train6', name:'درّب 6 مرات اليوم', target:6, prog:()=>Math.max(0, Math.round(num(state.quests.q3, 0))), reward:{ gold:180, shards:0 } } /* v129.53 was identical to daily q3 */,
    { id:'pq-gold2', name:'اكسب 400 ذهب', target:400, prog:()=>pqGoldTodayAmount(), reward:{ gold:0, shards:2 } },
  ];
  return { gaps, generics };
}
function generatePersonalQuests(){
  const defs = personalQuestDefs();
  const byId = {};
  defs.gaps.concat(defs.generics).forEach(q=>{ byId[q.id]=q; });
  const today = todayStr();
  /* Stable all day: reuse the ids frozen at first generation. A stored
     train id (pq-train-<stat>) maps to whichever stat is weakest now,
     since the weakest stat itself can shift during the day. */
  if(state.pqDay && state.pqDay.date===today && Array.isArray(state.pqDay.ids) && state.pqDay.ids.length>=1){
    const chosen = state.pqDay.ids.map(id=>{
      if(id==='pq-raid') id='pq-raid2'; if(id==='pq-contracts') id='pq-contracts4'; if(id==='pq-train3') id='pq-train6'; /* v129.53 renamed generics */
      if(byId[id]) return byId[id];
      if(typeof id==='string' && id.indexOf('pq-train-')===0) return defs.gaps.find(q=>q.id.indexOf('pq-train-')===0) || null;
      return null;
    }).filter(Boolean);
    if(chosen.length>=1) return [chosen[0]];
  }
  /* First generation today: gap-filtered pool, deterministic order, take 3. */
  const seed=today+'|'+cleanStr(state.name, 'لاعب');
  const gaps=defs.gaps.filter(q=>q.inPool).slice().sort((a,b)=>pqHash(seed+a.id)-pqHash(seed+b.id));
  const chosen=gaps.slice(0,1); /* v129.54 one distinct personal quest, no overlap stack */
  const chosenIds=chosen.map(q=>q.id);
  for(const g of defs.generics){
    if(chosen.length>=1) break;
    if(chosenIds.includes(g.id)) continue;
    if(g.id==='pq-train6' && chosenIds.some(x=>x.indexOf('pq-train-')===0)) continue;
    if(g.id==='pq-gold2' && chosenIds.includes('pq-gold')) continue;
    chosen.push(g); chosenIds.push(g.id);
  }
  state.pqDay = { date:today, ids:chosen.map(q=>q.id) };
  return chosen;
}
window.__claimPersonalQuest = async id=>{
  const q=generatePersonalQuests().find(x=>x.id===id);
  if(!q) return toast('مهمة غير موجودة');
  state.pquests=state.pquests||{ date:todayStr(), claimed:{} };
  state.pquests.claimed=state.pquests.claimed||{};
  if(state.pquests.claimed[id]) return toast('استلمت هذه المهمة من قبل');
  if(q.prog()<q.target) return toast('لم تكمل هذه المهمة بعد');
  if(!(await nfClaim('personal_quest','pq:'+cairoDateStr()+':'+id, Math.max(0,Math.round(num(q.reward.gold,0)))+goldBonusFor(q.reward.gold), q.reward.shards, 0, ()=>{ state.pquests.claimed[id]=true; saveCloud(); renderQuests(); }))) return; /* v129.43 */
  state.pquests.claimed[id]=true;
  /* v92 — personal-quest gold now counts toward the daily/weekly gold
     counters (it never called trackGold, so the quests screen stayed 0). */
  const pqGold=Math.max(0, Math.round(num(q.reward.gold, 0)));
  state.gold+=pqGold; const pqBonus=trackGold(pqGold); const pqTotal=pqGold+pqBonus;
  state.shards+=Math.max(0, Math.round(num(q.reward.shards, 0)));
  logActivity('مهمة مخصصة «'+q.name+'»'+(pqTotal>0?' +'+pqTotal+' ذهب':'')+(q.reward.shards?'، +'+q.reward.shards+' '+SHARD_TXT+'':''));
  await saveCloud(); renderTop(); renderQuests();
  toast('استلمت مكافأة مهمتك!'+(pqTotal>0?' +'+pqTotal+' ذهب':'')+(q.reward.shards?((pqTotal>0?'،':'')+' +'+q.reward.shards+' شظايا'):''));
};
/* v129.13 — السلاح الأسطوري باسمك (w19-named) أُلغي بقرار مينا
   (2026-12-10 «قم بالغاء سلاح باسمى»): التعريف ومسارات الحصول
   (الصياغة + موادها الثلاث) أُزيلت؛ النسخ المملوكة تتحول في
   sanitizeState إلى 1,900 ذهب. */
function namedItemName(it){
  return (it?it.name:'');
}
/* v73 — local YYYY-MM-DD (never toISOString, which is UTC: in Cairo
   UTC+2 a local date renders as the previous day in UTC, so the clan-wars
   week ended "Sunday 5 Dec" when 5 Dec is a Saturday — the real Sunday
   is 6 Dec). */
/* Monday-based week key (weekly quests + weekly boss reset together). */
function localISODate(d){ const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), dd=String(d.getDate()).padStart(2,'0'); return y+'-'+m+'-'+dd; }
function weekKey(){ return cairoWeekKey(); } /* v129.47: server week = Cairo week */
/* v129.14 (L-6) — Monday-based week key on AFRICA/CAIRO's date, not the
   device's: a player in UTC-8 on Sunday 23:00 is already Monday in
   Cairo, so the device weekKey() disagrees with the server's
   week_key_cairo() at the week boundary. Used for the tower-100 lock. */
function cairoWeekKey(){
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone:'Africa/Cairo', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(typeof nowDate==='function'?nowDate():new Date());
  const get = t => parts.find(p=>p.type===t).value;
  const d = new Date(Date.UTC(+get('year'), +get('month')-1, +get('day')));
  const day = (d.getUTCDay()+6)%7; d.setUTCDate(d.getUTCDate()-day);
  return d.toISOString().slice(0,10); /* v129.41 bug: was slice(0,5)='2026-' constant */
}
/* v119 (Batch 2, M-07) — one source for the gold/XP multiplier chains:
   the preview cards and the claim handlers compute from the SAME
   helpers, so displayed == granted. goldBonusFor is exactly what
   trackGold used to compute inline (companion + VIP on top of a
   tracked gain); xpGainFor is exactly what gainXp used to compute. */
function goldBonusFor(n){
  n = Math.max(0, Math.round(num(n, 0)));
  const c = Math.round(n*(compBonusRate('gold')+Math.min(0.05,0.01*Math.max(0,(state.companions||[]).length-1)))); /* v129.54 inactive companions +1% gold each cap5 */
  const v = (state && state.vipUntil && state.vipUntil>Date.now()) ? Math.round(n*0.25) : 0;
  return Math.max(0, Math.round(num(c, 0))) + Math.max(0, Math.round(num(v, 0)));
}
/* v129.13 — بداية سريعة: خبرة ×2 للمستويات 1–10. عامل ضرب عام في
   xpGainFor، فيظهر في المعاينة (previewXp) كما يُمنح تماماً، ويتضاعف
   مع الجرعة والمجلس والمرافق؛ لا يمس التذكرة/الحرب/الذهب/الشظايا —
   فتلك لا تمر عبر gainXp أصلاً. */
function newPlayerXpMult(){ return (state && state.level<=10)?2:1; }
function xpLevelMult(){ /* v129.16 — مرآة contractLevelGoldMult للخبرة: دخل الخبرة يكبر مع المستوى ×(1 + level×0.02)، سقف ×3 عند مستوى 100. مع منحنى xpNeedFor الجديد يثبت زمن المستوى ~1.5 يوم عادي في كل المراحل بدل أن ينمو مع الأس 1.4. داخل xpGainFor فالمعاينة = المنح. */ return Math.min(3, 1 + 0.02*Math.max(1, Math.round(num(state?state.level:1, 1)))); }
function xpGainFor(n){
  /* v112 — same rounding fix as gold (Math.round at the last step only,
     never after a ×0.5 halving of the base), so the +XP number is
     stable and never 0 below 3 XP — a gainXp(1) is worth 1. */
  const base=Math.max(0, Math.round(num(n, 0)*(1+0.10*hideoutBoost('xp'))*Math.min(3,xpEventMult()*newPlayerXpMult()) /* v129.51.1 Sunday alive <=L10 */*potionXpMult()*xpLevelMult() /* v129.49 D-M1 no x4 stack */*(typeof factionBuffMult==='function'?factionBuffMult('xp'):1))); /* v128 — wisdom potion +20% XP (inside xpGainFor, so previewXp shows the same number gainXp grants) · v129.7 — council buff +10% XP + advisor role +5% XP (same helper, so previewXp == gainXp) · v129.16 — xpLevelMult (level XP income scaling) */
  return base+Math.round(base*compBonusRate('xp'));
}
/* The pre-multiplier chains each source carries (before companion/VIP):
   contract gold: legacy × hideout × clan × gold-event × downtown control;
   daily-boss gold: legacy × gold-event × boss-event; moon gold: legacy. */
function contractLevelGoldMult(){ /* v129.14 — Mina 2026-12-10 14:40 (design change, not an audit fix): contract gold scales with level ×(1 + level×0.02), cap ×3 at L100. Contract gold ONLY — no XP, no shards, no other gold source (daily gift, wheel, bosses, district taxes untouched). Flat income vs growing prices made top weapons a second wall after the level wall. DECIDED 2026-12-10 14:44: the literal formula stands — L1 gives ×1.02 (m3 520→530, +2% is the intended behaviour of the approved formula); L50 (×2.0→1,040) and L100 (×3.0→1,560) match exactly what Mina was told. */ return Math.min(3, 1 + 0.02*Math.max(1, Math.round(num(state?state.level:1, 1)))); }
function contractGoldBase(acReward){ return Math.round(Math.max(0, Math.round(num(acReward, 0)))*(state && state.kingsBlade ? 1.20 : 1)*legacyMult() /* v129.34 — حامل نصل الملك +20% ذهب عقود (داخل المساعد المشترك: المعاينة = المنح) */*(1+0.10*hideoutBoost('gold'))*(1+0.02*hideoutRoomLvl('library'))*goldEventMult()*districtControlMult('contractGold')*potionContractGoldMult()*(typeof factionBuffMult==='function'?factionBuffMult('gold'):1)*contractLevelGoldMult()); } /* v129.7 — council buff: leader's blessing +10% contract gold (inside the shared helper, so the card preview shows the same number __claimContract grants) · v125 — library: +2% contract gold per level, cap +20% · v128 — golden-contracts wine +15% (inside contractGoldBase, so the card preview shows the same number __claimContract grants) · v129.14 — level scaling ×(1+level×0.02) cap ×3, inside the same shared helper so preview == grant */
function bossGoldBase(bossGold){ return Math.round(Math.max(0, Math.round(num(bossGold, 0)))*legacyMult()*goldEventMult()*bossEventMult()); }
function moonGoldBase(bossGold){ return Math.round(Math.max(0, Math.round(num(bossGold, 0)))*legacyMult()); }
/* previewGold/base kind: 'contract' | 'boss' | 'moon' | 'plain' (flat
   gains like Nemesis: no chain, only companion/VIP on top). previewXp
   kind: 'contract' applies the plaza +5% first, anything else is plain. */
function previewGold(base, kind){
  let b = 0;
  if(kind==='contract') b = contractGoldBase(base);
  else if(kind==='boss') b = bossGoldBase(base);
  else if(kind==='moon') b = moonGoldBase(base);
  else b = Math.max(0, Math.round(num(base, 0)));
  return b + goldBonusFor(b);
}
function previewXp(base, kind){
  let b = Math.max(0, Math.round(num(base, 0)));
  if(kind==='contract') b = Math.round(b*districtControlMult('contractXp'));
  return xpGainFor(b);
}
/* Track earned gold for the daily "حصاد الليل" quest (5000 gold, v129.14)
   and the weekly "خزينة ممتلئة" quest (25000 gold, v129.14). Call it
   wherever gold is granted. */
function trackGold(n, noBonus){
  if(!state || !(n>0)) return 0;
  const t=todayStr(), wk=weekKey();
  if(!state.goldToday || state.goldToday.date!==t) state.goldToday={ date:t, amount:0 };
  if(!state.questDate || state.questDate!==t){ state.questDate=t; state.quests={}; }
  if(!state.goldWeek || state.goldWeek.week!==wk) state.goldWeek={ week:wk, amount:0 };
  /* v129.11 (L-04) — the counters now track the TOTAL actually received (base + companion/VIP bonus),
     so the 400-gold daily quest and the 30000-gold weekly quest (wq3) measure what the player really earned. */
  const bonus = noBonus ? 0 : goldBonusFor(n); /* v129.14 (L-8) — noBonus: البيع يدفع 50% صافية بلا مكافأة مرافق/اشتراك مميز، لكن الأساس يُحسب في عدادات مهام الذهب. */
  const total = Math.round(n) + bonus;
  state.goldToday.amount=Math.max(0, Math.round(num(state.goldToday.amount,0)))+total;
  state.goldWeek.amount=Math.max(0, Math.round(num(state.goldWeek.amount,0)))+total;
  state.quests.q4=state.goldToday.amount;
  /* v69 — the active قط الظلال (cp1) adds its scaled bonus (+10% at L1,
     ~+19% at L10) on top of every tracked gold gain. trackGold is called
     at all 30 earned-gold sites, so one hook covers them all. The bonus
     lands in the balance on top of the base; v92 returns it so callers
     that announce gold can show the true total. v119 (M-07) — the bonus
     is computed by goldBonusFor, the same helper the preview cards use. */
  if(bonus>0) state.gold = Math.max(0, Math.round(num(state.gold, 0))) + bonus;
  if(typeof frostDailyCount==='function') frostDailyCount('d7', total); /* v129.18 — daily quest d7: collect gold (event window only, inside frostDailyCount) */
  return bonus;
}
/* v69 — VIP instant-finish price: half price (5 → 2 ◆) while VIP is
   active, full price otherwise. Used by __finishContractNow and the
   contract card button so the two can never disagree. */
function vipFinishCost(){ return 1; } /* v129.54 trap fix: 1 shard, VIP first finish free via finishUsed */
/* v129.14 (HIGH-3) — سقف الإنهاء الفوري: 3/يوم (قرار مينا 2026-12-10
   «تمام موافق سقف الانتهاء»). يُحسب الإنهاء لا الشظايا؛ VIP يخفّض
   التكلفة فقط (5→2). */
function finishUsedToday(){ const t=todayStr(); return (state && state.finishDay===t) ? Math.max(0, Math.round(num(state.finishUsed, 0))) : 0; }
/* ---------- v23: Daily login rewards / Daily Boss / Daily Gift / Titles ---------- */
function bossOfToday(){ const bs=(D.dailyBosses||[]); return bs[new Date(Date.parse(cairoDateStr()+'T12:00:00Z')).getUTCDay()]||bs[0]; }
function bossMaxHp(){ const b=bossOfToday(); const lvl=Math.max(1, Math.round(num(state.level,1))); return 4*(b.baseHp + lvl*20); /* v119 (H-18) — ×4 with the one-power rescale. */ }
function ensureBossToday(){ const t=todayStr(); if(!state.boss || state.boss.date!==t){ const hp=bossMaxHp(); state.boss={ date:t, hp:hp, maxHp:hp, done:false }; } return state.boss; }
function titlesHtml(){
  const owned = state.titles||[];
  const chip = t=>{ const has=owned.includes(t.name); const active=state.activeTitle===t.name; return `<button class="title-chip${has?' owned':' locked'}${active?' active':''}" ${has?`onclick="window.__setTitle('${t.name}')"`:'disabled'} title="${t.desc}">${has?t.name:'مقفل: '+t.name}</button>`; };
  const ownedTitles=(D.titles||[]).filter(t=>owned.includes(t.name));
  const lockedTitles=(D.titles||[]).filter(t=>!owned.includes(t.name));
  return `<div class="titles-row">${ownedTitles.map(chip).join('')||'<span class="muted">لا ألقاب بعد</span>'}</div>`
    + (lockedTitles.length?`<details class="notices-old"><summary>ألقاب مقفلة (${lockedTitles.length})</summary><div class="titles-row">${lockedTitles.map(chip).join('')}</div></details>`:'') /* v129.43 fold locked */
    + (typeof livingTitlesHtml==='function' ? livingTitlesHtml() : ''); /* v129.30 — الألقاب الحية بنفس الباب (الإنجازات) */
}
function cairoDayOffset(n){ return new Date(Date.parse(cairoDateStr()+'T12:00:00Z')-n*864e5).toISOString().slice(0,10); } /* v129.49 one Cairo helper preview=grant */
function loginChainState(lr){ const t=todayStr(); const cont=lr.lastDate===cairoDayOffset(1)||lr.lastDate===cairoDayOffset(2); return { claimedToday:lr.lastDate===t, continued:cont, grace:lr.lastDate===cairoDayOffset(2), nextDay: lr.lastDate===t?(lr.day||1):(cont?(((lr.day||0)%7)+1):1) }; }
function loginRewardHtml(){
  const lr=state.loginReward||{lastDate:'',streak:0,day:0};
  const _cs=loginChainState(lr); const claimedToday=_cs.claimedToday; const yest=cairoDayOffset(1);
  const nextDay = _cs.nextDay;
  const claimedCount = claimedToday ? (lr.day||0) : nextDay-1;
  const cells=(D.loginRewards||[]).map(r=>{
    const cls = r.day<=claimedCount ? 'claimed' : (r.day===claimedCount+1 ? 'today' : 'locked');
    const mark = r.day<=claimedCount ? 'تم' : '';
    return `<div class="reward-cell ${cls}"><b>اليوم ${r.day}</b><span>${mark}</span><span>${previewGold(r.gold,'plain')} ${goldIcon()}${r.shards?'<br>'+r.shards+' '+SHARD_GEM+'':''}${r.energy?'<br>'+r.energy+' '+energyIcon():''}</span></div>`;
  }).join('');
  /* fix pass 2 — show the streak the player is ABOUT to extend: on the
     morning of day 2 the card read «سلسلة 1 يوم» beside «استلم مكافأة
     اليوم 2» (Dec 12 playtest). */
  const streakNow = Math.max(0, Math.round(num(lr.streak,0)));
  const streakShown = (!claimedToday && _cs.continued) ? Math.max(streakNow, lr.day||0)+1 : (claimedToday?streakNow:0);
  return `<div class="card"><h3>مكافآت الدخول — سلسلة دخولك المتواصلة: ${streakShown} يوم</h3><p class="muted">دورة المكافآت نفسها 7 أيام وتتكرر؛ الرقم فوق هو أيام دخولك المتتالية كلها.</p><details><summary>كل أيام الدخول (7)</summary><div class="reward-grid">${cells}</div></details>${claimedToday?'<p><b>استلمتها اليوم</b>'+(lr.note?' — '+escHtml(lr.note):'')+'</p>':`<button class="btn primary" onclick="window.__claimLoginReward()">استلم مكافأة اليوم ${nextDay}</button>`}</div>`;
}
/* v63 — the random daily gift is deleted: the 7-day login calendar above
   is the one daily reward system; the gift was a second daily shard
   faucet doing the same job. dailyGiftHtml + __claimDailyGift are gone. */
/* v129.56.15 claim/collect buttons lock instantly with «جارٍ…» so a slow
   server claim never looks unresponsive or invites a second tap. */
document.addEventListener('click', e=>{ const b=e.target && e.target.closest ? e.target.closest('button') : null; if(!b || b.disabled) return; const oc=b.getAttribute('onclick')||''; if(oc.indexOf('__claim')<0 && oc.indexOf('__collect')<0 && oc.indexOf('__quickContract')<0) return; /* v129.56.15 quick contract locks instantly too */ const old=b.textContent; b.disabled=true; b.textContent='جارٍ الاستلام…'; setTimeout(()=>{ if(document.body.contains(b) && b.textContent==='جارٍ الاستلام…'){ b.disabled=false; b.textContent=old; } }, 6000); }, true);
window.__claimLoginReward = async ()=>{
  const lr = state.loginReward;
  const t = todayStr();
  if(lr.lastDate===t) return toast('استلمت مكافأة اليوم بالفعل');
  const _cs=loginChainState(lr); const continued=_cs.continued; const nextDay=_cs.nextDay; /* v129.49 grace day honoured, preview=grant */
  const r = (D.loginRewards||[])[nextDay-1]; if(!r) return toast('تعذّر تحميل المكافأة');
  if(!(await nfClaim('login','login:'+cairoDateStr(), r.gold+goldBonusFor(r.gold), r.shards, 0, ()=>{ lr.lastDate=t; lr.day=nextDay; saveCloud(); renderQuests(); if(currentScreen==='character') renderCharacter(); }))) return; /* v129.43 */
  lr.streak=continued ? Math.max(lr.streak||0, lr.day||0)+1 : 1; /* fix pass 2 — self-heal inconsistent saves (day 1/streak 0) and no 7-day cap on the streak itself; computed BEFORE lr.day moves */ lr.lastDate=t; lr.day=nextDay;
  state.loginStreak=lr.streak;
  /* v92 — the daily login gift is the biggest single daily gold source
     (300 🪙) and never called trackGold, so «اكسب 400 ذهب اليوم» stayed 0. */
  state.gold+=r.gold; const giftBonus=trackGold(r.gold); const giftTotal=r.gold+giftBonus; state.shards+=r.shards; const _e0=state.energy; state.energy=Math.min(state.maxEnergy, state.energy+r.energy); const _eGot=Math.max(0,state.energy-_e0);
  let extra='';
  if(nextDay===7 && grantTitle('المثابر')) extra=' — لقب جديد: المثابر'; /* v123 — ic('medal') removed: extra feeds the login-reward toast() textContent sink, so the icon showed as raw SVG on day 7. (Found by main-agent follow-up check; the audit flagged the same pattern at tower floor 25.) */
  logActivity('مكافأة دخول يوم '+nextDay+': +'+giftTotal+' ذهب'+(r.shards?'، +'+r.shards+' '+SHARD_TXT+'':'') +(_eGot?'، +'+_eGot+' طاقة':''));
  lr.note='+'+giftTotal+' ذهب'+(r.shards?'، +'+r.shards+' شظايا':'')+(_eGot?'، +'+_eGot+' طاقة':''); renderTop(); renderQuests(); if(currentScreen==='character') renderCharacter(); toast('هدية دخول اليوم '+nextDay+' وصلت: '+lr.note+extra,6000); saveCloud(); /* v129.56.15 clear long notice */
};
window.__attackBoss = async ()=>{
  const b=ensureBossToday();
  if(b.done) return toast('✓ هزمت زعيم اليوم بالفعل');
  if(state.energy<3) return toast('طاقة غير كافية (تحتاج 3)');
  state.energy-=3;
  frostCount('bossHits'); /* v129.10 — event quest q5 counts every boss hit while the event is live */
  const boss=bossOfToday();
  const dmg=Math.max(5, Math.round(totalPower()*0.8 + 10 + Math.random()*25));
  b.hp=Math.max(0, b.hp-dmg);
  if(b.hp<=0){
    b.done=true; /* v112 — killing «سيد العدم» (the Friday daily boss) completes the 4th void-path stage. */ if(boss.name==='سيد العدم'){ markVoidLordDone(); } const gold=bossGoldBase(boss.gold); /* v87 — gold day ×2 on daily-boss gold; v94 — bosses day ×2 on boss loot; v119 (M-07) — bossGoldBase, shared with the card preview */ const shardsGot=Math.round(boss.shards*bossEventMult()); state.gold+=gold; const bossBonus=trackGold(gold); const bossTotal=gold+bossBonus; state.shards+=shardsGot; const bossXpGot=gainXp(40); awardPassXp(20);
    const got=grantTitle('صائد الزعماء');
    logActivity('هزمت زعيم اليوم «'+boss.name+'» +'+bossTotal+' ذهب، +'+shardsGot+' '+SHARD_TXT+'، +'+bossXpGot+' خبرة');
    /* v69 (playtest #2) — render BEFORE the slow cloud save: the old
       order (save first, render after) left the old HP on screen for
       seconds, so a hit looked like it did nothing. */
    renderTop(); renderArena();
    toast('هزمت «'+boss.name+'»! +'+bossTotal+' ذهب، +'+shardsGot+' شظايا، +'+bossXpGot+' خبرة'+(got?' — لقب جديد: صائد الزعماء':''));
    checkVoidPath();
    await saveCloud();
  } else {
    logActivity('ضربت زعيم اليوم «'+boss.name+'» — '+dmg+' ضرر');
    renderTop(); renderArena();
    toast('ضربت الزعيم بـ '+dmg+' ضرر! بقي '+b.hp+' من صحته · زعيم اليوم لا يُحتسب في «دم في الشوارع»');
    await saveCloud();
  }
};
/* v129 (audit H-02) — saveCloud no longer swallows errors: it retries once
   after a short pause and resolves TRUE on success / FALSE on failure, so
   callers that consume a server-side resource (gift code, founder slot)
   can check first. On failure it toasts ONCE per outage (saveCloudFails
   counts the streak, reset on success) and schedules a background retry
   via saveSoon — the reward stays in memory and persists on the next
   successful save. The no-cloud path still resolves true (nothing to save). */
let saveCloudFails = 0; let __saveInFlight=0; /* v129.49 SW defer + false-success */
let __saveQueue=Promise.resolve();
function saveCloud(){ /* v129.52 serialize saves: concurrent upserts reordered and an older snapshot overwrote newer progress (contract claims lost) */
  const run=()=>saveCloudNow();
  const p=__saveQueue.then(run,run);
  __saveQueue=p.then(()=>{},()=>{});
  return p;
}
function saveCloudNow(){
  if(!sb || !user || !state) return Promise.resolve(true);
  if(typeof __saveInFlight!=='undefined') __saveInFlight++; const _dec=()=>{ if(typeof __saveInFlight!=='undefined') __saveInFlight=Math.max(0,__saveInFlight-1); };
  state.energyAt = Date.now(); /* v121 (Batch 3, H-06) — stamp every save so the offline-energy grant knows when the game was last open. */
  const row = { id:user.id, username:state.name, faction:state.faction, level:state.level, xp:state.xp, gold:state.gold, shards:state.shards, energy:state.energy, health:state.health, stats:state.stats, inventory:state.inventory, snapshot:state, updated_at:new Date().toISOString() };
  /* v129.11 — مهلة 10s على المحاولة: التعليق الصامت يتحول إلى رفض
     فتعمل إعادة المحاولة الواحدة (قبلها كانت لا تطلق أبداً). */
  /* v129.44 — Mina saw «تعذّر الحفظ» on 4G: 10s timeout + one retry was
     too fragile for a rich snapshot. 20s timeout, 3 attempts with
     backoff, real error logged; toast only after the final failure. */
  const attempt = ()=> withTimeout(
    sb.from('profiles').upsert(row).then(({error})=>{
      if(error){ console.error('[save] upsert failed:', error.code||'', error.message||error);
        return sb.from('profiles').upsert({ id:user.id, username:state.name, snapshot:state, updated_at:row.updated_at }).then(({error:error2})=>{ if(error2) throw error2; }); }
    }), 20000, 'saveCloud');
  const fail = (e)=>{
    saveCloudFails++;
    console.error('[save] final failure:', e && (e.code||e.message) || e);
    __saveFailedAt=Date.now(); _dec(); toast('تعذّر الحفظ — سيُحفظ تلقائياً عند عودة الاتصال'); /* v129.41 L7 */
    saveSoon();
    return false;
  };
  const tryN = n => attempt().then(()=>{ saveCloudFails=0; __saveFailedAt=0; _dec(); return true; })
    .catch(e => n>=3 ? fail(e) : new Promise(res=>setTimeout(res, 1200*n)).then(()=>tryN(n+1)));
  return tryN(1);
}
/* v129.47 — false-success guard: success toast only after a real save. */
async function saveOrWarn(msg){ const ok=await saveCloud(); if(ok){ if(msg) toast(msg); } else toast('لم يُحفظ بعد — ابقَ في اللعبة وسيُحاول تلقائياً'); return ok; }
let __nfBusy = {};
function nfBusyStart(key){ if(__nfBusy[key]) return false; __nfBusy[key]=1; return true; }
function nfBusyEnd(key){ delete __nfBusy[key]; }
window.__retryLeaderboard=()=>{ if(typeof renderLeaderboard==='function') renderLeaderboard(); };
window.__retryChat=()=>{ if(typeof loadGlobalChat==='function') loadGlobalChat(); };

/* v129.48 — free quick contract every 4h (no energy, instant reward) */
const QUICK_CONTRACT_MS = 4*60*60*1000;
function quickContractLeft(){ return Math.max(0, Math.round(num(state&&state.quickContractAt,0))+QUICK_CONTRACT_MS-Date.now()); }
window.__quickContract = async ()=>{
  if(!nfBusyStart('quickContract')) return; try{
  if(state.activeContract) return toast('لديك عقد نشط — أكمله أولاً');
  const left=quickContractLeft();
  if(left>0) return toast('العقد السريع المجاني بعد '+Math.ceil(left/60000)+' دقيقة');
  const def=CONTRACT_DEFS.find(c=>c.id==='m7')||CONTRACT_DEFS[0];
  const reward=contractGoldBase(def.reward);
  const _bucket=Math.floor(Date.now()/QUICK_CONTRACT_MS)*QUICK_CONTRACT_MS; if(!(await nfClaim('contract','contract:quick:'+_bucket, reward+goldBonusFor(reward), 0, 0, ()=>{ state.quickContractAt=_bucket; saveCloud(); renderContracts(); }))) return; /* v129.49 deterministic 4h bucket + onAlready */
  state.quickContractAt=Date.now(); state.lastContractId=def.id;
  state.gold+=reward; const b=trackGold(reward); const xpGot=gainXp(Math.round(def.xp*districtControlMult('contractXp'))); /* v129.51.1 preview=grant */
  state.contractsDone=Math.max(0,Math.round(num(state.contractsDone,0)))+1;
  state.quests=state.quests||{}; state.quests.q1=Math.max(0,Math.round(num(state.quests.q1,0)))+1; awardPassXp(20); addFactionContrib(5); addDistrictPoints('plaza', state.faction, 2); /* v129.54 quick contract source */ /* v129.49 B-M4 advances daily loop */
  renderTop(); renderContracts(); await saveOrWarn('عقد سريع مجاني! +'+(reward+b)+' ذهب'+(isGoldDay()?' (شامل يوم الذهب ×2)':'')+'، +'+xpGot+' خبرة');
  } finally { nfBusyEnd('quickContract'); if(currentScreen==='contracts') renderContracts(); } /* v129.56.15 */
};
function markWarAction(){ if(!state) return; state.warActionWeek=weekKey(); } /* v129.51.1 proof server-side only (SQL36) */ /* v129.49 participation proof (SQL34) */
/* v129.48 — Friday City War: participation reward + weekly title */
function fridayWarOpen(){
  if(!isFridayCairo()) return false;
  const h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',hour12:false}).format(new Date()));
  return h>=20 && h<22;
}
function fridayWarCardHtml(){
  const claimed=state.fridayWarClaimedWeek===weekKey();
  const open=fridayWarOpen(); const participated=state.warActionWeek===weekKey();
  return '<div class="card friday-war-card"><h3>حرب المدينة — الجمعة 20:00</h3>'
    +'<p>'+(open?(participated?'الحرب شغالة وشاركت هذا الأسبوع — استلم مكافأتك.':'الحرب شغالة! العب مبارزة حقيقية أو اكسب نقاط حي أولاً ثم استلم.'):'<b>مغلقة الآن</b> — تفتح الجمعة 20:00–22:00 (بعد <b>'+nextFridayCountdown()+'</b>) · شارك بمبارزة/نقاط حي هذا الأسبوع · مكافأة '+previewGold(500,'plain')+' ذهب + 5 شظايا ولقب «مقاتل الجمعة»')+'</p>'
    +(claimed?'<p><b>استلمت مكافأة مشاركة هذا الأسبوع.</b></p>'
      :'<button class="btn primary" '+(open?'':'disabled')+' onclick="window.__fridayBattle()">قاتل في حرب المدينة (4 طاقة)</button> <button class="btn" '+((open&&participated)?'':'disabled')+' onclick="window.__claimFridayWar()">'+(open?(participated?'استلم مكافأة المشاركة':'قاتل أولاً لفتح المكافأة'):'المكافأة وقت الحرب الجمعة 20:00–22:00')+'</button><p class="muted">كل فوز يضيف نقاطاً لحيك المستهدف، والفصيل المسيطر على أكثر الأحياء يفوز بالحرب.</p>')
    +'</div>';
}
window.__fridayBattle = async ()=>{ /* v129.56.7 — الخسارة أيضاً تنشئ إثبات مشاركة خادمياً (نقطة حي واحدة) وإلا رفض nf_credit بـno_proof رغم وعد العميل؛ ننتظر الإثبات قبل toast/الحفظ حتى لا يُضغط الاستلام قبل وصوله */
  if(!fridayWarOpen()) return toast('حرب المدينة الجمعة 20:00–22:00');
  if(state.energy<4) return toast('طاقة غير كافية (تحتاج 4)');
  state.energy-=4;
  const win=Math.random()<Math.min(0.85,0.45+totalPower()/4000);
  if(win){
    state.warPoints+=15;
    const proofOk=await addDistrictPoints(targetDistrictId()||'downtown', state.faction, 15);
    if(proofOk){ markWarAction(); toast('فزت في معركة حرب المدينة! +15 نقطة حرب وحي'); }
    else toast('فزت في معركة حرب المدينة! +15 نقطة حرب — لكن تعذّر تسجيل مشاركتك خادمياً، العب مبارزة حقيقية أو أعد المحاولة قبل الاستلام');
  } else {
    state.health=Math.max(1,Math.round(num(state.health,100))-15);
    /* v129.56.7 — نقطة مشاركة واحدة للحي المستهدف؛ الخادم قد يضاعفها إن كان الحي هدفاً، مقبول: الغرض ختم إثبات المشاركة لا النقاط */
    const proofOk=await addDistrictPoints(targetDistrictId()||'downtown', state.faction, 1);
    if(proofOk){ markWarAction(); toast('خسرت المعركة — شاركت فصيلك وحصلت على حق المكافأة'); }
    else toast('خسرت المعركة — شاركت لكن تعذّر تسجيل مشاركتك خادمياً فلا حق مكافأة بعد، العب مبارزة حقيقية أو أعد المحاولة');
  }
  renderTop(); if(currentScreen==='citywar') renderCityWar(); saveOrWarn();
}; /* v129.54 real Friday battle */
window.__claimFridayWar = async ()=>{
  if(!fridayWarOpen()) return toast('مكافأة المشاركة وقت حرب المدينة الجمعة 20:00–22:00');
  if(state.fridayWarClaimedWeek===weekKey()) return toast('استلمتها هذا الأسبوع');
  if(state.warActionWeek!==weekKey()) return toast('شارك أولاً: مبارزة حقيقية أو نقاط حي هذا الأسبوع'); /* v129.49 B-M2/E-H1 */
  if(!(await nfClaim('friday_war','fwar:'+weekKey(), 500+goldBonusFor(500), 5, 0, ()=>{ state.fridayWarClaimedWeek=weekKey(); saveCloud(); if(currentScreen==='citywar') renderCityWar(); }))) return;
  state.fridayWarClaimedWeek=weekKey();
  state.gold+=500; const b=trackGold(500); state.shards+=5;
  if(typeof grantTitle==='function') grantTitle('مقاتل الجمعة');
  renderTop(); if(currentScreen==='citywar') renderCityWar();
  await saveOrWarn('مكافأة مشاركة حرب المدينة! +'+(500+b)+' ذهب، +5 شظايا، لقب «مقاتل الجمعة»');
};
/* v129.48 — standing in بطاقتي: #N in faction · #N in city (by power) */
let standingCache={at:0,html:''};
async function loadStanding(){
  const el=byId('standing-line'); if(!el) return;
  if(standingCache.html && Date.now()-standingCache.at<120000){ el.innerHTML=standingCache.html; return; }
  if(!sb||!user){ el.innerHTML=''; return; }
  try{
    const myPow=calcPower(); /* v129.49 F-M6 server count over profiles_public, no 100-snapshot download */
    const cityQ=sb.from('profiles_public').select('id',{count:'exact',head:true}).gt('power_cache',myPow);
    const facQ=sb.from('profiles_public').select('id',{count:'exact',head:true}).gt('power_cache',myPow).eq('faction',state.faction);
    const [c,f]=await Promise.all([timedQuery(cityQ,NET_TIMEOUT_MS,'standing:city'),timedQuery(facQ,NET_TIMEOUT_MS,'standing:fac')]);
    if(c.error||f.error) throw (c.error||f.error);
    standingCache={at:Date.now(),html:'<span>ترتيبك <b>#'+((f.count||0)+1)+' في فصيلك</b> · <b>#'+((c.count||0)+1)+' في المدينة</b></span>'};
    const el2=byId('standing-line'); if(el2) el2.innerHTML=standingCache.html;
  }catch(e){ const el2=byId('standing-line'); if(el2) el2.innerHTML=''; }
}

function fitHeaderNum(el){ if(!el) return; const n=(el.textContent||'').length; el.style.fontSize = n<=5?'16px':n<=7?'15px':n<=9?'14px':n<=11?'13px':'12px'; } /* v129.50 worst-case numbers scale, never truncate/wrap */
const SHARDS_CAP = 100000; /* v129.53 mirror server clamp, never silent */
function renderTop(){
  if(!state) return;
  sanitizeState(state, profile);
  if(Math.round(num(state.shards,0))>SHARDS_CAP){ state.shards=SHARDS_CAP; if(!window.__nfShardCapToast){ window.__nfShardCapToast=1; setTimeout(()=>toast('وصلت لحد الشظايا الأقصى 100,000 — الزيادة فوقه لا تُحفظ'),500); } }
  if(typeof window!=='undefined' && window.__frostTokenToast){ const conv=window.__frostTokenToast; window.__frostTokenToast=0; setTimeout(()=>toast('تحولت عملات الصقيع المتبقية إلى '+fmt(conv)+' ذهب'), 400); } /* v129.18 — leftover frost tokens 1 = 10 gold after the claim window */
  refreshMaxEnergy(); /* v94 — the cp6 max-energy bonus doubles on companions day (compEnergyBonusFor); refresh the cap here so the bonus applies the moment the day starts, without re-activating the companion. Energy fills the new headroom when full, clamps back when the day ends. */
  const lvl = Math.max(1, Math.round(num(state.level, 1)));
  const xpNeed = xpNeedFor(lvl), xp = Math.max(0, Math.round(num(state.xp, 0)));
  const maxE = Math.max(1, Math.round(num(state.maxEnergy, 20)));
  const energy = Math.max(0, Math.min(maxE, Math.round(num(state.energy, maxE))));
  const health = Math.max(0, Math.round(num(state.health, 100)));
  const maxH = Math.max(1, Math.round(num(state.maxHealth, 100)));
  const f = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  const passXp = Math.max(0, Math.round(num(state.passXp, 0)));
  const passLvl = Math.min(20, Math.floor(passXp/100)+1);
  const passInLevel = passXp%100;
  const passPremium = !!state.passPremium;
  const passClaimed = state.passClaimed||[];
  const passPaidClaimed = state.passPaidClaimed||[];
  /* Resources row — exact original order: gold, blood shards (red
     drop), scrap (puzzle pieces), war points (trophies), power.
     The swords chip is the player's total POWER (قوة) — NOT war points:
     power = 4 x sum of the 5 stat totals + 12 x level. Verified
     against the original's rivals: Dario Volt (stats 19/20/17/19/20,
     lvl 6) = 4x95 + 72 = 452; Mira Castellan (16/13/14/16/17, lvl 4)
     = 4x76 + 48 = 352; Meno (38/14/25/14/23, lvl 4) = 4x114 + 48
     = 504. The 🏆 chip is war points (76 for Meno). */
  byId('res-gold').textContent=fmt(state.gold); byId('res-gold').title=fmt(state.gold); fitHeaderNum(byId('res-gold')); /* v129.46 full readable gold */
  byId('res-shards').textContent=fmt(state.shards); byId('res-shards').title=fmt(state.shards); fitHeaderNum(byId('res-shards'));
  /* v129.48 header = gold/shards only; scrap/war/power live in their screens */
  const _rs=byId('res-scrap'); if(_rs) _rs.textContent=fmt(state.scrap||state.puzzle||state.pieces||0);
  const _rt=byId('res-trophies'); if(_rt) _rt.textContent=fmt(state.warPoints);
  const _re=byId('res-energybank'); if(_re) _re.textContent=fmt(calcPower());
  /* v69 (playtest #2) — cache the real power in the save snapshot so
     other screens (Hall of Legends) can show it instead of a hardcoded
     number. Updated on every render, so it never goes stale. */
  state.powerCache = calcPower();
  byId('slim-gold').textContent=fmt(state.gold); byId('slim-gold').title=fmt(state.gold);
  byId('slim-shards').textContent=fmt(state.shards); byId('slim-shards').title=fmt(state.shards);
  byId('player-name').textContent=cleanStr(state.name, 'لاعب');
  const av = D.avatars.find(a=>a.id===(state.avatar||'av1'));
  const avHtml = av ? avatarImg(av) : ic('moonnew');
  const pa = byId('player-avatar'); pa.innerHTML = avHtml;
  pa.classList.remove('frame-gold','frame-blood','frame-neon');
  if(state.cosmetics && state.cosmetics.frame) pa.classList.add('frame-'+state.cosmetics.frame);
  const sa = byId('slim-avatar'); if(sa) sa.innerHTML = avHtml;
  byId('level-badge').textContent='المستوى: '+lvl; /* v129.50 preview header */
  /* v129.46 slim header (Mina): title/blade/faction chips removed —
     they live on character screen + share card; emblem only here. */
  const fe = byId('faction-emblem');
  if(fe){ fe.innerHTML=FACTION_ICONS[f.id]; fe.title=cleanStr(f.name)+(state.activeTitle?' · '+cleanStr(state.activeTitle,''):''); }
  /* v43 — compact VIP label in the name row (crown + "VIP" only, NO day
     count — Mina: "مش لازم تحدد كام يوم"). It hides when VIP expires. */
  const vb = byId('vip-badge');
  if(state.vipUntil>Date.now()){ vb.innerHTML='مميز'; vb.classList.remove('hidden'); } else vb.classList.add('hidden');
  /* Bars — health (red) + XP (purple) side by side, energy (cyan) full width. */
  byId('bar-health-num').textContent=health+'/'+maxH; fitHeaderNum(byId('bar-health-num'));
  byId('bar-health').style.width=Math.min(100, Math.round((health/maxH)*100))+'%';
  byId('bar-xp-num').textContent=xp+'/'+xpNeed;
  byId('bar-xp').style.width=Math.min(100, Math.round((xp/xpNeed)*100))+'%';
  byId('bar-energy-num').textContent=energy+'/'+maxE; fitHeaderNum(byId('bar-energy-num'));
  byId('bar-energy').style.width=Math.min(100, Math.round((energy/maxE)*100))+'%';
  updateQuestsDot(); /* v105 — refresh the المهام red-dot badge (moved from المزيد) */
  /* v128 — active potion buffs in the top bar (full text chips in the main
     bar, icon-only chips in the 44px slim bar). sanitizeState above already
     pruned expired buffs, so only live ones render. */
  const ab = byId('active-buffs'); if(ab) ab.innerHTML = activeBuffChipsHtml(false);
  const sb2 = byId('slim-buffs'); if(sb2) sb2.innerHTML = activeBuffChipsHtml(true);
}
/* ---------- v25 original-match helpers ----------
   The standalone catalog stores a single `power` per item; the original
   shows per-stat bonuses, so they are derived from power the same way
   everywhere (weapon -> قوة, armor -> دفاع, relic -> الحرجة, gadget -> تحمّل). */
/* v45 — the original's security building: "+1 دفاع لكل مستوى، يعمل
   دائماً." (hideout screenshot 709fa564). Wired into the defense total. */
function hideoutSecLvl(s){ s = (s && typeof s==='object') ? s : state; return Math.max(0, Math.round(num(s && s.hideout && s.hideout.security, 1))); }
/* v45 — the gadget's real defense bonus from `stats` (g5: 1). The old
   round(power/4) over-counted it by exactly 1 (round(9/4)=2), which is
   why the v25 defense total still worked — that extra 1 was the
   security building's +1 in disguise. With the real value here, the
   security term above is genuine and Meno's defense stays 16+1+1=18. */
/* v129.26 — gadgetDefBonus removed with the gadget slot (Mina, 5 categories). */
/* v45 — the vault's raid protection (original: "يحمي +500 ذهب من
   الغارات لكل مستوى. يحمي 1200 🪙" at level 2 — the 200 base
   is the existing formula that reproduces the observed 1200). */
function vaultProtected(){ return 200 + 500*Math.max(1, Math.round(num(state && state.hideout && state.hideout.vault, 1))); }
function gearBonus(s){
  s = (s && typeof s==='object') ? s : state;
  const eq = s.equipped||{};
  const w = eq.weapon?findItem(eq.weapon):null, a = eq.armor?findItem(eq.armor):null,
        gl = eq.gloves?findItem(eq.gloves):null, bt = eq.boots?findItem(eq.boots):null,
        hm = eq.helmet?findItem(eq.helmet):null; /* v129.26 — 5 slots */
  /* Reverse-engineered from Meno's observed totals in the original
     (attack 38 = 12+26, speed 14 = 7+7, defense 25 = 7+18, stamina
     14 = 8+6, with weapon 16 / armor 16 / relic 10 / gadget 9):
     attack = weapon + relic, defense = armor + round(gadget/4),
     speed = gadget - 2, stamina = round(armor/2.5). v45: the
     security building adds +1 defense/level (original: "+1 دفاع لكل
     مستوى، يعمل دائماً") — with the real per-stat gear (armor 16 +
     gadget 1 + security 1) Meno's defense is still 7+18 = 25.
     v59 — the four new slots follow the same pattern: gloves feed
     attack, helmet feeds defense, boots feed speed, cloak shares the
     stamina formula with armor.
     v78 — every slot uses effPower(), so enhancement (+1 per level since v129.17, E-2)
     visibly raises the stats and the 🔥 power number; with no
     enhancement effPower() is exactly the base power, so all the
     verified original totals above are unchanged. */
  return {
    attack: weaponEffPower(w, s) + effPower(gl, s) + compAttackBonus(s), /* v129.30 — نصل الملك يرفع خانة السلاح إن كان أقوى */
    defense: effPower(a, s) + effPower(hm, s) + hideoutSecLvl(s) + compDefenseBonus(s),
    speed: effPower(bt, s),
    stamina: Math.round(effPower(a, s)/2.5), /* v129.26 — cloak/gadget/relic slots cancelled (Mina) */
  };
}
/* Crit (الحرجة) bonus from gear — needed for the power formula. Meno's
   crit total is 23 = 5 base + 5 (weapon 16/3) + 10 (relic) + 3
   (gadget 9/3); with the other four totals (38/14/25/14) that gives
   power 4x114 + 12x4 = 504, exactly as in the original. */
function critBonus(s){
  s = (s && typeof s==='object') ? s : state;
  const eq = s.equipped||{};
  const w = eq.weapon?findItem(eq.weapon):null;
  return Math.floor(weaponEffPower(w, s)/3) + compCritBonus(s); /* v129.30 — حرجة النصل من قوته الفعلية */ /* v129.26 — relic/gadget crit gone with their slots */ /* v78 — crit also follows effective power. */
}
function statTotals(s){
  s = (s && typeof s==='object') ? s : state;
  const st=(s.stats&&typeof s.stats==='object')?s.stats:{};
  const gb=gearBonus(s);
  return {
    attack: Math.max(0, Math.round(num(st.attack,5))) + gb.attack,
    defense: Math.max(0, Math.round(num(st.defense,5))) + gb.defense,
    speed: Math.max(0, Math.round(num(st.speed,5))) + gb.speed,
    stamina: Math.max(0, Math.round(num(st.stamina,5))) + gb.stamina,
    crit: Math.max(0, Math.round(num(st.crit,5))) + critBonus(s),
  };
}
/* Total power (قوة) — the big swords number in the top bar and on the
   leaderboard card. Formula verified against the original (see
   renderTop comment): 4 x sum of the 5 stat totals + 12 x level. */
/* v116 — calcPowerFor(s) scores ANY state-like object (live state or a saved
   snapshot) with the one true derivation. calcPower() is just the live
   player through it; powerFromSnapshot() is the opponent through it — so
   the board number, the v115 PvP roll and the top-bar number can never
   drift apart again. */
function calcPowerFor(s){
  if(!s || typeof s!=='object') return 0;
  const t=statTotals(s);
  const lvl=Math.max(1, Math.round(num(s.level,1)));
  return Math.max(0, Math.round((t.attack+t.defense+t.speed+t.stamina+t.crit)*4 + lvl*12));
}
function calcPower(){
  if(!state) return 0;
  return calcPowerFor(state);
}
/* v119 (Batch 2, H-18) — calcPowerFromStats delegates to calcPowerFor
   through a synthetic state, so seeded rivals and the Nemesis can never
   drift from the one formula again. hideout security is 0 here (raw
   stats only), so the value is identical to the old direct formula. */
function calcPowerFromStats(st, lvl){
  return calcPowerFor({ stats:(st&&typeof st==='object')?st:{}, level:Math.max(1, Math.round(num(lvl, 1))), equipped:{}, enhance:{}, hideout:{ security:0 }, companionLevels:{}, activeCompanion:null });
}
const STAT_LABELS = { attack:'الهجوم', speed:'رشاقة', defense:'دفاع', stamina:'تحمّل', crit:'الحرجة' }; /* v129.17 (playtest #2) — crit is 'الحرجة' everywhere, the word the character sheet uses; the card used to call it 'حدس', a stat that does not exist on the sheet. */
function itemStatLine(it){
  if(!it) return '';
  /* v129.17 (playtest 2026-12-10 #2) — the card shows the bonuses the
     panel ACTUALLY grants (gearBonus/critBonus), not the `stats` array:
     gear grants are power-derived (weapon attack = power, crit =
     floor(power/3); armor defense = power, stamina = round(power/2.5);
     relic attack = crit = power; gadget speed = max(0,power-2), crit =
     floor(power/3), defense = its stats defense pair or round(power/4);
     gloves attack / boots speed / helmet defense = power; cloak stamina
     = round(power/2.5)). The old line showed the stats array — e.g. the
     first-topup sword «الهجوم 20+ · حدس 5+» — while the panel granted
     attack 25 / crit 8 (power 25), so equipping it jumped total power
     128 -> 260 (+132 = 4x(25+8)) and the card looked like a lie. The
     `stats` arrays stay in data.js (the harness checks they sum to
     power); the card no longer prints stats that are never granted
     (weapon speed/stamina never were). Base grant shown here;
     enhancement adds +1 power/level on top (gear row / modal). */
  const p = (typeof effPower==='function' && typeof state!=='undefined' && state) ? effPower(it) : Math.max(0, Math.round(num(it.power,0))); /* v129.56.16 one number: stat line = effective power incl. enhancement, same in list/modal/sell */
  const cr = Math.floor(p/3), st = Math.max(1, Math.round(p/2.5));
  const slot = it.slot || (D.weapons.find(x=>x.id===it.id)?'weapon':D.armors.find(x=>x.id===it.id)?'armor':D.gloves.find(x=>x.id===it.id)?'gloves':D.boots.find(x=>x.id===it.id)?'boots':D.helmets.find(x=>x.id===it.id)?'helmet':''); /* v129.26 — 5 categories */
  if(slot==='weapon') return p+' الهجوم+ · '+cr+' الحرجة+';
  if(slot==='armor') return p+' الدفاع+ · '+st+' التحمّل+';
  if(slot==='gloves') return p+' الهجوم+';
  if(slot==='boots') return p+' الرشاقة+';
  if(slot==='helmet') return p+' الدفاع+';
  return p+' قوة+';
}
function itemTier(it){
  if(!it) return 'شائع';
  if(it.tier) return it.tier;
  /* Derived fallback for items without an explicit tier (shard weapons,
     chain/named/tournament prizes): the original's tier boundaries by
     rank power — شائع ≤5, ممتاز ≤11, نادر ≤16, ملحمي ≤21, else أسطوري. */
  const p = Math.max(0, Math.round(num(it.power,0)));
  if(p<=5) return 'شائع'; if(p<=11) return 'ممتاز'; if(p<=16) return 'نادر'; if(p<=21) return 'ملحمي'; return 'أسطوري';
}
/* v67 — companion power grows with level: base + 5 per level above 1.
   v107 — the base is the price in GOLD EQUIVALENT. Gold companions use
   price/10; shard companions are priced in shards, the top-up currency,
   and the trader/market economy prices 1 shard ≈ 10 gold (gold trader
   weapons 1200–3000 🪙 vs shard trader weapons 120–260 🩸 for the same
   power tiers), so a shard companion's gold-equivalent price is
   price×10 and its base is price (220 🩸 → 220, 300 🩸 → 300). The old
   divisor 3.33 undervalued shards, so the gold drone (base 120) beat
   the premium Night Dragon (base 90); cp5 also carried an explicit
   power:45 override that pinned it to 45/90 — both fixed here. Display
   ONLY: companionPower feeds the 🔥 chip on the card + the upgrade
   toast, never combat (combat uses the compEffect bonuses). New table:
   cp1 40/85, cp2 60/105, cp3 90/135, cp4 120/165, cp5 220/265,
   cp6 300/345 (L1/L10). */
function companionPower(c, lvl){ const goldEquiv = c.kind==='shard' ? Math.round(num(c.price, 0))*10 : Math.round(num(c.price, 0)); const base = Math.max(5, Math.round(goldEquiv/10)); return base + 5*(Math.max(1, Math.round(num(lvl, 1)))-1); }
/* v67 — companion bonuses are REAL now. Before, the level and the
   advertised bonus were text only: the power chip never moved and the
   active companion changed nothing. Level scales the effect:
   scale = 1 + 0.10 per level above 1 (L1 = 1.0x, L10 = 1.9x).
   Only the ACTIVE companion's bonus applies, never all owned ones. */
function compLevel(id, s){ s = (s && typeof s==='object') ? s : state; return Math.max(1, Math.min(10, Math.round(num((s.companionLevels||{})[id], 1)))); }
/* v129.25 — companion upgrade rework (Mina 2026-12-12 «ترقية المرافقين
   بتترقى بسرعة لو واحد معاه ذهب كتير», spec companion-upgrade-2026-12-12):
   ONE equation for all 7 companions (incl. shard companions + owl) —
   gold round10(1500 × 1.45^(n−2)) to reach level n (total 91,100),
   shadow stones [0,1,1,2,3,4,6,8,10] (total 35, the time gate gold
   cannot buy), player-level gate [1,5,8,12,16,20,25,32,40]. No daily
   cap, no fail chance, bonuses unchanged. Grandfather: existing levels
   and bonuses stay whatever the gate says; new cost/gate apply to the
   NEXT upgrade only. */
const COMP_UPGRADE_STONES = [0, 1, 1, 2, 3, 4, 6, 8, 10];
const COMP_UPGRADE_GATE = [1, 5, 8, 12, 16, 20, 25, 32, 40];
function compUpgradeCost(nextLvl){ const n = Math.max(2, Math.min(10, Math.round(num(nextLvl, 2)))); return { gold: Math.round(1500 * Math.pow(1.45, n - 2) / 10) * 10, stones: COMP_UPGRADE_STONES[n - 2], reqLevel: COMP_UPGRADE_GATE[n - 2] }; }
function compScale(id, s){ return 1 + 0.10*(compLevel(id, s)-1); }
function activeCompId(s){ s = (s && typeof s==='object') ? s : state; const id = s && s.activeCompanion; return (id && (s.companions||[]).includes(id)) ? id : null; }
/* v110 — companions are per-faction now (6 per faction, same 6 roles);
   effects are keyed on the companion's ROLE, not its id, so every
   faction's gold/XP/attack/defense/crit/energy companion behaves
   identically. Old cp1–cp6 ids are migrated in sanitizeState. */
function compRoleOf(id){ const c=(typeof D!=='undefined'&&D.companions)?D.companions.find(x=>x.id===id):null; return c?c.role:null; }
function compByRole(faction, role){ return (D.companions||[]).find(c=>c.faction===faction && c.role===role) || null; }
function compEffect(id, s){
  if(!id || activeCompId(s)!==id) return 0;
  const sc = compScale(id, s);
  const m = compEventMult(); /* v94 — companions day: the ACTIVE companion's effect ×2 (gold %, XP %, attack, defense, crit, energy) */
  return { gold: 0.10*sc*m, xp: 0.10*sc*m, attack: Math.round(8*sc*m), defense: Math.round(8*sc*m), crit: Math.round(5*sc*m), energy: Math.round(5*sc*m), stones: stoneBonusRate(s) }[compRoleOf(id)] || 0;
}
function compRoleMult(role, s){ const id=activeCompId(s); if(!id || compRoleOf(id)!==role) return 0; const v=compEffect(id, s) * hideoutDenMult(s); return (role==='attack'||role==='defense'||role==='crit'||role==='energy') ? Math.round(v) : v; } /* v129.56.15 flat bonuses integers, no 83.64 */ /* v125 — den: the active companion's bonus is stronger (+2%/den level, cap +20%) */
/* v112 — ROUNDING FIX (companions audit, pre-existing since v69): the
   bonus rate must be rounded to 3 decimals BEFORE it is used in a
   grant. (1.13-1) is 0.1299999999999999 in IEEE, so the old gold grant
   Math.round(base×(compGoldMult()-1)) paid 1 short wherever base×0.13
   lands exactly on .5 — e.g. base 50 granted +6 (total 56) while the
   card shows +13% (total 57); 150→19 not 20, 250→32 not 33. The XP
   path had the same quirk (Math.round(50×1.13)=56, not 57). The
   bonuses themselves are UNCHANGED — only the rounding: the granted
   bonus is now exactly Math.round(base × displayed%). */
function compBonusRate(role){ return Math.round(compRoleMult(role)*1000)/1000; }
function compGoldMult(){ return 1 + compRoleMult('gold'); }
function compXpMult(){ return 1 + compRoleMult('xp'); }
function compAttackBonus(s){ return compRoleMult('attack', s); }
function compDefenseBonus(s){ return compRoleMult('defense', s); }
function compCritBonus(s){ return compRoleMult('crit', s); }
function compEnergyBonus(){ return compRoleMult('energy'); }
function compEnergyBonusFor(s){
  const id = s ? s.activeCompanion : null;
  if(!s || !id || !(s.companions||[]).includes(id) || compRoleOf(id)!=='energy') return 0;
  const lvl = Math.max(1, Math.min(10, Math.round(num((s.companionLevels||{})[id], 1))));
  return Math.round(5*(1+0.10*(lvl-1))*compEventMult()*hideoutDenMult(s)); /* v94 — energy max-energy bonus ×2 on companions day, like the other effects · v125 — den strengthens it too (+2%/level, cap +20%) */
}
/* v67 — recompute the energy cap from scratch (level + active cp6).
   Called whenever the active companion or its level changes, so the
   bonus is gained on activation and lost on switching away; sanitize
   recomputes the same way on load, so an old save can never stack it. */
/* v129.22 — بومة القافلة (trader-exclusive companion, role 'stones'):
   +15% shadow-stone drop chance while ACTIVE, +2%/upgrade level,
   hard cap +35% at level 10 (spec §3 — den/comp-day multipliers do
   NOT push past the cap). Applied at the three drop sources: contract
   drop chance scales, dungeon room + Cardinal hit roll an extra stone. */
function stoneBonusRate(s){ const id=activeCompId(s); if(!id || compRoleOf(id)!=='stones') return 0; return Math.min(0.35, 0.15 + (compLevel(id, s)-1)*(0.20/9)); /* +15% at L1 → +35% cap at L10 */ }
function rollStoneBonus(){ const r=stoneBonusRate(); return (r>0 && Math.random()<r) ? 1 : 0; }
function refreshMaxEnergy(fillIfFull){ if(!state) return; const oldMax=Math.max(1, Math.round(num(state.maxEnergy, 20))); const wasFull=Math.round(num(state.energy,0))>=oldMax; state.maxEnergy=calcMaxEnergy(state); if(fillIfFull && wasFull) state.energy=state.maxEnergy; else state.energy=Math.max(0, Math.min(state.maxEnergy, Math.round(state.energy))); } /* v129.56.15 fill only on explicit activation */
/* Bonus text shown on the card, scaled by the companion's own level
   (L1 matches the catalog text; L10 ≈ 1.9x). */
function compBonusText(c, lvl){
  const s = 1 + 0.10*(Math.max(1, Math.round(num(lvl, 1)))-1);
  const _active = (typeof activeCompId==='function' && c && activeCompId()===c.id); const m = _active ? compEventMult() : 1; /* v129.56.15 multipliers only for ACTIVE companion; inactive cards stable */
  const d = _active ? hideoutDenMult() : 1; /* v125-fix — MEDIUM-1: the den multiplies the real bonus (compRoleMult), so the card must show it too — a gold companion at den 10 is +12%, not +10% */
  return { gold: '+'+Math.round(10*s*m*d)+'% ذهب', xp: '+'+Math.round(10*s*m*d)+'% خبرة', attack: '+'+Math.round(8*s*m*d)+' هجوم', defense: '+'+Math.round(8*s*m*d)+' دفاع', crit: '+'+Math.round(5*s*m*d)+'% فرصة ضربة حاسمة', energy: '+'+Math.round(5*s*m*d)+' طاقة قصوى', stones: '+'+Math.round(Math.min(35, 15+(Math.max(1, Math.round(num(lvl, 1)))-1)*(20/9)))+'% فرصة سقوط أحجار الظل' }[c.role] || c.bonus;
}
function compDesc(c){ return c.desc || c.bonus; } /* v110 — desc lives on the data entry now (24 companions) */
/* Daily event card (rotates by weekday) + 48h flash-event countdown. */
/* v33 — pro UI: one short sentence per event (the old descs repeated a
   second sentence on every card and filled the screen). */
/* v87 — the three 2x events are WIRED now (they were banner-only since
   v73; v83 removed the promise text because it lied). Sunday = XP,
   Monday = gold, Tuesday = war points. Clan Day (Friday) was already
   wired in v73 via clanDonateMult. v94 — the last three are WIRED now
   too (Wed hunting = contract drop chance ×2, Thu companions = active
   companion effect ×2, Sat bosses = boss loot ×2), so all 7 days have
   a real multiplier and the descs may claim ×2 honestly. Friday stays
   Clan Day; the Full Moon window (all Friday Cairo, contracts ×2 —
   widened from Fri 20:00–22:00 in v103) is a separate time window
   and is NOT renamed. */
const DAILY_EVENTS = [
  { title:'يوم الخبرة', desc:'كل الخبرة ×2 طوال اليوم — من العقود والغارات والتحديات والزعيم.' },
  { title:'يوم الذهب', desc:'الذهب من العقود وزعيم اليوم ×2 طوال اليوم — المضاعفة مضمّنة في الرقم المعروض.' },
  { title:'يوم نقاط الحرب', desc:'نقاط الحرب من العقود والمبارزات الحقيقية ×2 طوال اليوم.' },
  { title:'يوم الصيد', desc:'فرصة سقوط أحجار الظل من العقود ×2 طوال اليوم.' },
  { title:'يوم المرافقين', desc:'مكافأة مرافقك النشط ×2 طوال اليوم.' },
  { title:'يوم الصندوق', desc:'تبرعات صندوق الفصيل تمنح ضعف تقدم مهمة التبرعات طوال اليوم.' },
  { title:'يوم الزعماء', desc:'غنائم الزعماء ×2 طوال اليوم — الزعيم اليومي والكاردينال وزعيم الغارة.' },
];
function dailyEvent(){ const d=new Date(Date.parse(cairoDateStr()+'T12:00:00Z')).getUTCDay(); return DAILY_EVENTS[d] || DAILY_EVENTS[0]; } /* v129.49 Cairo day */
/* v129.28 — Fund Day: «يوم الصندوق» doubles faction-quest q3 progress. */
function isFundDay(){ return dailyEvent().title==='يوم الصندوق'; }
function fundDonateMult(){ return isFundDay()?2:1; }
/* v87 — the three 2x event multipliers. Pure day checks, so they are
   safe to call from any award site (and from the harness, by stubbing
   dailyEvent). v94 — the last three days get the same treatment. */
function isXpDay(){ return dailyEvent().title==='يوم الخبرة'; }
function isGoldDay(){ return dailyEvent().title==='يوم الذهب'; }
function isWarDay(){ return dailyEvent().title==='يوم نقاط الحرب'; }
function isHuntDay(){ return dailyEvent().title==='يوم الصيد'; }
function isCompDay(){ return dailyEvent().title==='يوم المرافقين'; }
function isBossDay(){ return dailyEvent().title==='يوم الزعماء'; }
function xpEventMult(){ return isXpDay()?2:1; }
function goldEventMult(){ return isGoldDay()?2:1; }
function warEventMult(){ return isWarDay()?2:1; }
/* v119 (Batch 2, H-03) — war declarations are REAL now. Before this,
   both declare buttons only toasted: no flag, no timestamp, no ×1.5
   anywhere. The king or the elected leader declares a 2-hour war:
   their own war-points gains are ×1.5, once per week. Code-only, so
   the flag lives in the declarer's own snapshot — the buff is personal
   to the declarer, not faction-wide (a true faction-wide buff needs a
   server record; see the v119 summary). */
function warDeclaredMult(){ return (state && state.warDeclaredUntil && Date.now() < Math.max(0, Math.round(num(state.warDeclaredUntil, 0)))) ? 1.5 : 1; }
function warDeclaredActive(){ return warDeclaredMult() > 1; }
async function declareWarCommon(){
  const wk = weekKey();
  if(state.warDeclaredWeek===wk) return toast('أعلنت الحرب هذا الأسبوع بالفعل — عُد الأسبوع القادم');
  state.warDeclaredWeek = wk;
  state.warDeclaredUntil = Date.now() + 2*60*60*1000;
  logActivity('أعلن حربك (+50% نقاطك) — نقاط حربك +50% لساعتين');
  if(typeof postWarEvent==='function') postWarEvent('war_declare', {}); /* v129.29 ticker */
  await saveCloud(); renderTop(); if(currentScreen==='citywar') renderCityWar();
  toast('أعلنت حرب الفصائل لمدة ساعتين! نقاط حربك +50%');
}
/* ================= v129.29 — جو حرب الفصائل (أفكار 1+2+3) =================
   Mina approved 2026-12-12: (1) شريط أخبار الحرب الحي أعلى المدينة —
   آخر 10 أحداث كبيرة مجمّعة ضد الضوضاء، بلا أخبار مزيفة أبداً؛
   (2) قائمة الثأر في الساحة — آخر 5 هزموك من فصيل عدو، انتقام
   +15 نقطة حرب، سقف 3/يوم، صلاحية 72 ساعة، لا مكافأة ضد أضعف
   بـ10 مستويات أو أكثر؛ (3) لوحة العداوة في المدينة — مصفوفة 4×4
   انتصارات الأسبوع و«عدو الأسبوع» +25% نقاط حرب لا تتراكم مع
   إعلان الحرب +50% (الأعلى فقط). البيانات من pvp_matches (أعمدة
   فصيل/مستوى جديدة SQL 13) وwar_events؛ غياب SQL/الاتصال = بطاقات
   هادئة صادقة، لا محاكاة محلية. */
const WAR_TICKER_MAX = 10, REVENGE_MAX = 5, REVENGE_BONUS = 15;
const REVENGE_DAILY_CAP = 3, REVENGE_TTL_MS = 72*60*60*1000;
const RIVALRY_MIN_MATCHES = 10, RIVALRY_ENEMY_MULT = 1.25;
let warTickerCache = { rows:[], loaded:false, missing:false };
let revengeCache = { rows:[], loaded:false };
let rivalryCache = { matrix:{}, enemy:null, loaded:false, week:'' };
function factionNameById(fid){ const f = D.factions.find(x=>x.id===fid); return f ? f.name : 'فصيل'; }
function districtNameSafe(did){ const d = (D.districts||[]).find(x=>x.id===did); return d ? d.name : 'حي'; }
/* تجميع الشريط: نفس النوع/الفصيل/الحي خلال ساعة من أحدث حدث يبقى
   سطراً واحداً بعدّاد (hits الخادمي + التكرارات المحلية)، ثم آخر 10. */
function aggregateWarEvents(rows){
  const sorted = (rows||[]).filter(r=>r && r.kind).slice().sort((a,b)=> new Date(b.created_at||0) - new Date(a.created_at||0));
  const out = [];
  for(const r of sorted){
    const t = new Date(r.created_at||0).getTime();
    const hit = out.find(o=> o.kind===r.kind && o.faction_id===r.faction_id && (o.district_id||'')===(r.district_id||'') && cleanStr(o.actor_name,'')===cleanStr(r.actor_name,'') && cleanStr(o.detail,'').replace(/\s*\[[0-9a-f-]+\]/i,'')===cleanStr(r.detail,'').replace(/\s*\[[0-9a-f-]+\]/i,'') && Math.abs(o._t - t) <= 24*60*60*1000); /* v129.56.10 same blade news dedupes for a day, not an hour */
    if(hit){ hit.count += Math.max(1, Math.round(num(r.hits, 1))); continue; }
    out.push({ kind:r.kind, faction_id:r.faction_id, target_faction:r.target_faction||null,
      actor_name:cleanStr(r.actor_name,'لاعب'), district_id:r.district_id||null,
      detail:cleanStr(r.detail,''), count:Math.max(1, Math.round(num(r.hits, 1))), _t:t });
    if(out.length >= WAR_TICKER_MAX) break;
  }
  return out;
}
function warEventText(ev){
  const f = factionNameById(ev.faction_id);
  let txt = '';
  if(ev.kind==='district_flip') txt = f+' قلب '+districtNameSafe(ev.district_id);
  else if(ev.kind==='war_declare') txt = ev.actor_name+' أعلن حربك (+50% نقاطك)'+(ev.target_faction?' على '+factionNameById(ev.target_faction):'');
  else if(ev.kind==='war_call') txt = 'نداء حرب من '+f;
  else if(ev.kind==='upset') txt = ev.actor_name+' هزم '+cleanStr(ev.detail,'خصماً أعلى منه');
  else if(ev.kind==='target') txt = f+' يستهدف '+districtNameSafe(ev.district_id)+' — نقاط الحرب ×2';
  else if(ev.kind==='champion') txt = ev.actor_name+' بطل '+f+' الجديد';
  else if(ev.kind==='blade') txt = 'نصل ملك '+f+': '+ev.actor_name+' '+cleanStr(ev.detail,'').replace(/\s*\[[0-9a-f-]+\]/i,''); /* v129.30 */
  else txt = f+' تحرك في الحرب';
  if(ev.count > 1) txt += ' ×'+ev.count;
  return txt;
}
async function postWarEvent(kind, opts){
  opts = opts || {};
  if(!sb || !user || !state) return;
  try{
    await sb.rpc('war_event_post', { p_kind:kind, p_faction:opts.faction||state.faction,
      p_target_faction:opts.targetFaction||null, p_district:opts.district||null, p_detail:opts.detail||'' });
    loaderInvalidate('warTicker');
  }catch(e){ /* SQL 13 not run yet — ticker stays quiet, game unaffected */ }
}
async function loadWarTicker(){
  if(!sb || !user) return;
  const done = loaderGate('warTicker'); if(!done) return;
  try{
    const { data, error } = await sb.from('war_events').select('*').order('created_at',{ascending:false}).limit(30);
    if(error) throw error;
    const rows = aggregateWarEvents(data||[]);
    const changed = stableSig(rows) !== stableSig(warTickerCache.rows);
    warTickerCache = { rows, loaded:true, missing:false };
    if(changed && currentScreen==='citywar') scheduleWarRerender();
  }catch(e){
    warTickerCache = { rows:[], loaded:true, missing:true };
  }finally{ done(); }
}
function warTickerHtml(){
  const rows = warTickerCache.rows || [];
  if(!rows.length) return '<div class="card war-ticker-card"><p class="war-ticker-line"><b>أخبار الحرب</b> · هدوء على الجبهات — أول حدث كبير سيظهر هنا.</p></div>';
  return '<div class="card war-ticker-card"><p class="war-ticker-head"><b>أخبار الحرب</b></p>'
    + [...new Map(rows.map(ev=>[warEventText(ev).replace(/ ×\d+$/,''),ev])).values()].map(ev=>'<p class="war-ticker-line">'+escHtml(warEventText(ev))+'</p>').join('') + '</div>'; /* v129.56.10 identical news lines once */
}
/* --- قائمة الثأر --- */
function revengeEntriesFrom(matches, profilesById, now){
  now = now || Date.now();
  const cleared = (state && state.revengeCleared && typeof state.revengeCleared==='object') ? state.revengeCleared : {};
  const seen = {};
  const out = [];
  const sorted = (matches||[]).slice().sort((a,b)=> new Date(b.created_at||0) - new Date(a.created_at||0));
  for(const m of sorted){
    if(!m || !m.winner_id) continue;
    const t = new Date(m.created_at||0).getTime();
    if(!t || now - t > REVENGE_TTL_MS) continue;
    const prof = (profilesById||{})[m.winner_id] || {};
    const wf = m.winner_faction || prof.faction || null;
    if(!wf || (state && wf===state.faction)) continue;
    if(cleared[m.winner_id] && Math.max(0, Math.round(num(cleared[m.winner_id],0))) >= t) continue;
    if(seen[m.winner_id]) continue;
    seen[m.winner_id] = true;
    out.push({ id:m.winner_id, name:cleanStr(m.winner_name || prof.username, 'لاعب'),
      faction:wf, level:Math.max(1, Math.round(num(prof.level!=null?prof.level:m.winner_level, 1))), /* v129.53 current level, matches arena */
      elo:Math.max(1000, Math.round(num(prof.elo, 1000))), power:Math.max(0, Math.round(num(prof.power, 0))),
      avatar:cleanStr(prof.avatar,'av1'), at:t, expiresAt:t + REVENGE_TTL_MS });
    if(out.length >= REVENGE_MAX) break;
  }
  return out;
}
async function loadRevenge(){
  if(!sb || !user) return;
  const done = loaderGate('revenge'); if(!done) return;
  try{
    const since = new Date(Date.now() - REVENGE_TTL_MS).toISOString();
    const { data, error } = await sb.from('pvp_matches').select('*')
      .eq('loser_id', user.id).gte('created_at', since)
      .order('created_at',{ascending:false}).limit(30);
    if(error) throw error;
    const matches = data || [];
    const ids = [...new Set(matches.map(m=>m.winner_id).filter(Boolean))];
    const byId = {};
    if(ids.length){
      try{
        const { data:profs } = await sb.from('profiles_public').select('id, username, faction, level, elo, power_cache, avatar').in('id', ids); /* v129.56 playtest: revenge power = arena-list power (one source), was snapshot-derived 408 vs list 236 */
        (profs||[]).forEach(p=>{
          byId[p.id] = { username:p.username, faction:p.faction, level:p.level,
            elo:Math.max(1000, Math.round(num(p.elo,1000))), power:Math.max(100+12*Math.max(1,Math.round(num(p.level,1))), Math.round(num(p.power_cache,0))),
            avatar:cleanStr(p.avatar||'av1','av1') }; });
      }catch(e){}
    }
    const rows = revengeEntriesFrom(matches, byId);
    const changed = stableSig(rows) !== stableSig(revengeCache.rows);
    revengeCache = { rows, loaded:true };
    if(changed && currentScreen==='arena') renderArena();
  }catch(e){
    revengeCache = { rows:[], loaded:true };
  }finally{ done(); }
}
function revengeBonusTodayLeft(){
  if(!state) return 0;
  if(state.revengeDay !== todayStr()) return REVENGE_DAILY_CAP;
  return Math.max(0, REVENGE_DAILY_CAP - Math.max(0, Math.round(num(state.revengeCount, 0))));
}
/* مكافأة الثأر عند الفوز: +15 نقطة حرب مرة لكل اسم، سقف 3/يوم،
   ولا مكافأة ضد أضعف منك بـ10 مستويات أو أكثر. يعيد الممنوح. */
function grantRevengeBonus(oppId, oppLevel){
  if(!state || !oppId) return 0;
  const entry = (revengeCache.rows||[]).find(r=>r.id===oppId);
  if(!entry) return 0;
  const lvl = Math.max(1, Math.round(num(oppLevel, entry.level)));
  if(Math.max(1, Math.round(num(state.level,1))) - lvl >= 10){ toast('لا مكافأة ثأر ضد أضعف منك بـ10 مستويات'); return 0; }
  if(revengeBonusTodayLeft() <= 0){ toast('وصلت لحد مكافآت الثأر اليوم'); return 0; }
  state.revengeCleared = (state.revengeCleared && typeof state.revengeCleared==='object') ? state.revengeCleared : {};
  state.revengeCleared[oppId] = Date.now();
  revengeCache.rows = revengeCache.rows.filter(r=>r.id!==oppId);
  if(state.revengeDay !== todayStr()){ state.revengeDay = todayStr(); state.revengeCount = 0; }
  state.revengeCount = Math.max(0, Math.round(num(state.revengeCount,0))) + 1;
  state.warPoints = Math.max(0, Math.round(num(state.warPoints,0))) + REVENGE_BONUS;
  deedBump('revengeWins', 1); /* v129.30 — لقب كاسر الرايات/سيد الثأر */
  trackWarToday(REVENGE_BONUS);
  return REVENGE_BONUS;
}
function revengeCardHtml(){
  const rows = revengeCache.rows || [];
  if(!rows.length) return '<div class="card revenge-card"><h3>ثأرك</h3><p class="muted">لا ثأر عليك الآن.</p></div>';
  const left = revengeBonusTodayLeft();
  return '<div class="card revenge-card"><h3>ثأرك</h3><p class="muted">الفوز على من هزمك: +'+REVENGE_BONUS+' نقطة حرب — باقي اليوم '+left+'/'+REVENGE_DAILY_CAP+'</p>'
    + rows.map(r=>{
      const hrs = Math.max(1, Math.ceil((r.expiresAt - Date.now())/3600000));
      const rec = (state.boardChallenges||{})[r.id] || {};
      const used = (rec.date===todayStr()) ? Math.max(0, Math.round(num(rec.count,0))) : 0;
      const cdLeft=Math.max(0,Math.ceil(((r.at||0)+30*60*1000-Date.now())/60000)); return '<div class="revenge-row"><span class="revenge-name"><b>'+escHtml(r.name)+'</b> <small class="muted">'+escHtml(factionNameById(r.faction))+' · مستوى '+r.level+' · ينتهي بعد '+hrs+' ساعة</small></span>'
        + '<button class="btn small primary" '+((used>=3||cdLeft>0||Math.round(num(state.energy,0))<4)?'disabled':'')+' onclick="window.__revengeFight(\''+r.id+'\')">'+(used>=3?'انتهت تحديات اليوم':cdLeft>0?('الثأر متاح بعد '+cdLeft+' دقيقة'):(Math.round(num(state.energy,0))<4?'تحتاج 4 طاقة':'انتقم · 4 '+energyIcon()))+'</button></div>'; /* v129.55 pair cooldown shown, not dead button */
    }).join('') + '</div>';
}
window.__revengeFight = async (oppId)=>{
  if(!nfBusyStart('revenge')) return toast('الثأر جارٍ الآن…');
  try{ return await revengeFightInner(oppId); } finally { nfBusyEnd('revenge'); }
};
async function revengeFightInner(oppId){
  const r = (revengeCache.rows||[]).find(x=>x.id===oppId);
  if(!r) return toast('انتهى هذا الثأر — افتح الساحة من جديد');
  if(state.energy<4) return toast('طاقة غير كافية (تحتاج 4)');
  const today = todayStr();
  state.boardChallenges = (state.boardChallenges && typeof state.boardChallenges==='object') ? state.boardChallenges : {};
  const rec = state.boardChallenges[oppId] || { date:'', count:0 };
  if(rec.date!==today){ rec.date=today; rec.count=0; }
  if(rec.count>=3) return toast('وصلت للحد اليومي ضد '+r.name+' (3 تحديات) — جرّب غداً');
  toast('بدأ الثأر ضد '+r.name+'…');
  const started = await finishPvp({ player_id:r.id, player_name:r.name, elo:r.elo, power:r.power, faction:r.faction, level:r.level, avatar:r.avatar, revenge:true, onStarted:()=>{ if(typeof frostDailyCount==='function') frostDailyCount('d8', 1); rec.count++; state.boardChallenges[oppId] = rec; if(currentScreen==='arena') renderArena(); } });
  if(!started) return;
  await saveCloud();
};
/* --- لوحة العداوة --- */
function rivalryMatrixFrom(rows){
  const matrix = {};
  D.factions.forEach(a=>{ matrix[a.id] = {}; D.factions.forEach(b=>{ matrix[a.id][b.id] = 0; }); });
  (rows||[]).forEach(r=>{
    if(!r || !matrix[r.winner_faction] || r.winner_faction===r.loser_faction) return;
    if(matrix[r.winner_faction][r.loser_faction]==null) return;
    matrix[r.winner_faction][r.loser_faction] += Math.max(0, Math.round(num(r.wins, 0)));
  });
  return matrix;
}
/* عدو الأسبوع: أكثر فصيل هزم فصيلك، بشرط 10 مبارزات على الأقل
   بين الفصيلين هذا الأسبوع — قبلها أرقام بلا مكافأة. */
function enemyOfWeek(matrix, myFaction){
  if(!matrix || !myFaction) return null;
  let best = null;
  D.factions.forEach(f=>{
    if(f.id===myFaction) return;
    const vsMe = Math.max(0, Math.round(num((matrix[f.id]||{})[myFaction], 0)));
    const mine = Math.max(0, Math.round(num((matrix[myFaction]||{})[f.id], 0)));
    if(vsMe + mine < RIVALRY_MIN_MATCHES || vsMe <= mine) return; /* v129.47 enemy must beat you more */
    if(!best || vsMe > best.wins) best = { faction:f.id, wins:vsMe, total:vsMe+mine };
  });
  return best ? best.faction : null;
}
/* مضاعف نقاط الحرب ضد خصم: إعلان الحرب +50%، عدو الأسبوع +25%،
   حامل نصل الملك +25% — لا يتراكم أيٌّ منها: الأعلى فقط (v129.34). */
/* v129.44 — الحي المستهدف ×2: الأعلى فقط، لا يتراكم مع إعلان
   الحرب +50% ولا عدو الأسبوع +25% ولا نصل الملك +25%. لا مكافأة
   قبل أن يحدّد الزعيم/وزير الحرب حياً (الافتراضي وسط المدينة بلا ×2). */
const TARGET_WAR_MULT = 2;
function targetDistrictId(){ try{ return (typeof councilCache!=='undefined' && councilCache && councilCache.warTarget) || ''; }catch(e){ return ''; } }
function isTargetDistrict(did){ const t = targetDistrictId(); return !!t && did===t; }
function warBonusMult(oppFaction, districtId){
  /* v129.51.1 target x2 stacks partially, capped x2.5 total — declaration/
     rivalry/blade keep value instead of being swallowed. */
  let extra = warDeclaredMult()-1;
  if(oppFaction && rivalryCache.enemy && oppFaction===rivalryCache.enemy) extra=Math.max(extra,RIVALRY_ENEMY_MULT-1);
  if(state && state.kingsBlade) extra=Math.max(extra,BLADE_WAR_MULT-1);
  const base = (districtId && isTargetDistrict(districtId)) ? TARGET_WAR_MULT : 1;
  return Math.min(2.5, base + extra);
}
function warPointsMult(oppFaction,districtId){ return Math.min(2.5, warEventMult()*warBonusMult(oppFaction,districtId)*sanctumWarMult()*potionWarMult()); } /* v129.54 one announced multiplier */
function targetStackNote(){ return 'مضاعف نقاط الحرب الحالي ×'+warPointsMult(null,targetDistrictId()||'downtown').toFixed(2)+' (سقف ×2.5)'; }
async function loadRivalry(){
  if(!sb || !user || !state) return;
  const done = loaderGate('rivalry'); if(!done) return;
  try{
    let rows = null;
    try{
      const { data, error } = await sb.rpc('faction_rivalry_week');
      if(error) throw error;
      rows = data || [];
    }catch(e){ rows = null; }
    if(!rows){
      /* رجوع: حساب من مباريات الأسبوع بأعمدة الفصيل إن وجدت */
      const monday = cairoWeekKey();
      const { data } = await sb.from('pvp_matches').select('winner_faction, loser_faction, created_at')
        .gte('created_at', monday+'T00:00:00+02:00').limit(1000);
      const agg = {};
      (data||[]).forEach(m=>{
        if(!m.winner_faction || !m.loser_faction || m.winner_faction===m.loser_faction) return;
        const k = m.winner_faction+'|'+m.loser_faction;
        agg[k] = agg[k] || { winner_faction:m.winner_faction, loser_faction:m.loser_faction, wins:0 };
        agg[k].wins++;
      });
      rows = Object.values(agg);
    }
    const matrix = rivalryMatrixFrom(rows);
    const enemy = enemyOfWeek(matrix, state.faction);
    const changed = stableSig(matrix) !== stableSig(rivalryCache.matrix) || enemy !== rivalryCache.enemy;
    rivalryCache = { matrix, enemy, loaded:true, week:cairoWeekKey() };
    if(changed && currentScreen==='citywar') scheduleWarRerender();
  }catch(e){
    rivalryCache = { matrix:rivalryMatrixFrom([]), enemy:null, loaded:true, week:cairoWeekKey() };
  }finally{ done(); }
}
function rivalryCardHtml(){
  const matrix = rivalryCache.matrix || rivalryMatrixFrom([]);
  const enemy = rivalryCache.enemy;
  const head = '<tr><th></th>' + D.factions.map(f=>'<th>'+escHtml(f.name)+'</th>').join('') + '</tr>';
  const body = D.factions.map(a=>'<tr><th>'+escHtml(a.name)+(state && a.id===state.faction?' (أنت)':'')+'</th>'
    + D.factions.map(b=> a.id===b.id ? '<td class="muted">—</td>'
      : '<td'+(enemy && a.id===enemy && state && b.id===state.faction ? ' class="rivalry-enemy-cell"' : '')+'>'+Math.max(0, Math.round(num((matrix[a.id]||{})[b.id],0)))+'</td>').join('')
    + '</tr>').join('');
  const enemyLine = enemy
    ? '<p>عدو الأسبوع: <b>'+escHtml(factionNameById(enemy))+'</b> — الفوز عليه +25% نقاط حرب. '+targetStackNote()+'</p>'
    : '<p class="muted">عدو الأسبوع يظهر بعد '+RIVALRY_MIN_MATCHES+' مبارزات بين فصيلك وفصيل عدو هذا الأسبوع.</p>';
  return '<div class="card city-card rivalry-card" data-city-part="rivalry"><h3 class="city-part-title">لوحة العداوة — انتصارات الأسبوع</h3>'
    + '<div class="rivalry-scroll"><table class="rivalry-table">'+head+body+'</table></div>' + enemyLine + '</div>';
}
/* ================= v129.30 — نصل الملك + الألقاب الحية =================
   Mina approved 2026-12-12 (suggester-rare #1+#4): one legendary blade
   per faction, holder known to all, a real documented duel win takes
   it (kings_blade_capture verifies the pvp_matches row server-side),
   6h protection after capture, 72h absence → blade sleeps in an
   announced district (kings_blade_state lazy check), holder perks:
   weapon power = holder-level ladder weapon +15%, +20% contract gold,
   10 shards per holding day, +25% duel war points (highest single
   bonus vs declaration/rivalry), capture bounty 2,000 gold + 20 war
   points paid once by the capture RPC (v129.34). Living titles: ~20 deed titles earned
   automatically, rarity = server holder count. Server unreachable /
   SQL 14 not run = dormant card, no local simulation. */
const BLADE_PROTECT_MS = 6*60*60*1000, BLADE_ABSENT_MS = 72*60*60*1000;
const BLADE_DAILY_SHARDS = 3, /* v129.54 taper uncontested faucet */ BLADE_GOLD_MULT = 1.20, BLADE_CLAIM_MIN_LEVEL = 5;
const BLADE_BOUNTY_GOLD = 2000, BLADE_BOUNTY_WAR = 20, BLADE_WAR_MULT = 1.25; /* v129.34 — تقوية النصل (مينا: «حاسس ملوش لازمة») */
let kingsBladeCache = { rows:[], loaded:false, missing:false };
let livingTitleCounts = { counts:{}, loaded:false };
function deedBump(key, n){
  if(!state) return;
  state.deedStats = (state.deedStats && typeof state.deedStats==='object') ? state.deedStats : {};
  state.deedStats[key] = Math.max(0, Math.round(num(state.deedStats[key], 0))) + Math.max(0, Math.round(num(n, 0)));
}
function deedCount(key){ return Math.max(0, Math.round(num(state && state.deedStats && state.deedStats[key], 0))); }
function bladeRow(factionId){ return (kingsBladeCache.rows||[]).find(r=>r.faction_id===factionId) || null; }
function myBladeRow(){
  if(!user) return null;
  return (kingsBladeCache.rows||[]).find(r=>r.holder_id && String(r.holder_id)===String(user.id)) || null;
}
async function loadKingsBlade(){
  if(!sb || !user || !state) return;
  const done = loaderGate('kingsBlade'); if(!done) return;
  try{
    const { data, error } = await sb.rpc('kings_blade_state');
    if(error) throw error;
    const rows = data || [];
    const changed = stableSig(rows) !== stableSig(kingsBladeCache.rows);
    kingsBladeCache = { rows, loaded:true, missing:false };
    syncBladeHolding();
    if(changed && currentScreen==='citywar') scheduleWarRerender();
  }catch(e){
    kingsBladeCache = { rows:[], loaded:true, missing:true };
  }finally{ done(); }
}
/* مزامنة حالة الحامل المحلية مع الخادم + شظايا يوم الاحتفاظ (5/يوم
   قاهرة، مرة واحدة بمزلاج bladeShardDay). */
function syncBladeHolding(){
  if(!state || !user) return;
  const mine = myBladeRow();
  const before = state.kingsBlade ? state.kingsBlade.faction : null;
  let bladeGranted = false; /* v129.41 H1 */
  if(mine){
    state.kingsBlade = { faction:mine.faction_id,
      since: mine.captured_at ? new Date(mine.captured_at).getTime() : Date.now() };
    const today = cairoDateStr();
    if(state.bladeShardDay !== today){
      const grantBlade = async ()=>{ if(!(await nfClaim('blade_daily','blade:'+today, 0, BLADE_DAILY_SHARDS, 0, ()=>{ state.bladeShardDay=today; saveCloud(); }))) return; state.bladeShardDay=today; bladeGranted=true; /* v129.47 latch after grant */ state.shards = Math.max(0, Math.round(num(state.shards, 0))) + BLADE_DAILY_SHARDS; /* v129.43 */
        logActivity('نصل الملك: +'+BLADE_DAILY_SHARDS+' شظايا عن يوم احتفاظ');
        toast('نصل الملك معك — +'+BLADE_DAILY_SHARDS+' شظايا اليوم'); renderTop(); saveCloud(); };
      if(sb && user){ sb.rpc('kings_blade_daily_claim').then(({data,error})=>{
        if(!error && data && data.ok) grantBlade();
        else if(error) grantBlade(); /* pre-SQL fallback, local latch above */
        else { state.bladeShardDay=today; saveCloud(); } /* already claimed server-side */
      }).catch(()=>grantBlade()); }
      else grantBlade();
    }
  } else if(kingsBladeCache.loaded && !kingsBladeCache.missing){
    state.kingsBlade = null;
  }
  if(bladeGranted || before !== (state.kingsBlade ? state.kingsBlade.faction : null)){ renderTop(); saveCloud(); } /* v129.41 H1: save on grant, reload cannot re-grant */
}
function cairoDateStr(){
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone:'Africa/Cairo', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(typeof nowDate==='function'?nowDate():new Date());
  const get = t => parts.find(p=>p.type===t).value;
  return get('year')+'-'+get('month')+'-'+get('day');
}
/* الاستيلاء بعد فوز حقيقي على الحامل: الخادم يتحقق من صف المباراة
   والحماية وفارق المستوى وتبادل الزوج. الفشل صامت إلا رسائل الحماية. */
async function tryBladeCapture(oppId, matchId){
  if(!sb || !user || !state || !oppId || !matchId) return;
  const row = (kingsBladeCache.rows||[]).find(r=>r.holder_id && String(r.holder_id)===String(oppId));
  if(!row) return;
  try{
    const { data, error } = await sb.rpc('kings_blade_capture', { p_faction:row.faction_id, p_match_id:matchId });
    if(error) throw error;
    if(data && data.ok){
      deedBump('bladeCaptures', 1);
      /* v129.34 — مكافأة الانتزاع مرة واحدة: الخادم يثبّت القيم في رد
         الـRPC (2000 ذهب + 20 نقطة حرب) والانتقال نفسه يمنع التكرار
         (إعادة النداء = already_holder)؛ لا مكافأة لاستلام النائم. */
      const bountyGold = Math.max(0, Math.round(num(data.bounty_gold, 0)));
      const bountyWar = Math.max(0, Math.round(num(data.bounty_war, 0)));
      if(bountyGold>0){ state.gold = Math.max(0, Math.round(num(state.gold,0))) + bountyGold; trackGold(bountyGold); }
      if(bountyWar>0){ state.warPoints = Math.max(0, Math.round(num(state.warPoints,0))) + bountyWar; trackWarToday(bountyWar); }
      toast('انتزعت نصل ملك '+factionNameById(row.faction_id)+'! مكافأة الانتزاع +'+fmt(bountyGold)+' ذهب و+'+bountyWar+' نقطة حرب، وحمايتك 6 ساعات');
      logActivity('انتزعت نصل ملك '+factionNameById(row.faction_id)+' — مكافأة +'+fmt(bountyGold)+' ذهب و+'+bountyWar+' نقطة حرب');
      loaderInvalidate('kingsBlade'); loaderInvalidate('warTicker');
      await loadKingsBlade();
      checkLivingTitles();
      saveCloud(); renderTop();
    } else if(data && data.error==='protected'){
      toast('نصل الملك محمي الآن — حماية الحامل 6 ساعات بعد الاستيلاء');
    }
  }catch(e){ /* SQL 14 not run yet — duel rewards unaffected */ }
}
window.__claimBlade = async (factionId)=>{
  if(!sb || !user) return toast('النصل غير متاح حالياً — تحقق من الاتصال');
  if(Math.max(1, Math.round(num(state.level, 1))) < BLADE_CLAIM_MIN_LEVEL)
    return toast('استلام النصل النائم يحتاج مستوى '+BLADE_CLAIM_MIN_LEVEL);
  try{
    const { data, error } = await sb.rpc('kings_blade_claim', { p_faction:factionId });
    if(error) throw error;
    if(data && data.ok){
      deedBump('bladeCaptures', 1);
      toast('استيقظ نصل ملك '+factionNameById(factionId)+' في يدك! حمايتك 6 ساعات');
      logActivity('استلمت نصل ملك '+factionNameById(factionId)+' النائم');
      loaderInvalidate('kingsBlade'); loaderInvalidate('warTicker');
      await loadKingsBlade();
      checkLivingTitles();
      saveCloud(); renderTop(); renderCityWar();
    } else {
      toast('سبقك لاعب آخر إلى النصل');
      loaderInvalidate('kingsBlade'); loadKingsBlade();
    }
  }catch(e){ toast('تعذّر استلام النصل — حاول لاحقاً'); }
};
function bladeProtectedLeftMs(row, now){
  if(!row || !row.protected_until) return 0;
  return Math.max(0, new Date(row.protected_until).getTime() - (now || Date.now()));
}
window.__attackBladeHolder = async (factionId)=>{
  const r = bladeRow(factionId);
  if(!r || !r.holder_id) return toast('لا حامل لهذا النصل الآن');
  if(user && String(r.holder_id)===String(user.id)) return toast('النصل معك بالفعل');
  const prot = bladeProtectedLeftMs(r);
  if(prot>0) return toast('الحامل محمي — تنتهي الحماية بعد '+Math.max(1,Math.ceil(prot/3600000))+' ساعة');
  if(Math.max(1,Math.round(num(r.holder_level,1))) - Math.max(1,Math.round(num(state.level,1))) > 10) return toast('فرق المستوى كبير — ارفع مستواك أولاً');
  if(state.energy<4) return toast('طاقة غير كافية (تحتاج 4)');
  if(!sb || !user) return toast('المبارزة تحتاج السحابة');
  let opp=null;
  try{ const {data,error}=await sb.from('profiles').select('id,username,faction,level,snapshot').eq('id',r.holder_id).maybeSingle(); if(error) throw error; opp=data; }catch(e){ return toast('تعذّر تحميل بيانات الحامل — حاول لاحقاً'); }
  if(!opp) return toast('تعذّر تحميل بيانات الحامل — حاول لاحقاً');
  if(factionId===state.faction) return toast('هذا نصل فصيلك — اهجم على نصال الفصائل الأخرى'); /* v129.53 holder may be same-faction holding enemy blade */
  const snap=(opp.snapshot&&typeof opp.snapshot==='object')?opp.snapshot:{};
  const today=todayStr();
  state.boardChallenges=(state.boardChallenges&&typeof state.boardChallenges==='object')?state.boardChallenges:{};
  const rec=state.boardChallenges[opp.id]||{date:'',count:0};
  if(rec.date!==today){ rec.date=today; rec.count=0; }
  if(rec.count>=3) return toast('وصلت للحد اليومي ضد '+cleanStr(opp.username,'لاعب')+' (3 تحديات)');
  const started=await finishPvp({ player_id:opp.id, player_name:cleanStr(opp.username,'لاعب'), elo:Math.max(100,Math.round(num(snap.elo,1000))), power:Math.max(1,Math.round(num(snap.power, num(r.holder_power,100)))), faction:opp.faction, level:Math.max(1,Math.round(num(opp.level,1))), avatar:cleanStr(snap.avatar,''), onStarted:()=>{ if(typeof frostDailyCount==='function') frostDailyCount('d8',1); rec.count++; state.boardChallenges[opp.id]=rec; if(currentScreen==='citywar') renderCityWar(); } });
  if(!started) return;
  await saveCloud();
};
function kingsBladeCardHtml(){
  const rows = kingsBladeCache.rows || [];
  const head = '<h3 class="city-part-title">نصل الملك</h3>';
  if(kingsBladeCache.missing || !rows.length)
    return '<div class="card city-card kings-blade-card" data-city-part="blade">'+head
      + '<p class="muted">النصال نائمة الآن — ستستيقظ قريباً.</p></div>';
  const lines = D.factions.map(f=>{
    const r = bladeRow(f.id);
    if(!r) return '';
    if(r.holder_id){
      const mine = user && String(r.holder_id)===String(user.id);
      const prot = bladeProtectedLeftMs(r);
      const protTxt = prot>0 ? ' · محمي '+Math.max(1, Math.ceil(prot/3600000))+' ساعة' : (f.id===state.faction?' · من فصيلك':' · بلا حماية — اهزمه وانتزعه');
      const _lvlGap = Math.max(1,Math.round(num(r.holder_level,1))) - Math.max(1,Math.round(num(state.level,1)));
      const _rec=(state.boardChallenges||{})[r.holder_id]; const _dailyFull=_rec&&_rec.date===todayStr()&&_rec.count>=3; const _blocked = mine ? '' : (f.id===state.faction ? 'الحامل من فصيلك' : (myBladeRow() ? 'معك نصل بالفعل' : (_dailyFull ? 'حد اليوم 3/3' : (!sb||!user ? 'تحتاج اتصالاً' : (prot>0 ? 'محمي '+Math.max(1, Math.ceil(prot/3600000))+' ساعة' : (_lvlGap>10 ? 'فرق مستوى كبير' : (Math.round(num(state.energy,0))<4 ? 'تحتاج 4 طاقة' : ''))))))); /* v129.49 E-M5 */
      const _atk = mine ? '' : (_blocked ? '<button class="btn small" disabled>'+_blocked+'</button>' : '<button class="btn small primary" onclick="window.__attackBladeHolder(\''+f.id+'\')">اهجم · 4 '+energyIcon()+'</button>');
      return '<div class="blade-row"><span class="blade-faction">'+escHtml(f.name)+'</span>'
        + '<span class="blade-holder">'+escHtml(cleanStr(r.holder_name,'لاعب'))+(mine?' (أنت)':'')
        + ' <small class="muted">مستوى '+(mine?Math.max(1,Math.round(num(state.level,1))):Math.max(1, Math.round(num(r.holder_level,1))))+protTxt+'</small>' /* v129.56.9 holder_level stale for self */
        + (mine?'':' <span class="blade-bounty">مكافأة الانتزاع '+fmt(BLADE_BOUNTY_GOLD)+' ذهب</span>')+'</span>'+_atk+'</div>'; /* v129.47 attack button */
    }
    return '<div class="blade-row"><span class="blade-faction">'+escHtml(f.name)+'</span>'
      + '<span class="blade-holder">نائم في '+escHtml(districtNameSafe(r.dormant_district))+'</span>' /* v129.56.12 faction column already names it; repeated phrase made two dormant blades in one district look duplicated */
      + (Math.max(1,Math.round(num(state.level,1)))<5 ? '<button class="btn small" disabled>يتطلب مستوى 5</button>' : (myBladeRow() ? '' : '<button class="btn small primary" onclick="window.__claimBlade(\''+f.id+'\')">استلمه</button>')) + '</div>';
  }).join('');
  const mine = myBladeRow();
  const perks = mine
    ? '<p class="blade-perks">النصل معك (لا يمكنك حمل نصل ثانٍ): قوة سلاح '+bladePowerForLevel(state.level)+' · +20% ذهب عقود · +25% نقاط حرب المبارزات · +'+BLADE_DAILY_SHARDS+' شظايا كل يوم. غيابك 72 ساعة يرجعه نائماً.</p>'
    : '<p class="muted">اهزم الحامل لتنتزع نصله وتكسب مكافأة '+fmt(BLADE_BOUNTY_GOLD)+' ذهب و+'+BLADE_BOUNTY_WAR+' نقطة حرب: قوة سلاح +15%، +20% ذهب عقود، +25% نقاط حرب (قوة السلاح أرضية: الأقوى بين سلاحك وسلّم مستواك ×1.15)، +'+BLADE_DAILY_SHARDS+' شظايا يومياً. '+targetStackNote()+'</p>';
  return '<div class="card city-card kings-blade-card" data-city-part="blade">'+head
    + '<div class="blade-top">'+imgTag('kings-blade','blade-img','نصل الملك')+'<div class="blade-lines">'+lines+'</div></div>'
    + perks + '</div>';
}
/* --- الألقاب الحية --- */
function livingTitleProgress(id){
  const d = (k)=>deedCount(k);
  switch(id){
    case 'king-slayer': return d('leaderWins');
    case 'blade-bearer': return d('bladeCaptures');
    case 'crown-thief': return d('bladeCaptures');
    case 'sleepless': return Math.max(0, Math.round(num(state && state.loginReward && state.loginReward.streak, 0)));
    case 'oath-breaker': return Math.max(0, Math.round(num(state && state.factionChangesThisSeason, 0)));
    case 'banner-breaker': return d('revengeWins');
    case 'giant-hunter': return d('upsetWins');
    case 'vengeance-lord': return d('revengeWins');
    case 'relentless': return Math.max(0, Math.round(num(state && state.realPvpWins, 0)));
    case 'arena-legend': return Math.max(0, Math.round(num(state && state.realPvpWins, 0)));
    case 'war-collector': return Math.max(0, Math.round(num(state && state.warPoints, 0)));
    case 'city-voice': return Math.max(0, Math.round(num(state && state.warPoints, 0)));
    case 'contract-man': return Math.max(0, Math.round(num(state && state.contractsDone, 0)));
    case 'contract-shadow': return Math.max(0, Math.round(num(state && state.contractsDone, 0)));
    case 'raid-conqueror': return Math.max(0, Math.round(num(state && state.raidWins, 0)));
    case 'night-friend': return Math.max(0, Math.round(num(state && state.loginReward && state.loginReward.streak, 0)));
    case 'city-son': return Math.max(1, Math.round(num(state && state.level, 1)));
    case 'level-lord': return Math.max(1, Math.round(num(state && state.level, 1)));
    case 'nemesis-foe': return Math.max(0, Math.round(num(state && state.nemesis && state.nemesis.defeats, 0)));
    case 'tower-climber': return Math.max(0, Math.round(num(state && state.tower && state.tower.best, 0)));
    case 'faction-generous': return d('donations');
    default: return 0;
  }
}
function livingTitleMet(t){ return livingTitleProgress(t.id) >= t.target; }
/* اكتساب تلقائي: أي لقب حي تحقق شرطه يُمنح فوراً (مرة واحدة،
   grantTitle يمنع التكرار) ويُسجل خادمياً لعدّاد الندرة. */
function checkLivingTitles(){
  if(!state) return [];
  const got = [];
  (D.livingTitles||[]).forEach(t=>{
    if(!(state.titles||[]).includes(t.name) && livingTitleMet(t)){
      if(grantTitle(t.name)){ got.push(t); claimLivingTitleServer(t.id); }
    }
  });
  if(got.length){
    got.forEach(t=>toast('لقب حي جديد: «'+t.name+'» — '+t.desc));
    logActivity('لقب حي جديد: '+got.map(t=>t.name).join('، '));
    renderTop(); saveCloud();
  }
  return got;
}
async function claimLivingTitleServer(titleId){
  if(!sb || !user) return;
  try{ await sb.rpc('living_title_claim', { p_title:titleId }); loaderInvalidate('livingTitles'); }
  catch(e){ /* SQL 14 not run yet — title stays local, rarity hidden */ }
}
async function loadLivingTitleCounts(){
  if(!sb || !user) return;
  const done = loaderGate('livingTitles'); if(!done) return;
  try{
    const { data, error } = await sb.rpc('living_title_counts');
    if(error) throw error;
    const counts = {};
    (data||[]).forEach(r=>{ counts[r.title_id] = Math.max(0, Math.round(num(r.holders, 0))); });
    const changed = stableSig(counts) !== stableSig(livingTitleCounts.counts);
    livingTitleCounts = { counts, loaded:true };
    if(changed && currentScreen==='quests') renderQuests();
  }catch(e){
    livingTitleCounts = { counts:{}, loaded:true };
  }finally{ done(); }
}
function livingTitlesHtml(){
  if(typeof loadLivingTitleCounts==='function') loadLivingTitleCounts();
  const owned = state.titles||[];
  const rows = (D.livingTitles||[]).map(t=>{
    const has = owned.includes(t.name);
    const active = state.activeTitle===t.name;
    const prog = Math.min(t.target, livingTitleProgress(t.id));
    const holders = livingTitleCounts.counts[t.id];
    const rarity = livingTitleCounts.loaded
      ? ' · يحمله '+fmt(Math.max(0, Math.round(num(holders, 0))))+' لاعب' : '';
    return '<div class="living-title-row"><span class="living-title-main"><b>'+escHtml(t.name)+'</b>'
      + ' <small class="muted">'+escHtml(t.desc)+' · '+fmt(prog)+'/'+fmt(t.target)+rarity+'</small></span>'
      + (has ? '<button class="btn small'+(active?' primary':'')+'" onclick="window.__setTitle(\''+t.name+'\')">'+(active?'معروض':'اعرضه')+'</button>' : '')
      + '</div>';
  });
  return '<p class="muted living-titles-head">الألقاب الحية:</p>' + rows.slice(0,5).join('') + (rows.length>5?'<details><summary>كل الألقاب الحية ('+rows.length+')</summary>'+rows.slice(5).join('')+'</details>':'');
}
function huntEventMult(){ return isHuntDay()?2:1; }
function compEventMult(){ return isCompDay()?2:1; }
function bossEventMult(){ return isBossDay()?2:1; }
/* v94 — one source of truth for the ×2 claim of each event (the banner
   line AND the week calendar both use it). Every event is wired now,
   so every title has a real claim; an unknown title returns ''. */
function eventMultText(ev){
  switch((ev||{}).title){
    case 'يوم الخبرة': return 'كل الخبرة ×2';
    case 'يوم الذهب': return 'الذهب من العقود وزعيم اليوم ×2 (مضمّن في الرقم)';
    case 'يوم نقاط الحرب': return 'نقاط حرب المبارزات ×2';
    case 'يوم الصيد': return 'فرصة سقوط أحجار الظل من العقود ×2';
    case 'يوم المرافقين': return 'مكافأة مرافقك النشط ×2';
    case 'يوم الصندوق': return 'تقدم مهمة التبرعات ×2';
    case 'يوم الزعماء': return 'غنائم الزعماء ×2';
    default: return '';
  }
}
/* Honest banner line: returns text ONLY on days where a multiplier is
   REALLY applied. Since v94 that is all 7 days. */
function eventMultLine(){
  const t = eventMultText(dailyEvent());
  return t ? 'مفعّل الآن: '+t : '';
}
/* flashCountdown removed fix pass 2 — the companion offer is permanent; a resetting 48h countdown was fake urgency. */
/* v90 — the king card was removed from the Leaderboard (it showed the
   fake seeded name 'Petra Hale' and its duel was a dice roll, not real
   PvP). v99 — the ladder crown 👑 goes ONLY to the true current-season
   king from the Hall's data (currentKingId), never to row #1
   automatically. The king loader (kingCache / state.king) still feeds
   the «ملك المدينة» title grant — do not remove. */
/* v65 — the player's own profile card (name/avatar/faction/level + edit button) lived inside kingCardHtml(), so it showed on the Leaderboard. Mina: it belongs on Character, under the hero card.
   v104 — Mina (2026-12-06): the card belongs in Settings ONLY, so it moved off Character. showEdit=false in Settings (the edit controls are right below it — a button back to Settings would be pointless). */
function playerProfileCardHtml(showEdit){
  const f = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  const av = D.avatars.find(a=>a.id===(state.avatar||'av1'));
  /* v129.7 — council badge on my own profile: the leader's crown, or this
     week's council role (the war commander shows his title «قائد حرب
     الفصيل»). The leader title is not duplicated: the crown IS his badge. */
  const myRole = (typeof myCouncilRole==='function'?myCouncilRole():'');
  const roleBadge = ((typeof isPlayerLeader==='function' && isPlayerLeader()) ? '<span class="title-badge">'+ic('crown')+' زعيم الفصيل</span>' : (myRole ? councilRoleBadge(myRole) : ''));
  return `<div class="card player-king-card"><div class="king-top"><div class="king-text"><h3 class="player-king-name">${cleanStr(state.name, 'لاعب')}</h3><p>${av?av.name:''} · ${FACTION_ICONS[f.id]} ${f.name} · المستوى ${Math.max(1, Math.round(num(state.level, 1)))}</p>${roleBadge}</div><div class="king-avatar${frameClass()}">${avatarImg(av)}</div></div>${showEdit===false?'':'<button class="btn edit-profile-btn" onclick="window.__goScreen(\'settings\')">تعديل الاسم والصورة</button>'}</div>`;
}

/* v129.53 — Mina approved frost final-days announcement in-game.
   Short version of nightfall-frost-final-days-announcement.md.
   Playable to Thu 17 Dec, Fri 18 city war, claims before Mon 21 Dec
   (claimEnd = 21 Dec 00:00 Cairo, so last claim day is Sun 20). */
function frostFinalBannerHtml(){
  if(!state || state.frostFinalDismissed==='frost-742-final') return '';
  if(!(isFrostEventNow() || isFrostClaimGrace())) return '';
  if(isFrostClaimGrace()) return `<div class="card event-card frost-final-card"><button class="leader-call-dismiss frost-final-dismiss" aria-label="إخفاء الإعلان" onclick="window.__dismissFrostFinal()">×</button><div class="event-strip"><div class="event-txt"><h3>${ic('snowflake')} فترة استلام جوائز الصقيع</h3><p>انتهى اللعب — استلم مكافآتك واصرف عملات الصقيع في متجر الحدث قبل نهاية <b>الأحد 20 ديسمبر</b>.</p></div></div></div>`;
  return `<div class="card event-card frost-final-card"><button class="leader-call-dismiss frost-final-dismiss" aria-label="إخفاء الإعلان" onclick="window.__dismissFrostFinal()">×</button><div class="event-strip"><div class="event-txt"><h3>${ic('snowflake')} آخر أيام أسبوع الصقيع!</h3><p>ملك الصقيع بيودّع <b>الخميس 17 ديسمبر</b> — اضرب، اجمع عملات الصقيع، واصرفها في متجر الحدث قبل القفل، ومتخليش مهامك اليومية تروح عليك.</p><p class="muted">الجمعة 18 ديسمبر حرب المدينة، والجوائز تُستلم حتى نهاية الأحد 20 ديسمبر.</p></div></div></div>`;
}
window.__dismissFrostFinal = ()=>{ if(state){ state.frostFinalDismissed='frost-742-final'; saveSoon(); } if(typeof renderCharacter==='function') renderCharacter(); };

function eventCardsHtml(){
  const ev = dailyEvent();
  const ml = eventMultLine();
  const tomorrow = DAILY_EVENTS[(new Date(Date.parse(cairoDateStr()+'T12:00:00Z')).getUTCDay()+1)%7] || DAILY_EVENTS[0];
  const frost = (typeof isFrostEventNow==='function' && isFrostEventNow()) ? ' · أسبوع الصقيع جارٍ' : '';
  const war = isFridayCairo() ? ' · حرب المدينة الليلة 20:00–22:00' : ' · حرب المدينة الجمعة 20:00';
  return (typeof frostFinalBannerHtml==='function'?frostFinalBannerHtml():'')+`<div class="card event-card event-xp"><div class="event-strip"><div class="event-txt"><h3>حدث الأسبوع: ${ev.title}${ml?' · '+ml:''}</h3><p class="muted">غداً: ${tomorrow.title}${war}${frost}</p></div></div></div>`+(typeof seasonalBossTeaserHtml==='function'?seasonalBossTeaserHtml():''); /* v129.49 E-L8 teaser wired */
}
/* v129.22 — Mina (2026-12-12): the full «أحداث الأسبوع» listing is
   REMOVED; only today's active event shows (banner + one line in
   «يومك» with a one-line «غداً» preview). Multiplier logic unchanged. */
/* v129.22.1 — Mina (2026-12-12): city activity feed REMOVED entirely
   (card, online count, feed queries). Announcements (event banner,
   frost tier-death banner, war results) never depended on it. */
function districtNameById(id){ const d=(D.districts||[]).find(x=>x.id===id); return d?d.name:(id||'حي'); }
/* v129.11 (playtest #1) — كل طلب شبكة بمهلة: postgrest-js بلا مهلة
   افتراضية، فطلب متعثّر على 4G كان يعلّق الهيكل إلى الأبد. withTimeout
   يرفض بعد ms (لا يلغي الطلب تحته — بل يحرّر الـ await ليصل إلى
   catch/البديل)، وtimedQuery يلغي الطلب فعلياً عبر abortSignal حيث
   يدعمه البنّاء. */
function withTimeout(promise, ms, label){
  let t;
  const timeout = new Promise((_, rej)=>{ t = setTimeout(()=>rej(new Error('timeout:'+(label||'request'))), ms); });
  return Promise.race([promise, timeout]).finally(()=>clearTimeout(t));
}
function timedQuery(builder, ms, label){
  // postgrest-js: .abortSignal(signal) مدعوم على كل بنّاء select/insert/update/delete/rpc.
  try{
    const c = new AbortController();
    const t = setTimeout(()=>c.abort(), ms);
    const q = (typeof builder.abortSignal==='function') ? builder.abortSignal(c.signal) : builder;
    return Promise.resolve(q).finally(()=>clearTimeout(t));
  }catch(e){ return withTimeout(Promise.resolve(builder), ms, label); }
}
const NET_TIMEOUT_MS = 8000;   // مهلة كل استدعاء شبكة في محمّلات الشاشات
/* v129.11 — عزل كل محمّل خلفية: رفض وعد لا يُسكت بصمت ولا يوقف إخوته. */
function bgLoad(fn, label){
  try{
    const p = fn();
    if(p && typeof p.catch==='function') p.catch(e=>console.warn('[v129.11] loader failed:', label, e && e.message));
  }catch(e){ console.warn('[v129.11] loader threw:', label, e && e.message); }
}
/* v129.17 fix pass 2 (war-screen hang, playtests 2026-12-11/12) — every
   war/clan render re-fired ~12 async loaders; most had no in-flight guard
   and no TTL, and each completion that saw a changed signature re-rendered,
   re-firing all loaders again until the renderer died (worst for clan
   accounts, whose full loader set runs). loaderGate gives every loader the
   loadCouncil pattern: one in-flight fetch per key + 30s TTL for
   render-triggered loads. Freshness after user actions is preserved two
   ways: mutations update their local cache optimistically (treasury, chat,
   quest progress, clan points) and handlers that change server state call
   loaderInvalidate() so the next render refetches at once. */
const _loaderGuards = {};
const LOADER_TTL_MS = 30000;
function loaderGate(key){
  const g = _loaderGuards[key] || (_loaderGuards[key] = { inflight:false, at:0 });
  if(g.inflight) return null;
  if(g.at && Date.now() - g.at < LOADER_TTL_MS) return null;
  g.inflight = true;
  return ()=>{ g.inflight = false; g.at = Date.now(); };
}
function loaderInvalidate(){
  for(let i=0;i<arguments.length;i++){ const g=_loaderGuards[arguments[i]]; if(g) g.at = 0; }
}
/* Key-order-stable signature: DB rows without ORDER BY can return in a
   different order each fetch, and plain JSON.stringify then reads as a
   change and re-renders forever. Sort object keys recursively. */
function stableSig(v){
  if(v===null || typeof v!=='object') return JSON.stringify(v);
  if(Array.isArray(v)) return '['+v.map(stableSig).join(',')+']';
  return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stableSig(v[k])).join(',')+'}';
}
/* Trailing 300ms debounce for loader-driven war re-renders: completions
   arrive as separate macrotasks, so microtask coalescing (v129.11) still
   painted once per loader. User actions render synchronously as before;
   only background loader completions go through here. */
let _warRerenderTimer = null;
function scheduleWarRerender(){
  if(_warRerenderTimer) clearTimeout(_warRerenderTimer);
  _warRerenderTimer = setTimeout(()=>{ _warRerenderTimer = null; if(currentScreen==='citywar') renderCityWar(); }, 300);
}
/* v94 — living background: slow ember/ash particles behind the home
   cards. The canvas lives inside the character screen template, so it
   is destroyed with the screen's innerHTML on every render and
   re-bound by startEmbers() (called at the end of renderCharacter);
   particles persist in module state so re-renders don't reset them.
   Cheap by design: ≤26 tiny dots, one rAF loop, paused when the
   screen is hidden or the tab is backgrounded; off entirely with
   prefers-reduced-motion (one static draw). */
let emberParticles = null, emberRaf = 0, emberGen = 0, emberVisHandler = false;
function emberCountFor(w){ return Math.max(14, Math.min(26, Math.floor(w/16))); }
function emberInit(w, h, rnd){
  const n = emberCountFor(w); const ps = [];
  for(let i=0;i<n;i++) ps.push({ x: rnd()*w, y: rnd()*h, r: 1+rnd()*2.5, vy: 5+rnd()*12, ph: rnd()*Math.PI*2, sw: 6+rnd()*10, a: 0.10+rnd()*0.22, gold: rnd()<0.7 });
  return ps;
}
function emberStep(ps, w, h, dt, rnd){
  const R = rnd || Math.random;
  for(const p of ps){
    p.y -= p.vy*dt; p.ph += dt*0.6; p.x += Math.sin(p.ph)*p.sw*dt;
    if(p.y < -6){ p.y = h+6; p.x = R()*w; }
    if(p.x < -6) p.x = w+6; if(p.x > w+6) p.x = -6;
  }
  return ps;
}
function emberDraw(ctx, ps, w, h){
  ctx.clearRect(0, 0, w, h);
  for(const p of ps){
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(p.ph)*4, p.y, p.r, 0, Math.PI*2);
    ctx.fillStyle = p.gold ? 'rgba(212,175,55,'+p.a+')' : 'rgba(192,57,43,'+p.a+')';
    ctx.fill();
  }
}
function startEmbers(){
  const cv = byId('ember-canvas'); if(!cv || typeof cv.getContext!=='function') return;
  const ctx = cv.getContext('2d'); if(!ctx) return;
  const w = Math.max(1, Math.round(num(cv.clientWidth || 0, 0))) || 360;
  const h = Math.max(1, Math.round(num(cv.clientHeight || 0, 0))) || 600;
  cv.width = w; cv.height = h;
  if(!emberParticles || emberParticles.length!==emberCountFor(w)) emberParticles = emberInit(w, h, Math.random);
  const reduced = (typeof matchMedia==='function') && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){ emberDraw(ctx, emberParticles, w, h); return; }
  if(!emberVisHandler && typeof document!=='undefined' && typeof document.addEventListener==='function'){
    emberVisHandler = true;
    document.addEventListener('visibilitychange', ()=>{ if(!document.hidden && currentScreen==='character') startEmbers(); });
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden && typeof state!=='undefined' && state) saveCloud(); }); /* v129.55 persist before reload/close */
    window.addEventListener('pagehide', ()=>{ if(typeof state!=='undefined' && state) saveCloud(); });
  }
  const gen = ++emberGen;
  if(emberRaf && typeof cancelAnimationFrame==='function') cancelAnimationFrame(emberRaf);
  let last = Date.now();
  const tick = ()=>{
    if(gen!==emberGen) return;
    if(currentScreen!=='character' || (typeof document!=='undefined' && document.hidden)){ emberRaf=0; return; }
    const now = Date.now(); const dt = Math.min(0.1, Math.max(0, (now-last)/1000)); last = now;
    emberStep(emberParticles, w, h, dt, Math.random);
    emberDraw(ctx, emberParticles, w, h);
    emberRaf = (typeof requestAnimationFrame==='function') ? requestAnimationFrame(tick) : 0;
  };
  emberRaf = (typeof requestAnimationFrame==='function') ? requestAnimationFrame(tick) : 0;
}
function stopEmbers(){
  emberGen++;
  if(emberRaf && typeof cancelAnimationFrame==='function') cancelAnimationFrame(emberRaf);
  emberRaf = 0;
}
/* v53 — flash offer: the player's faction ATTACK companion (shadow:
   «ذئبة القمر الدموي», the wolf behind the card's image) for 600 gold +
   4 scrap — v69: it MUST be cheaper than the 900 🪙 list price (it was
   1200 + 8, i.e. MORE expensive than buying the wolf normally — a
   backwards "discount"). The button was dead (no handler existed); it
   now buys the companion and activates it. v110 — the offer follows the
   player's faction (attack role), not the old shared cp3. */
window.__flash = async ()=>{
  const fc = compByRole(state.faction, 'attack');
  if(!fc) return;
  if((state.companions||[]).includes(fc.id)) return toast('لديك «'+fc.name+'» بالفعل ✓');
  if(state.gold<600) return toast('ذهب غير كافٍ (تحتاج 600)');
  if((state.scrap||0)<4) return toast('أحجار الظل غير كافية (تحتاج 4)');
  const cur=(D.companions||[]).find(c=>c.id===state.activeCompanion);
  if(cur && cur.id!==fc.id){ showModal('<h3>عرض «'+fc.name+'»</h3><p>600 ذهب + 4 أحجار · يبدأ مستوى 1.</p><p class="req-lock">تنبيه: مرافقك النشط «'+cur.name+'» مستوى '+Math.max(1,Math.round(num((state.companionLevels||{})[cur.id],1)))+'. التفعيل الفوري سيبدّله.</p><button class="btn primary" onclick="window.__confirmFlash(1)">اشترِ وفعّله بدلاً منه</button> <button class="btn" onclick="window.__confirmFlash(0)">اشترِ بدون تفعيل</button> <button class="btn" onclick="document.getElementById(\'modal\').classList.add(\'hidden\')">إلغاء</button>'); return; }
  return window.__confirmFlash(1);
};
window.__confirmFlash = async (activate)=>{ const fc=compByRole(state.faction,'attack'); if(!fc) return; if((state.companions||[]).includes(fc.id)) return toast('لديك «'+fc.name+'» بالفعل ✓'); if(state.gold<600) return toast('ذهب غير كافٍ (تحتاج 600)'); if((state.scrap||0)<4) return toast('أحجار الظل غير كافية (تحتاج 4)'); const prev=(D.companions||[]).find(c=>c.id===state.activeCompanion); state.gold-=600; state.scrap-=4; state.companions.push(fc.id); state.companionLevels[fc.id]=1; if(activate||!state.activeCompanion) state.activeCompanion=fc.id; refreshMaxEnergy(true); document.getElementById('modal').classList.add('hidden'); await saveCloud(); renderTop(); renderCompanions(); toast('تم! «'+fc.name+'» انضم إليك مستوى 1'+(state.activeCompanion===fc.id?' — وهو النشط الآن':' — النشط يبقى «'+(prev?prev.name:'')+'»')); }; /* v129.56.10 */
window.__viewItem = id=>{ const it=findItem(id); if(!it) return; const dn=namedItemName(it); /* v129.2 — required level in the item modal too (gated gold/shard items only) */ const _gated=(it.kind==='gold'||it.kind==='shard'); const _req=_gated?marketReqLevel(it):0; /* v129.15 — item modal image in the gradient wimg-wrap */ showModal('<h3>'+dn+'</h3><span class="wimg-wrap">'+imgTag(it.img,'item-img',dn)+'</span><p>'+itemStatLine(it)+'</p><p class="muted">قوة '+effPower(it)+(enhBonus(it)>0?' (+'+enhBonus(it)+')':'')+'</p>'+(_gated?'<p class="'+(state.level<_req?'req-lock':'req-level')+'">'+(state.level<_req?'يتطلب مستوى ':'المستوى المطلوب: ')+_req+'</p>':'')+''); };
window.__unequip = async slot=>{ const id=state.equipped[slot]; if(!id) return; /* v62 — return the item to the bag first: an equipped item that was never in the inventory (old/original saves) lost its only reference on unequip and vanished. */ if(!(state.inventory||[]).includes(id)) state.inventory.push(id); state.equipped[slot]=null; await saveCloud(); renderTop(); renderCharacter(); refreshEquipmentPanel(); toast('تم نزع العتاد'); };
window.__goScreen = s=>go(s);
const IMMERSIVE = { market:'السوق', companions:'المرافقون', hideout:'المخبأ', topup:'متجر الشحن', leaderboard:'الترتيب', quests:'المهام', tower:'برج الظل', dungeon:'الزنزانة اليومية', giftcodes:'أكواد الهدايا', story:'قصة الموسم' };
const FACTION_ICONS = { shadow:imgTag('faction-icon-shadow','faction-ic','صيادو الظل'), tech:imgTag('faction-icon-tech','faction-ic','حرّاس التقنية'), blood:imgTag('faction-icon-blood','faction-ic','سحرة الدم'), void:imgTag('faction-icon-void','faction-ic','أسياد العدم') }; /* v129.31 — Mina picked all four faction emblems 2026-12-12 (shadow crossed daggers, tech robot helmet, blood droplet eye, void spiral eye); blood droplet emoji superseded */
const TITLES = { character:'الشخصية', contracts:'العقود', arena:'الساحة', citywar:'المدينة', market:'السوق', companions:'مقرّي', hideout:'مقرّي', topup:'الشحن', leaderboard:'الترتيب', quests:'المهام', settings:'الإعدادات', tower:'البرج', dungeon:'الزنزانة', giftcodes:'إدارة أكواد الهدايا', story:'قصة الموسم' };
/* v41 — cosmetic frame class for the player avatar (top bar, Character
   king card, leaderboard showcase). Empty string = no frame. */
function frameClass(){ const fr = state && state.cosmetics ? state.cosmetics.frame : ''; return fr ? ' frame-'+fr : ''; }
/* v53 — back returns to where the player came from (Tower/Dungeon → Arena,
   Story → Quests, Community → Leaderboard); Character stays the default. */
let prevScreen = 'character';
let pendingArenaTab = null; /* v129.45 */

/* v129.47 progressive locked preview (Mina): everything visible from
   day 1; below-level systems show locked preview, never hidden.
   Anyone already using a system keeps access (usage markers). */
const SYSTEM_GATES = {
  arena:{ lvl:2, name:'الساحة', desc:'مبارزات حقيقية ضد لاعبين وزعماء وبرج وزنزانة.', used:s=>Math.round(num(s.realPvpWins,0))+Math.round(num(s.realPvpLosses,0))>0 },
  market:{ lvl:3, name:'السوق', desc:'أسلحة وعتاد وجرعات وتاجر متجول وشحن.', used:s=>(s.inventory||[]).length>0 },
  dungeon:{ lvl:3, name:'الزنزانة اليومية', desc:'5 غرف كل يوم لغنائم وأحجار ظل.', used:s=>!!(s.dungeon&&s.dungeon.done) },
  hideout:{ lvl:4, name:'المخبأ', desc:'غرف تمنح فوائد دائمة وتُرقّى بالذهب.', used:s=>Object.entries((s.hideout&&s.hideout.rooms)||{}).some(([k,v])=>Math.round(num(v,0))>(['vault','watch','moon'].includes(k)?1:0)) }, /* v129.49 default rooms=1 never counted as usage */
  companions:{ lvl:5, name:'المرافقون', desc:'مرافق نشط يمنحك تعزيزاً دائماً.', used:s=>(s.companions||[]).length>0 },
  citywar:{ lvl:6, name:'حرب الفصائل والمجلس', desc:'سيطرة الأحياء ومجلس فصيلك والانتخابات ونصل الملك.', used:s=>Math.round(num(s.warPoints,0))>0 },
};
function systemLocked(screen){
  const g=SYSTEM_GATES[screen]; if(!g||!state) return null;
  const lvl=Math.max(1,Math.round(num(state.level,1)));
  if(lvl>=g.lvl) return null;
  try{ if(g.used(state)) return null; }catch(e){}
  return g;
}
function showLockedPreview(screen){
  const g=SYSTEM_GATES[screen]; if(!g) return;
  showModal('<h3>'+g.name+' — يفتح مستوى '+g.lvl+'</h3><p>'+g.desc+'</p><p class="muted">مستواك الآن '+Math.max(1,Math.round(num(state.level,1)))+' — أكمل العقود والمهام لتصل إلى مستوى '+g.lvl+' ويفتح تلقائياً.</p><button class="btn primary" onclick="document.getElementById(\'modal\').classList.add(\'hidden\');window.__goScreen(\'contracts\')">العب عقوداً للتقدم</button>');
}
function go(screen){
  /* v129.45 — deep-link migration: المزيد gone (مقرّي is a nav button),
     المجتمع chat lives in the arena hub, الشحن is a market tab. */
  if(screen==='more') screen='hideout';
  if(screen==='community'){ pendingArenaTab='chat'; screen='arena'; }
  if(screen==='topup'){ marketTab='topup'; screen='market'; }
  if(screen==='arena' && state && pendingArenaTab) state.arenaTab = pendingArenaTab;
  pendingArenaTab = null;
  const _locked=systemLocked(screen); if(_locked){ showLockedPreview(screen); return; } /* v129.47 locked preview, never hidden */
  /* v98 — opening the Leaderboard always lands on the players tab. */
  if(screen==='leaderboard' && state && (pendingLbTab || currentScreen!=='leaderboard')) state.lbTab = (pendingLbTab && ['players','points','hall'].indexOf(pendingLbTab)>=0) ? pendingLbTab : 'players';
  pendingLbTab = null;
  /* v129.21 — city hub: a deep link may land on a specific tab; a plain
     open keeps the tab the player left (hub behavior). */
    if(screen==='citywar' && state && pendingWarTab) state.warTab = warTabMigrate(pendingWarTab); /* v129.32 — deep link lands on its tab; plain open keeps the tab left */
  pendingWarTab = null;
  /* v100 — opening Quests always lands on the daily tab, UNLESS a deep-link
     tab was requested (pendingQuestTab, set by __goQuestsTab from a
     notification): then open that tab instead. The pending tab is consumed
     by this one navigation only. */
  if(screen==='quests' && currentScreen!=='quests' && state) state.questTab = pendingQuestTab ? questTabMigrate(pendingQuestTab) : 'today';
  pendingQuestTab = null;
  /* v102 — opening Character always lands on the hero tab. */
  if(screen==='character' && currentScreen!=='character' && state) state.charTab = 'hero';
  if(screen!==currentScreen) prevScreen = currentScreen;
  currentScreen = screen;
  $$('.game-screen').forEach(s=>s.classList.remove('active'));
  const el = $('#screen-'+screen); if(el) el.classList.add('active');
  /* v129.21 — hub screens light their hub's nav button: الترتيب/الدوري
     belong to الساحة; مقرّي/الشحن/المجتمع/الإعدادات live under المزيد. */
  const navScreen = screen==='leaderboard' ? 'arena' : screen==='companions' ? 'hideout' : screen;
  $$('#bottomnav button').forEach(b=>b.classList.toggle('active', b.dataset.screen===navScreen));
  const imm = IMMERSIVE[screen];
  $('#topbar').classList.toggle('hidden', !!imm);
  $('#slimbar').classList.toggle('hidden', !imm);
  if(imm) $('#slim-title').innerHTML = TITLES[screen]; /* v120.1 hotfix — TITLES values contain drawn-SVG markup (ic('cart')…); textContent showed the raw "<svg…>" source as visible text in the slim bar. innerHTML renders the icon. */
  if(state && state.hideout) hideoutBuildTick(state); /* v129.20 — offline build completion on any navigation */
  if(screen!=='character') stopEmbers(); /* v94 — stop the ember loop off the home screen */
  renderScreen(screen); renderTop(); window.scrollTo(0,0);
}

/* ================= v129.21 — text diet + hubs + «يومك» =================
   Mina 2026-12-12: «حاسس لعبة فيها نصوص كتير وحاجات كتير» — approved
   items 1 (text diet), 2 (hubs), 4 (daily checklist), 5 (duplicates).
   Every screen keeps ONE short hint line; the full explanation lives
   behind the ؟ button. Prices/rewards/timers/requirements are untouched. */
const SCREEN_HELP = {
  character:{ title:'الشخصية', hint:'بطلُك وقوتك وروتينك اليومي.', body:'درّب إحصائياتك بالذهب لرفع قوتك، وجهّز عتادك من زر «المعدات». بطاقتك تعرض لقبك وفصيلك وإنجازاتك. قائمة «يومك» تجمع روتين اليوم كله في مكان واحد.' },
  contracts:{ title:'العقود', hint:'عقد واحد في المرة — اقبل، انتظر، استلم.', body:'كل عقد مكتمل يمنح +20 نقطة تذكرة موسم. كل عقد يكلّف طاقة ويستغرق وقتاً، ومكافأته ذهب وخبرة مع فرصة سقوط أحجار ظل. ذهب العقود يكبر مع مستواك. الإنهاء الفوري بالشظايا محدود بـ3 مرات في اليوم، وبعد انتهاء الوقت الاستلام مجاني.' },
  arena:{ title:'الساحة', hint:'الفوز الحقيقي يمنح نقاط حرب ودوري.', body:'تحدَّ لاعباً حقيقياً: الفوز يمنح ذهباً وشظايا وخبرة ونقاط حرب ودوري، والخصم يستلم نتيجته عند فتح اللعبة. الكاردينال الأحمر زعيم أسبوعي، وزعيم اليوم يتجدد يومياً، وزعيم الغارة مشترك بين كل اللاعبين ومكافأته بنسبة مساهمتك. برج الظل والزنزانة اليومية من بطاقات الأعلى. تبويب «الدردشة» فيه الدردشة العالمية والأصدقاء.' },
  citywar:{ title:'المدينة', hint:'حرب الفصائل والأحياء ومجلس فصيلك.', body:'تبويب «المدينة»: السيطرة والأحياء ولوحة العداوة ونصل الملك. تبويب «مجلس الفصيل»: الزعيم والمناصب وصندوق الفصيل والإعلانات والانتخابات. كل النسب اللي شايفها هي حصة كل فصيل من نقاط السيطرة: «سيطرة المدينة» حصته من مجموع المدينة، و«سيطرة الحي» حصته جوه الحي نفسه — النقاط الخام ورا النسب دي من الغارات والعقود والمبارزات الحقيقية، وحرب المدينة الكبرى ليلة الجمعة. مهام الفصيل الأسبوعية في «المهام» تبويب الأسبوع.' },
  companions:{ title:'مقرّي — المرافقون', hint:'مرافق نشط واحد يمنحك تعزيزاً دائماً.', body:'اشترِ مرافقاً وفعّله ليمنحك تعزيزه في كل قتال وعقد. الترقية ترفع التعزيز حتى المستوى 10. مرافقو الشظايا أقوى ويُشترون بشظايا الدم.' },
  hideout:{ title:'مقرّي — المخبأ', hint:'بنّاء واحد: رقِّ غرفة في المرة.', body:'كل غرفة تمنح فائدة دائمة وتُرقّى بالذهب مع وقت بناء يكبر مع المستوى، وبنّاء واحد للمخبأ كله. التسريع بالشظايا اختياري. مستويات الغرف العالية تتطلب مستوى لاعب أعلى. الخزنة تجمع فائدة تُستلم منها، والمصهر يفتح درجات تطوير الأسلحة الأعلى. منجم الذهب يجمع ذهباً بمرور الوقت.' },
  topup:{ title:'الشحن', hint:'باقات وبطاقات وتخصيص — تجريبي حالياً.', body:'الشحن تجريبي في هذه النسخة: لا دفع حقيقي، وكل باقة مرة واحدة. حجر التحول يغيّر فصيلك مرة في الموسم ويصفّر نقاط حرب الفصيل القديم، وبطاقة تغيير الاسم مرة في الموسم. تذكرة الموسم والاشتراك المميز يمنحان مكافآت إضافية.' },
  leaderboard:{ title:'الترتيب', hint:'نقاط الدوري من مبارزات حقيقية فقط.', body:'ترتيب اللاعبين بالتقييم من القتال الحقيقي، وترتيب أعضاء فصيلك بنقاط النشاط. دوري النقاط الأسبوعي: النقاط من فوز في مبارزة حقيقية (+10) وقتل زعيم الغارة (+3) فقط، وتتصفّر كل يوم اثنين والجوائز لأول 3 مراكز. بقية الأسماء منافسون من المدينة (تدريبي) — ليسوا لاعبين حقيقيين. قاعة الأساطير تعرض أبطال المواسم السابقة ويمكن تحديهم.' },
  quests:{ title:'المهام', hint:'استلم قبل التصفير — اليومي منتصف ليل القاهرة.', body:'أكمل المهام واستلم مكافآتها قبل تصفيرها. «اليوم» فيه المهام اليومية وهدية الدخول وعجلة الحظ ومهام الحدث الشغال. «الأسبوع» فيه الأسبوعية ومهام الفصيل ومهامك وتذكرة الموسم. «القصة» فيها قصة الموسم وسلاسل الأسلحة الأسطورية. الألقاب في «الإنجازات».' },
  settings:{ title:'الإعدادات', hint:'تقدّمك محفوظ في السحابة دائماً.', body:'غيّر اسمك وصورتك، واستبدل أكواد الهدايا وصناع المحتوى، وشارك كود دعوتك: صديقك يأخذ مكافأة عند التسجيل بكودك وأنت تأخذ مكافأة عن كل صديق. تقدّمك محفوظ في السحابة دائماً.' },
  tower:{ title:'برج الظل', hint:'اصعد الطوابق وقاتل حراسها.', body:'كل طابق قتال ضد حارس أقوى، وطوابق الزعماء مكافآتها مضاعفة. تقدّمك يُحفظ أسبوعياً وأعلى طابق يمنح مكافآت أكبر.' },
  dungeon:{ title:'الزنزانة اليومية', hint:'5 غرف كل يوم — اختر طريقك.', body:'طهّر الغرف الخمس يومياً لغنائم وأحجار ظل. في كل غرفة خيارات قتال مختلفة: اضرب بقوة، أو راوغ، أو استخدم فخاً. إكمالها كلها يمنح مكافأة إضافية.' },
  story:{ title:'قصة الموسم', hint:'اهزم أتباع الكاردينال فصلاً بعد فصل.', body:'كل فصل له شرط وقاتل زعيمه عند تحقيقه. إكمال القصة يمنح لقب «بطل الموسم».' },
  market:{ title:'السوق', hint:'مستواي = الأقرب لمستواك.', body:'فلاتر السوق: «مستواي» يعرض الأقرب لمستواك، «أقدر عليه» ما تملك ثمنه، «الكل» كل القطع. عرض اليوم خصم على قطعة واحدة، والتاجر المتجول حصريات تتغير كل 3 أيام. الشحن التجريبي من تبويب الشحن.' },
  giftcodes:{ title:'أكواد الهدايا', hint:'إدارة الأكواد (للمالك).', body:'أنشئ أكواد هدايا وفعّلها أو عطّلها، وتابع مرات الاستبدال.' },
};
function screenHead(key){
  const h = SCREEN_HELP[key];
  if(!h) return '';
  return `<div class="screen-head"><div class="screen-head-txt"><h2>${h.title}</h2><p class="screen-hint">${h.hint}</p></div><button class="help-btn" onclick="window.__screenHelp('${key}')" aria-label="مساعدة">؟</button></div>`;
}
window.__screenHelp = key=>{
  const h = SCREEN_HELP[key];
  if(!h) return;
  showModal('<h3>'+h.title+'</h3><p>'+h.body+'</p>');
};
/* Hub tab bars — one door per place, tabs inside (item 2). */
function hubTabsHtml(hub, active){
  const btn = (on,label,onclick)=>`<button class="btn hub-tab${on?' primary':''}" onclick="${onclick}">${label}</button>`;
  if(hub==='maqarr') return `<div class="hub-tabs">${btn(active==='hideout','المخبأ',"window.__goScreen('hideout')")}${btn(active==='companions','المرافقون',"window.__goScreen('companions')")}</div>`;
  if(hub==='arena') return `<div class="hub-tabs">${btn(active==='arena','الساحة',"window.__setArenaTab('arena')")}${btn(active==='leaderboard','الترتيب',"window.__goLbTab('players')")}${btn(active==='points','دوري النقاط',"window.__goLbTab('points')")}${btn(active==='chat','الدردشة',"window.__setArenaTab('chat')")}</div>`; /* v129.45 chat in arena */
  if(hub==='citywar') return `<div class="hub-tabs">${btn(active==='city','المدينة',"window.__setWarTab('city')")}${btn(active==='council','مجلس الفصيل',"window.__setWarTab('council')")}</div>`; /* v129.32 */
  return '';
}
window.__goLbTab = tab=>{ pendingLbTab = tab; go('leaderboard'); };
window.__setArenaTab = tab=>{ if(state) state.arenaTab = tab==='chat'?'chat':'arena'; go('arena'); }; /* v129.45 */
window.__goWarTab = tab=>{ pendingWarTab = tab; go('citywar'); };
window.__dayGo = (screen,tab,warTab)=>{ if(tab) pendingQuestTab=tab; if(warTab) pendingWarTab=warTab; go(screen||'character'); }; /* v129.49 B-H1 was rendered but never defined */
/* «يومك» — today's routine in one place, real state only (item 4).
   status: 'todo' متاح · 'done' تم · 'locked' مقفل/جارٍ. */
function dailyChecklistItems(){
  if(!state) return [];
  const t = todayStr();
  const items = [];
  const lr = state.loginReward||{};
  items.push({ id:'gift', label:'الهدية', ready:lr.lastDate!==t, status: lr.lastDate===t ? 'done' : 'todo', screen:'quests', tab:'today' });
  items.push({ id:'wheel', label:'العجلة', ready:state.wheelDate!==t, status: state.wheelDate===t ? 'done' : 'todo', screen:'quests', tab:'today' });
  const ac = state.activeContract;
  items.push({ id:'contract', label:'العقود', status: !ac ? 'todo' : (Date.now()>=ac.endsAt ? 'todo' : 'locked'), note: !ac ? '' : (Date.now()>=ac.endsAt ? 'جاهز' : ''), ready:!!ac && Date.now()>=ac.endsAt, screen:'contracts' });
  const dg = state.dungeon||{};
  const dgToday = dg.date===t;
  items.push({ id:'dungeon', label:'الزنزانة', energy:1, status: (dgToday && dg.done) ? 'done' : 'todo', note: dgToday && !dg.done && dg.rooms>0 ? (dg.rooms+'/5 غرف') : '', screen:'dungeon' });
  const wb = state.weeklyBoss||{};
  items.push({ id:'cardinal', label:'الكاردينال', energy:5, status: wb.dead ? 'done' : 'todo', screen:'arena' });
  const raid = state.raidContrib||{};
  const raidThisWeek = raid.week===weekKey();
  items.push({ id:'raid', label:'الغارة', energy:3, status: (raidThisWeek && raid.claimedWeek===weekKey()) ? 'done' : 'todo', note: raidThisWeek && raid.hits>0 ? (raid.hits+' ضربة') : '', screen:'arena' });
  if(typeof isFrostEventNow==='function' && isFrostEventNow()){
    const ef = state.eventFrost||{};
    const daily = ef.daily||{};
    const hitToday = daily.date===frostCairoDateStr() && Math.max(0, Math.round(num((daily.prog||{}).d1, 0)))>0;
    items.push({ id:'frost', label:'ملك الصقيع', energy:3, status: hitToday ? 'done' : 'todo', screen:'arena' });
  }
  /* v129.22.2 — frost quests live in the Quests screen tab now;
     يومك points there (also during the claim grace). */
  if(typeof frostQuestsVisible==='function' && frostQuestsVisible()){
    const fn = frostClaimableCount();
    const efq = state.eventFrost||{};
    const allClaimed = (EVENT_FROST.quests||[]).every(q=> !!((efq.claimed||{})[q.id]));
    items.push({ id:'frostquests', label:'مهام الصقيع', status: (fn===0 && allClaimed) ? 'done' : 'todo', note: fn>0 ? (fn+' جاهزة') : '', ready:fn>0, screen:'quests', tab:'today' });
  }
  const dq = D.dailyQuests||[];
  const claimable = dq.filter(q=> Math.max(0, Math.round(num((state.quests||{})[q.id], 0)))>=dailyQuestTarget(q) && !((state.dailyClaimed||{})[q.id])).length;
  const claimed = dq.filter(q=> !!((state.dailyClaimed||{})[q.id])).length;
  items.push({ id:'dailyquests', label:'المهام', status: dq.length && claimed>=dq.length ? 'done' : 'todo', note: claimable>0 ? (claimable+' جاهزة') : (claimed+'/'+dq.length), ready:claimable>0, screen:'quests', tab:'today' });
  /* v129.24.2 — Mina: the standalone «منجم الذهب» card at the very
     bottom was useless duplication; collection lives in the hideout
     (moon room card). «يومك» only signals when the mine is FULL
     (8h cap reached — collecting later wastes accumulation), and
     deep-links to مقرّي/hideout. Below cap: no row, no noise. */
  if(typeof minePending==='function' && typeof mineRate==='function'){
    const minePend = minePending();
    if(minePend>0 && minePend>=mineRate()*8){
      items.push({ id:'mine', label:'المنجم', status:'todo', note:minePend.toLocaleString('en-US'), screen:'hideout' });
    }
  }
  if(state.newPlayerJourney && !state.newPlayerJourney.done){ const b=state.boss||{}; items.push({ id:'dailyboss', label:'زعيم اليوم', status:(b.date===t&&b.done)?'done':'todo', screen:'arena' }); } /* v129.52 journey step visible in يومك */
  items.push({ id:'fund', label:'الصندوق', status: state.fundDonateDay===t ? 'done' : 'todo', screen:'citywar', warTab:'council' });
  return items;
}
function dailyChecklistHtml(){
  const items = dailyChecklistItems();
  if(!items.length) return '';
  const left = items.filter(i=>i.ready).length; /* v129.49 badge = ready claims, not 10 obligations */
  const chip = i=> i.ready ? '<span class="day-chip ready">استلم</span>' : i.status==='done' ? '<span class="day-chip done">تم</span>' : i.status==='locked' ? '<span class="day-chip locked">جارٍ</span>' : '<span class="day-chip todo"></span>'; /* v129.41 text: no متاح ×10 */
  const _sorted = items.slice().sort((a,b)=>((b.ready?2:0)+(b.status==='todo'?1:0))-((a.ready?2:0)+(a.status==='todo'?1:0)));
  const _ready=_sorted.filter(i=>i.ready); const _todo=_sorted.filter(i=>!i.ready&&i.status==='todo'); const _done=_sorted.filter(i=>i.status==='done');
  const _rot = Math.floor(Date.parse(cairoDateStr()+'T12:00:00Z')/864e5) % Math.max(1,_todo.length);
  const _fill=_todo.slice(_rot).concat(_todo.slice(0,_rot));
  const _main=_ready.concat(_fill).slice(0,3); if(_main.length<3) _main.push(..._done.slice(0,3-_main.length)); /* v129.49 B-M1 ready never folded, done visible */
  const _opt = _sorted.filter(i=>!_main.includes(i));
  const _row = i=>`<button class="day-row${i.status==='done'?' done':''}" onclick="${i.id==='gift'&&i.ready?'window.__claimLoginReward()':`window.__dayGo('${i.screen}','${i.tab||''}','${i.warTab||''}')`}"><span class="day-label">${i.label}${i.note?' <small class="muted">'+i.note+'</small>':''}</span>${chip(i)}</button>`; /* v129.56 playtest: gift row claims directly, never just navigates */
  const _lr = state.loginReward||{}; const _yest = new Date(Date.parse(cairoDateStr()+'T12:00:00Z')-864e5).toISOString().slice(0,10);
  const _grace = new Date(Date.parse(cairoDateStr()+'T12:00:00Z')-2*864e5).toISOString().slice(0,10);
  const _streakAlive = _lr.lastDate===cairoDateStr()||_lr.lastDate===_yest||_lr.lastDate===_grace;
  const _chainDay = (typeof loginChainState==='function')?loginChainState(_lr).nextDay:(_streakAlive?Math.max(0,Math.min(7,Math.round(num(_lr.day,0)))):0); /* v129.51.1 not a day behind */ /* v129.49 dead chain dots reset */ const _dots = [1,2,3,4,5,6,7].map(d=>d<=_chainDay?'●':'○').join(' '); const _streakLine = '<p class="muted">دورة مكافآت الدخول (7 أيام): '+_dots+' اليوم '+Math.max(1,_chainDay||1)+'/7 — مكافآت متصاعدة حتى 1,000 ذهب + 20 شظية'+(_lr.lastDate===_grace?' · يوم سماح أخير':'')+'</p>'; /* v129.47 7-day chain compact, grace day, weekly reset via login cycle */
  const _allMainDone = _main.length>0 && _main.every(i=>i.status==='done');
  const rows = (_allMainDone?'<p><b>أنجزت مهام اليوم الرئيسية!</b></p>':'') + _streakLine + _main.map(_row).join('') + (_opt.length?'<details><summary>اختياري ('+_opt.length+')</summary>'+_opt.map(_row).join('')+'</details>':''); /* v129.47 يومك: 3 main rotating + optional folded + streak grace */
  const evLine = ''; /* v129.46 event card below says it once */
  /* v129.23.2 — leader-call banner line inside «يومك» (Mina: the call
     looked like chat and players could miss it). */
  const callLine = ''; /* v129.47 dedupe: leader call = splash + city banner only, not يومك */
  const targetLine = targetDistrictId() ? `<button class="day-row target-day-row" onclick="window.__dayGo('citywar','','')"><span class="day-label">${districtNameSafe(targetDistrictId())} <small class="muted">×2</small></span><span class="day-chip todo"></span></button>` : '';
  return `<div class="card day-card"><h3>يومك ${left>0?'<span class="day-badge">'+left+'</span>':'<span class="day-badge done">✓</span>'}</h3>${dayMilestoneHtml()}${callLine}${targetLine}${evLine}${rows}</div>`;
}
function playNowHtml(){ const en=Math.round(num(state.energy,0));
  const items=dailyChecklistItems().filter(i=>i.status==='todo').sort((a,b)=>((b.ready?2:0)+((!b.energy||en>=b.energy)?1:0))-((a.ready?2:0)+((!a.energy||en>=a.energy)?1:0)));
  if(!items.length) return '<div class="card play-now"><b>✓</b></div>';
  const first=items.find(i=>i.ready||!i.energy||en>=i.energy)||items[0];
  return '<div class="card play-now"><button class="btn primary play-now-btn" onclick="'+(first.id==='gift'&&first.ready?'window.__claimLoginReward()':'window.__dayGo(\''+first.screen+'\',\''+(first.tab||'')+'\',\''+(first.warTab||'')+'\')')+'">العب الآن · '+first.label+(first.ready?' — جاهز للاستلام':'')+'</button></div>'; } /* v129.47 ready+energy aware, no duplicate chips; v129.56 gift claims in place */;
/* v85 — Phase 1 (screen-merge plan §3.1/§3.2, M1/M2, N1): the bottom nav
   has 7 buttons (v105: المهام promoted from the sheet, so الساحة is 4th
   of 7 — dead center, 3 buttons on each side; with 6 buttons there was
   no true center and the hero circle sat half a button off-center);
   the 6 remaining destinations live in the «المزيد»
   bottom sheet. The sheet is a modal layer, NOT a screen: opening it
   does not call go(), does not change currentScreen/prevScreen, and
   does not create a screen id (so currentScreen-keyed loaders are
   untouched). Each row closes the sheet then calls go() as usual.
   v105: the red dot moved from the المزيد button to the المهام nav
   button (Mina approved the move 2026-12-06) — same two conditions,
   wheel unspun OR a daily quest ready to claim. */
/* v93 — the sheet rows use the drawn icon set (assets/ic-*.webp,
   gold on navy), same set as the bottom nav. */
/* v129.21 — «المزيد» reorganized around hubs (Mina: too many places).
   مقرّي = المخبأ + المرافقون (tabs). الترتيب/دوري النقاط moved into
   the arena hub and الإعدادات keeps its single door (top-bar gear) —
   duplicate doors gone.
   v129.33.1 — «المدينة» row removed (Mina): it opened citywar, the
   same place as the الحرب bottom-nav button — duplicate door. The
   remaining rows (مقرّي/الشحن/المجتمع) have no bottom-nav button. */
/* v129.45 — المزيد sheet removed entirely: مقرّي is a bottom-nav button, chat is an arena tab, الشحن is a market tab + header shard tap. */
function questsDotNeeded(){
  if(!state) return false;
  const t = todayStr();
  if(state.wheelDate!==t) return true;
  if(((state.loginReward||{}).lastDate)!==t) return true;
  /* v129.22.2 — frost quests moved into المهام: claimable ones light the dot. */
  if(typeof frostClaimableCount==='function' && frostClaimableCount()>0) return true;
  /* v129.23 — claimable anywhere in the 4 tabs lights the dot. */
  if((D.dailyQuests||[]).some(q=>{
    const qv = Math.max(0, Math.round(num((state.quests||{})[q.id], 0)));
    return qv>=dailyQuestTarget(q) && !((state.dailyClaimed||{})[q.id]);
  })) return true;
  if((D.weeklyQuests||[]).some(q=> weeklyProgress(q.id)>=q.target && !((state.weeklyClaimed||{})[q.id]))) return true;
  /* v129.32 — faction weekly quests live in المهام now: claimable lights the dot. */
  if(typeof factionQuestDefs==='function' && factionQuestDefs().some(q=> factionQuestDone(q.id) && !factionQuestClaimed(q.id))) return true;
  if(generatePersonalQuests().some(q=> q.prog()>=q.target && !(((state.pquests||{}).claimed||{})[q.id]))) return true;
  if((D.legendChains||[]).some(ch=> legendDoneCount(ch.id)>=3 && !(((state.legendClaimed||{})[ch.id])) && !(state.inventory||[]).includes(ch.reward))) return true;
  if((D.achievements||[]).some(a=> achievementMet(a.id) && !((state.achievements||{})[a.id]))) return true;
  const passLvl = Math.min(20, Math.floor(Math.max(0, Math.round(num(state.passXp, 0)))/100)+1);
  for(let l=1;l<=passLvl;l++){
    if(!(state.passClaimed||[]).includes(l)) return true;
    if(state.passPremium && !(state.passPaidClaimed||[]).includes(l)) return true;
  }
  return false;
}
function updateQuestsDot(){
  const d = byId('quests-dot');
  if(d) d.classList.toggle('hidden', !questsDotNeeded());
}
$$('#bottomnav button').forEach(b=>{ if(b.dataset.screen) b.onclick = ()=>{ if(b.dataset.screen==='arena' && state) state.arenaTab='arena'; go(b.dataset.screen); }; });
const _b_btn_back=$('#btn-back'); if(_b_btn_back) _b_btn_back.onclick = ()=>go(prevScreen || 'character');
const _shardDoor=$('#shard-door'); if(_shardDoor) _shardDoor.onclick=()=>go('topup'); /* v129.45 */
const _slimShardDoor=$('#slim-shard-door'); if(_slimShardDoor) _slimShardDoor.onclick=()=>go('topup');
const _b_player_widget=$('#player-widget'); if(_b_player_widget) _b_player_widget.onclick = ()=>go('character'); /* v129.21 — one settings door (the gear); the avatar goes home */
const _b_btn_settings_top=$('#btn-settings-top'); if(_b_btn_settings_top) _b_btn_settings_top.onclick = ()=>go('settings');

/* v63 — "entering the city" loading screen (from the original): a dark
   navy full-screen overlay shown after sign-in and on session restore,
   while the cloud save really loads. It shows the player's OWN faction
   character (v50 art) in a gold ring, name + faction, «جارى الدخول
   للمدينة...», a gold bar, and a rotating tip. It fades once the load
   completes (min ~1.2s so it is actually seen) or after a 4s max
   fallback, so a slow load can never trap the player. */
const LOADING_TIPS = [
  'الفوز في مبارزة حقيقية يرفع تقييمك',
  'أحجار الظل تصنع أسلحة ملحمية في الحدادة',
  'أكمل مهام الفصيل الأسبوعية مع فصيلك',
  'العجلة تدور مرة كل يوم — والجائزة الكبرى نادرة',
  'تبرع لصندوق الفصيل ليموّل منح الأعضاء',
  'غيّر فصيلك ببطاقة من متجر الشحن مرة في الموسم',
];
let loadingShownAt = 0, loadingHideTimer = null, loadingMaxTimer = null;
function fillLoadingScreen(){
  const f = (state && state.faction) ? (D.factions.find(x=>x.id===state.faction)||D.factions[0]) : null;
  /* v113 — the loading visual is the official cover now (static <img> in
     index.html); the old per-faction ring image is gone. */
  const nm = $('#loading-name'); if(nm) nm.textContent = (state && state.name) ? cleanStr(state.name, 'لاعب') : '';
  const fc = $('#loading-faction'); if(fc) fc.textContent = f ? f.name : '';
  const tip = $('#loading-tip'); if(tip) tip.textContent = 'تلميح: '+LOADING_TIPS[Math.floor(Math.random()*LOADING_TIPS.length)];
  const bar = $('#loading-bar-fill'); if(bar) bar.style.width = '62%';
}
function showLoadingScreen(){
  const el = $('#loading-screen'); if(!el) return;
  loadingShownAt = Date.now();
  fillLoadingScreen();
  el.classList.remove('fading'); el.classList.remove('hidden');
  if(loadingMaxTimer) clearTimeout(loadingMaxTimer);
  loadingMaxTimer = setTimeout(()=>hideLoadingScreen(true), 4000);
}
function hideLoadingScreen(force){
  const el = $('#loading-screen'); if(!el || el.classList.contains('hidden')) return;
  if(loadingMaxTimer){ clearTimeout(loadingMaxTimer); loadingMaxTimer=null; }
  const wait = force ? 0 : Math.max(0, 1200-(Date.now()-loadingShownAt));
  if(loadingHideTimer) clearTimeout(loadingHideTimer);
  loadingHideTimer = setTimeout(()=>{ el.classList.add('fading'); setTimeout(()=>el.classList.add('hidden'), 500); }, wait);
}

/* ---------- v129.5 — Splash screen (boot gate) ---------- */
/* The splash is the FIRST thing the player sees: Mina's gothic warrior
   art, the title, a progress bar tied to REAL boot stages, then an
   «ابدأ اللعبة» button. It only gates the VIEW — boot runs underneath
   it and the button appears only when boot is done, so the screen it
   reveals (auth / onboarding / game) is already the right one. The old
   #loading-screen keeps its job for the sign-in flow. */
let splashDone = false, splashReadyFlag = false, splashWatchdog = null;
function splashSetProgress(pct, label){
  pct = Math.max(0, Math.min(100, Math.round(num(pct, 0))));
  const f = $('#splash-bar-fill'); if(f) f.style.width = pct + '%';
  const p = $('#splash-pct'); if(p) p.textContent = pct + '%';
  if(label){ const l = $('#splash-stage'); if(l) l.textContent = label; }
}
function splashReady(){
  if(splashReadyFlag) return; splashReadyFlag = true;
  if(splashWatchdog){ clearTimeout(splashWatchdog); splashWatchdog = null; }
  splashSetProgress(100, 'جاهز!');
  const b = $('#btn-splash-start');
  if(b){ b.disabled = false; b.textContent = 'ابدأ اللعبة'; }
}
let splashSlowReleased = false; /* v129.14 (L-4) — زر البدء بعد بطء التشغيل: علامة منفصلة عن splashReadyFlag، فالدخول المبكر لا يُسجَّل «جاهزاً» أبداً. */
function splashSlow(){
  /* Boot is taking too long (slow network): let the player in anyway
     instead of trapping them on the splash. The bar keeps its TRUE
     value — only the button is released, with an honest label. */
  if(splashReadyFlag || splashSlowReleased) return; splashSlowReleased = true;
  const l = $('#splash-stage'); if(l) l.textContent = 'ما زال فحص الجلسة جارياً… اضغط للدخول';
  const b = $('#btn-splash-start');
  if(b){ b.disabled = false; b.textContent = 'ابدأ اللعبة'; }
}
function splashPreloadImage(){
  /* Preload the exact URL the splash background uses (read back from
     computed style, so test pages with rewritten paths just work). */
  return new Promise((res)=>{
    let done = false;
    const finish = ()=>{ if(!done){ done = true; res(); } };
    setTimeout(finish, 4000);
    try{
      const bgEl = document.querySelector('.splash-bg');
      const bg = (bgEl && window.getComputedStyle) ? getComputedStyle(bgEl).backgroundImage : '';
      const m = /url\(["']?([^"')]+)["']?\)/.exec(bg || '');
      if(!m) return finish();
      const img = new Image();
      img.onload = finish; img.onerror = finish;
      img.src = m[1];
    }catch(e){ finish(); }
  });
}
function hideSplash(){
  if(splashDone) return; splashDone = true;
  const el = $('#splash-screen'); if(!el) return;
  el.classList.add('fading');
  setTimeout(()=>el.classList.add('hidden'), 500);
}
async function splashBoot(){
  window.__nfSplashStarted = true; /* v129.50 watchdog proof */
  splashSetProgress(12, 'جارٍ تجهيز اللعبة…');
  splashWatchdog = setTimeout(splashSlow, 12000);
  await splashPreloadImage();
  if(!hasSupabase){ showScreen('#auth-screen'); }
  else { splashSetProgress(45, 'جارٍ فحص الجلسة…'); await checkSession(); }
  splashReady();
}
const _b_btn_splash_start=$('#btn-splash-start'); if(_b_btn_splash_start) _b_btn_splash_start.onclick = ()=>{ if(!(splashReadyFlag || splashSlowReleased)) return; hideSplash(); };

/* ---------- Auth ---------- */
function sbMissingUi(){ err('تعذّر تحميل مكتبة الاتصال — جرّب زر الإصلاح'); authDiag('checkSession/no-library', 'supabase-js.js لم تتحمّل'); $('#btn-retry-auth').classList.add('hidden'); $('#btn-repair-auth').classList.remove('hidden'); }
async function checkSession(){
  if(!hasSupabase){ return; }
  /* v129.13 — مكتبة الاتصال لم تتحمل (sb null): رسالة صريحة + زر
     إصلاح، لا رسالة السيرفر العامة — الفشل هنا حتمي (TypeError عند
     sb.auth) وإعادة المحاولة وحدها لن تصلحه أبداً. */
  if(!sb){
    /* v129.17 (F-3) — the library failed to load (a corrupt cached copy is the usual cause: the SW used to serve supabase-js.js cache-first forever). Refetch it once with a cache-busting URL, then retry the session check automatically; only if that also fails, show the existing repair UI. */
    if(typeof window!=='undefined' && typeof document!=='undefined' && !window.__sbRetryDone){ window.__sbRetryDone=true; const s=document.createElement('script'); s.src='supabase-js.js?retry=12917'; s.onload=()=>{ if(window.supabase){ sb=window.supabase.createClient(CFG.supabaseUrl, CFG.supabasePublishableKey); checkSession(); } else { sbMissingUi(); } }; s.onerror=()=>sbMissingUi(); document.head.appendChild(s); return; }
    sbMissingUi(); return; }
  try{
    splashSetProgress(60, 'جارٍ فحص الجلسة…');
    const { data } = await withTimeout(sb.auth.getSession(), NET_TIMEOUT_MS, 'getSession');
    if(data.session){ user=data.session.user; splashSetProgress(80, 'جارٍ تحميل حسابك…'); showLoadingScreen(); await loadProfile(); } else showScreen('#auth-screen');
  }catch(e){ console.error('[auth] checkSession failed:', e && e.message ? e.message : e); err('السيرفر غير متاح حالياً، حاول لاحقاً'); authDiag('checkSession/getSession', e); $('#btn-retry-auth').classList.remove('hidden'); }
}
/* v129.56.13 — أحدث مباراة PvP للاعب هي مصدر الحقيقة للتصنيف: مطالبة
   معلقة قديمة كانت تكتب elo_after القديم فوق تصنيف أحدث تقدّم بمباريات
   لاحقة (جولة 17:49: خسارة 1,102 ثم فوزان إلى 1,149 ثم المطالبة كتبت
   1,102، ‎-47). التصنيف لا يتغير إلا عبر pvp_matches، فالمطابقة عند
   الإقلاع آمنة وتُصلح اللقطات التي فسدت سلفاً. */
async function latestPvpMatchElo(){
  if(!sb || !user) return null;
  try{
    const [w, l] = await Promise.all([
      sb.from('pvp_matches').select('winner_elo_after,created_at').eq('winner_id', user.id).order('created_at',{ascending:false}).limit(1),
      sb.from('pvp_matches').select('loser_elo_after,created_at').eq('loser_id', user.id).order('created_at',{ascending:false}).limit(1)
    ]);
    const rows = [];
    if(w && w.data && w.data[0]) rows.push({ elo:num(w.data[0].winner_elo_after, NaN), at:Date.parse(w.data[0].created_at)||0 });
    if(l && l.data && l.data[0]) rows.push({ elo:num(l.data[0].loser_elo_after, NaN), at:Date.parse(l.data[0].created_at)||0 });
    const ok = rows.filter(r=>isFinite(r.elo)).sort((a,b)=>b.at-a.at);
    return ok[0] || null;
  }catch(e){ return null; }
}
function claimEloIsLatest(m, latest){
  /* بلا معلومة أحدث (فشل الاستعلام) نبقي السلوك القديم؛ وإلا لا يُكتب
     تصنيف المطالبة إلا إن كانت مباراتها هي الأحدث للاعب. */
  if(!latest) return true;
  const at = Date.parse(m && m.created_at) || 0;
  return at >= latest.at;
}
async function reconcilePvpElo(){
  const latest = await latestPvpMatchElo();
  if(latest && state && Math.round(num(state.elo, 1000)) !== Math.round(latest.elo)){
    state.elo = Math.round(latest.elo);
    return true;
  }
  return false;
}
async function claimPendingPvpResults(){
  // Loser side of real matches: recorded in pvp_matches, claimed here.
  if(!sb || !user) return 0;
  let claimed=0;
  try{
    const { data } = await sb.from('pvp_matches').select('*').eq('loser_id', user.id).eq('loser_claimed', false);
    const _latestElo = await latestPvpMatchElo(); /* v129.56.13 */
    for(const m of (data||[]).slice().sort((a,b)=>(Date.parse(a.created_at)||0)-(Date.parse(b.created_at)||0))){
      /* v129.11 (M-4) — التعليم الذري أولاً: لا منح قبل أن ينجح التحديث
         الشرطي. عميل/جلسة أخرى علّم الصف في النافذة بين القراءة والتحديث
         يعيد 0 صفوف فيُتخطى الصف بلا منح. */
      let markOk = false, rpcGold = null;
      const _rc = await nfRpcCall('pvp_claim_result', { p_match_id:m.id });
      if(_rc.missing){
        try{
          const { data:upd, error:updErr } = await sb.from('pvp_matches').update({ loser_claimed:true }).eq('id', m.id).eq('loser_claimed', false).select('id');
          markOk = !updErr && Array.isArray(upd) && upd.length===1;
        }catch(e){ markOk = false; }
      } else if(_rc.ok){ markOk = true; rpcGold = Math.max(0, Math.round(num(_rc.gold, 30))); }
      if(!markOk) continue;
      const lg = rpcGold!==null ? rpcGold : Math.max(0, Math.round(num(m.loser_gold, 30)));
      let lgTotal = lg;
      if(state){ if(claimEloIsLatest(m, _latestElo)) state.elo = num(m.loser_elo_after, state.elo); /* v129.56.13 stale-claim guard */ state.losses = Math.max(0, Math.round(num(state.losses, 0)))+1; state.realPvpLosses = Math.max(0, Math.round(num(state.realPvpLosses, 0)))+1; /* fix pass 2 — winner claim incremented realPvpWins but loser claim never touched realPvpLosses */ state.streak = 0; state.gold = Math.max(0, Math.round(num(state.gold, 0))) + lg; lgTotal = lg + trackGold(lg); /* v96 — loser claim now counts the companion bonus too, like the winner claim. */ }
      claimed++;
      toast('نتيجة مباراة حقيقية سابقة: التصنيف أصبح '+(state?Math.round(num(state.elo,1000)):num(m.loser_elo_after,1000))+'، +'+lgTotal+' ذهب تعزية'); /* v129.56.13 toast = current elo, never the stale claim value */
    }
  }catch(e){}
  /* v69 (playtest #2) — the boot refund in showGame must know whether a
     match result was claimed this boot (a claimed match means the 4 ⚡
     entry fee was spent on a real match, not lost to a refresh). */
  if(claimed>0) window.__pvpBootClaimed=true;
  return claimed;
}
async function claimPendingPvpWins(){
  /* v80 — WINNER side of real matches (mirror of the loser claim above).
     finishPvp runs ONLY on the searcher's client: if the searcher LOST,
     the winner's client never ran it, so the winner gets no Elo, no win,
     no +10 tournament/season points, no gold — live, the level-4 «لاعب»
     has elo 984 + 1 real loss while NO player in the whole DB has a
     recorded win and pvp_matches is empty. The winner claims here on
     their next sign-in, applying EXACTLY the live finishPvp win branch
     (elo, wins, streak, pqPvpWins, realPvpWins, +winner_gold, +2 shards,
     +15 war points, +10 season, +10 tournament, clan war points +15,
     clan quest q2, district points). Idempotency: the insert marks the
     side the searcher's client already applied as claimed, so this path
     only ever pays an unclaimed side. Live-only side effects (faction
     skill +50, bounty, self-bet settlement, tournament real-round
     advancement) depend on live state at match time and stay live-only.
     Clan war points are written boot-safe (clanCache is not loaded yet
     at boot): the active-war row is checked on the server directly. */
  if(!sb || !user) return 0;
  let claimed=0;
  try{
    const { data } = await sb.from('pvp_matches').select('*').eq('winner_id', user.id).eq('winner_claimed', false);
    const _latestElo = await latestPvpMatchElo(); /* v129.56.13 */
    for(const m of (data||[]).slice().sort((a,b)=>(Date.parse(a.created_at)||0)-(Date.parse(b.created_at)||0))){
      /* v129.11 (M-4) — التعليم الذري أولاً (winner_claimed)، قبل أي منح.
         كل الآثار الجانبية الحية داخل الحلقة (نقاط الحرب، نقاط العشيرة،
         نقاط الحي، مهمة q2) لا تعمل إلا بعد نجاح التعليم. */
      let markOk = false, rpcGold = null;
      const _rc = await nfRpcCall('pvp_claim_result', { p_match_id:m.id });
      if(_rc.missing){
        try{
          const { data:upd, error:updErr } = await sb.from('pvp_matches').update({ winner_claimed:true }).eq('id', m.id).eq('winner_claimed', false).select('id');
          markOk = !updErr && Array.isArray(upd) && upd.length===1;
        }catch(e){ markOk = false; }
      } else if(_rc.ok){ markOk = true; rpcGold = Math.max(0, Math.round(num(_rc.gold, 160))); }
      if(!markOk) continue;
      const g = Math.max(0, Math.round((rpcGold!==null?rpcGold:num(m.winner_gold, 160))*(typeof factionBuffMult==='function'?factionBuffMult('pvp'):1))); /* v129.7 — council PvP buff applies to the boot-claimed win gold too (this match was never paid live, so there is no double grant: finishPvp marks its side claimed when it pays) */
      let gTotal = g;
      if(state){
        state.wins = Math.max(0, Math.round(num(state.wins, 0)))+1;
        state.streak = Math.max(0, Math.round(num(state.streak, 0)))+1;
        state.pqPvpWins = Math.max(0, Math.round(num(state.pqPvpWins, 0)))+1;
        state.realPvpWins = Math.max(0, Math.round(num(state.realPvpWins, 0)))+1;
        state.gold = Math.max(0, Math.round(num(state.gold, 0))) + g; gTotal = g + trackGold(g);
        state.shards = Math.max(0, Math.round(num(state.shards, 0))) + 2;
        if(claimEloIsLatest(m, _latestElo)) state.elo = num(m.winner_elo_after, state.elo); /* v129.56.13 stale-claim guard */
        const claimXpGot=gainXp(50); /* v129.14 (L-16) — الاستحقاق عند الدخول يمنح نفس +50 خبرة الفوز الحي. */
        const claimWpGain=Math.round(15*warPointsMult(m.loser_faction||null,(typeof pvpWinDistrict==='function'?pvpWinDistrict():'downtown'))); /* v129.44 target ×2 */ /* v129.29 عدو الأسبوع */ /* v128 — blood-banner potion +10% war points (one const, so the grant and trackWarToday below stay equal) */
        state.warPoints = Math.max(0, Math.round(num(state.warPoints, 0))) + claimWpGain; /* v87 — war day ×2 (applied on the claim day; the match date is not stored, so no SQL change) · v119 (H-03) — declared-war ×1.5 · v125 — sanctum +2%/level, cap +20% */
        state.seasonPoints = Math.max(0, Math.round(num(state.seasonPoints, 0))) + 10;
        state.tournamentPoints = Math.max(0, Math.round(num(state.tournamentPoints, 0))) + 10;
        trackWarToday(claimWpGain);
        addFactionQuestProgress('q2', 1); addFactionContrib(15);
        addDistrictPoints((typeof pvpWinDistrict==='function'?pvpWinDistrict():'downtown'), state.faction, 15); if(typeof markWarAction==='function') markWarAction(); /* v129.28 — وزير الحرب target district */
        logActivity('فزت في مبارزة حقيقية ضد '+(m.loser_name||'لاعب')+' — التصنيف '+Math.round(num(state.elo,1000))); /* v129.56.13 */
      }
      claimed++;
      toast('فزت في مباراة حقيقية سابقة ضد '+(m.loser_name||'لاعب')+'! +'+gTotal+' ذهب، +2 شظايا، +'+claimXpGot+' خبرة، التصنيف '+(state?Math.round(num(state.elo,1000)):num(m.winner_elo_after,1000))); /* v129.56.13 */
    }
  }catch(e){}
  if(claimed>0) window.__pvpBootClaimed=true;
  return claimed;
}
async function applyPendingFight(){
  /* v129.6 (#8) — a Nemesis / friendly-duel fight whose tab closed
     mid-animation: its rewards were recorded as pending before the scene
     and never applied at the result. Apply them once at boot, with
     exactly the live grant amounts, then clear. (Ranked PvP needs no
     such record: the pvp_matches row itself is the pending record, and
     the boot claim paths pay its unclaimed side.) */
  if(!state) return;
  for(const key of ['nemesisPending','duelPending']){
    const pend = state[key]; if(!pend || typeof pend!=='object') continue;
    if(key==='nemesisPending' && pend.date) state.nemesisFightDate=pend.date; /* v129.56.10 pending fight keeps the daily lock */
    const gold = Math.max(0, Math.round(num(pend.gold, 0)));
    const shards = Math.max(0, Math.round(num(pend.shards, 0)));
    const xp = Math.max(0, Math.round(num(pend.xp, 0)));
    state[key] = null;
    let goldTotal=0, xpGot=0;
    if(gold>0){ state.gold += gold; goldTotal = gold + trackGold(gold); }
    if(shards>0) state.shards += shards;
    if(xp>0) xpGot = gainXp(xp);
    if(goldTotal>0 || shards>0 || xpGot>0) toast('نتيجة مباراة سابقة: +'+goldTotal+' ذهب'+(shards>0?'، +'+shards+' شظايا':'')+(xpGot>0?'، +'+xpGot+' خبرة':''));
  }
  saveCloud(); renderTop();
}
async function claimInviteCredits(){
  /* v41 — creator codes: BOTH sides are rewarded now. The redeemer
     already got 150 gold + 5 shards at redeem time; the code OWNER gets
     20 shards + 100 gold per signup, recorded in invite_credits and
     claimed here on next sign-in (same pattern as PvP loser claims). */
  if(!sb || !user || !state) return;
  try{
    const { data } = await sb.from('invite_credits').select('*').eq('inviter_id', user.id).eq('claimed', false);
    for(const c of (data||[])){
      /* v129.11 (M-4) — التعليم الذري أولاً (claimed)، قبل أي منح. */
      let markOk = false;
      const _rc = await nfRpcCall('invite_claim_credit', { p_credit_id:c.id });
      if(_rc.missing){
        try{
          const { data:upd, error:updErr } = await sb.from('invite_credits').update({ claimed:true }).eq('id', c.id).eq('claimed', false).select('id');
          markOk = !updErr && Array.isArray(upd) && upd.length===1;
        }catch(e){ markOk = false; }
      } else markOk = !!_rc.ok;
      if(!markOk) continue;
      state.gold += 100; const invBonus=trackGold(100); const invTotal=100+invBonus; state.shards += 20;
      state.creatorStats = state.creatorStats||{ signups:0, earnedGold:0, earnedShards:0 };
      state.creatorStats.signups = Math.max(0, Math.round(num(state.creatorStats.signups, 0)))+1;
      state.creatorStats.earnedGold = Math.max(0, Math.round(num(state.creatorStats.earnedGold, 0)))+100;
      state.creatorStats.earnedShards = Math.max(0, Math.round(num(state.creatorStats.earnedShards, 0)))+20;
      toast('صديق سجّل بكودك! +'+invTotal+' ذهب، +20 شظايا');
    }
  }catch(e){}
}
async function claimMarketCredits(){
  /* v41 — player-market seller credits: when someone buys your listing,
     a market_credits row is written (see __buyListing); the seller
     claims the 90% (after the 10% game commission) here on next sign-in.
     Falls back to any pending snapshot amount (state.marketCredits). */
  if(!state) return;
  if(state.marketCredits>0){ const amt=Math.max(0, Math.round(num(state.marketCredits, 0))); state.marketCredits=0; state.gold+=amt; const mcBonus=trackGold(amt); toast('وصلتك أرباح بيع من سوق اللاعبين: +'+(amt+mcBonus)+' ذهب'); }
  if(!sb || !user) return;
  try{
    const { data } = await sb.from('market_credits').select('*').eq('seller_id', user.id).eq('claimed', false);
    for(const c of (data||[])){
      /* v129.11 (M-4) — التعليم الذري أولاً (claimed)، قبل أي منح. */
      let markOk = false, rpcAmt = null;
      const _rc = await nfRpcCall('market_claim_credit', { p_credit_id:c.id });
      if(_rc.missing){
        try{
          const { data:upd, error:updErr } = await sb.from('market_credits').update({ claimed:true }).eq('id', c.id).eq('claimed', false).select('id');
          markOk = !updErr && Array.isArray(upd) && upd.length===1;
        }catch(e){ markOk = false; }
      } else if(_rc.ok){ markOk = true; rpcAmt = Math.max(0, Math.round(num(_rc.gold, 0))); }
      if(!markOk) continue;
      const amt=rpcAmt!==null?rpcAmt:Math.max(0, Math.round(num(c.amount, 0)));
      state.gold+=amt; const mc2Bonus=trackGold(amt);
      toast('بعت «'+(findItem(c.item_id)?findItem(c.item_id).name:c.item_id)+'» في سوق اللاعبين: +'+(amt+mc2Bonus)+' ذهب (بعد عمولة 10%)');
    }
  }catch(e){}
}
/* v73 — pending credits mid-session (fix 8): invite + market credits were
   claimed ONLY at login, so a friend signing up with your code (or a
   market sale) while you were already online did not show in your
   balance until the next login. Re-check, throttled to once a minute,
   whenever the Character screen renders (that is where the invite card
   lives); if anything landed, re-render the header and the screen. */
let _pendingCreditsLastAt = 0;
async function claimPendingCreditsThrottled(){
  if(!sb || !user || !state) return;
  const now = Date.now();
  if(now - _pendingCreditsLastAt < 60000) return;
  _pendingCreditsLastAt = now;
  const g0 = Math.max(0, Math.round(num(state.gold, 0))), s0 = Math.max(0, Math.round(num(state.shards, 0)));
  await claimInviteCredits(); await claimMarketCredits();
  if(Math.max(0, Math.round(num(state.gold, 0)))!==g0 || Math.max(0, Math.round(num(state.shards, 0)))!==s0){ await saveCloud(); renderTop(); if(currentScreen==='character') renderCharacter(); }
}
/* v129.14 (HIGH-2 diag+robustness) — كل استحقاق معلق في سلسلة الدخول
   معزول في bootClaim(): فشل عنصر واحد (مباراة/منحة مجلس/سوق/رهان)
   يُسجَّل باسمه ويُتخطى، ولا يمنع الدخول أبداً — الدخول ينجح حتى لو
   فشلت كل الاستحقاقات المعلقة. (الخطأ كان يظهر بعد ثانية أو ثانيتين
   من دوسة الدخول — فشل سريع لا مهلة — والمرشح الأول هذه السلسلة.) */
async function bootClaim(step, fn){
  try{ await fn(); return true; }
  catch(e){ console.error('[auth] loadProfile boot-claim failed: '+step+' — '+(e && e.message ? e.message : e)); return false; }
}
/* v129.14 (playtest 2026-12-10 #2) — بركة المجلس (+10% خبرة) وسيطرة الأحياء (+5%) كانتا تتحملان فقط عند فتح شاشة الحرب (bgLoad)، فعقود بداية الجلسة فقدت +10% بصمت. حمّلهما هنا قبل أول رسم للعبة، بمهلة 5 ثوانٍ حتى لا يعلّق الدخول على شبكة بطيئة؛ وإن انتهت المهلة يكمل التحميل الخلفي لاحقاً. */
async function loadSessionBuffs(){
  try{ await Promise.race([ Promise.allSettled([loadCouncil(), loadDistrictControl()]), new Promise(r=>setTimeout(r, 5000)) ]); }catch(e){}
}
async function loadProfile(){
  let lpStep='profiles-fetch';
  let snapshotFallback=false;
  try{
    const { data, error } = await timedQuery(sb.from('profiles').select('*').eq('id', user.id).maybeSingle(), NET_TIMEOUT_MS, 'loadProfile'); /* v129.13 — مهلة 8 ثوانٍ: طلب معلّق لا يعلّق التشغيل للأبد */
    if(error) throw error;
    if(data && data.snapshot){ /* Sanitize (not just spread over defaults): old
      snapshots can hold explicit nulls and the literal strings "null" /
      "undefined" / "NaN", which a spread keeps. sanitizeState() replaces
      every bad value — falling back to the profile-row columns (e.g. the
      real username "Meno") — and the saveCloud() below writes the cleaned
      state back, so the bad values are gone from the cloud for good. */
      try{ state = sanitizeState(Object.assign(defaultState(cleanStr(data.username, 'لاعب'), 'shadow'), data.snapshot), data); }
      catch(se){ console.error('[auth] loadProfile sanitize-snapshot failed, rebuilding from row columns:', se && se.message ? se.message : se); snapshotFallback=true; state = sanitizeState(defaultState(cleanStr(data.username, 'لاعب'), 'shadow'), data); }
      profile=data; lpStep='boot-claims';
      /* v129.52.1 — capture the offline-energy clock BEFORE boot claims:
         applyPendingFight (and other claims) saveCloud() unconditionally,
         which restamps energyAt=now, so the grant below saw ~0 elapsed
         and offline energy was dead for every login (day-2 20-account
         find, group D NEW-1). Grant is computed from the captured
         energyAt/updated_at after claims, room from post-claim energy. */
      const _bootEnergyAt = Math.max(0, Math.round(num(state.energyAt, 0)));
      const _bootUpdatedMs = data && data.updated_at ? Date.parse(data.updated_at) : 0;
      await bootClaim('claimPendingPvpResults', claimPendingPvpResults);
      await bootClaim('claimPendingPvpWins', claimPendingPvpWins);
      await bootClaim('reconcilePvpElo', reconcilePvpElo); /* v129.56.13 elo = latest match, repairs stale-claim snapshots */
      await bootClaim('applyPendingFight', applyPendingFight);
      await bootClaim('applyPendingGrant', applyPendingGrant);
      await bootClaim('applyPendingMarket', applyPendingMarket);
      await bootClaim('claimInviteCredits', claimInviteCredits);
      await bootClaim('claimMarketCredits', claimMarketCredits);
      await bootClaim('claimMatchBets', claimMatchBets);
      try{ sanitizeState(state, data); }catch(se){ console.error('[auth] loadProfile re-sanitize failed (continuing):', se && se.message ? se.message : se); }
      /* v121 (Batch 3, H-06) — offline energy grant, once per load:
         elapsed time since the last save (energyAt, or the profile
         updated_at for pre-v121 saves) at the live-tick rate, capped at
         maxEnergy. The saveCloud() below stamps the new energyAt, so a
         second load minutes later grants ~0. */
      lpStep='energy-grant';
      const offGrant = offlineEnergyGrant(Object.assign({}, state, { energyAt:_bootEnergyAt }), Date.now(), _bootUpdatedMs); /* v129.52.1 captured clock, see above */
      if(offGrant>0) state.energy = Math.min(calcMaxEnergy(state), Math.max(0, Math.round(num(state.energy, 0)))+offGrant);
      /* fix pass 2 — offline HP regen mirrors energy (1/min, 12h cap). */
      { const lastMs = _bootEnergyAt || _bootUpdatedMs; /* v129.52.1 same captured clock */
        const elapsedMin = lastMs ? Math.min(12*60, Math.max(0, (Date.now()-lastMs)/60000)) : 0;
        if(elapsedMin>0 && state.health<state.maxHealth) state.health = Math.min(state.maxHealth, Math.max(0, Math.round(num(state.health, 0))) + Math.floor(elapsedMin)); }
      lpStep='saveCloud';
      /* v129.14 — عند سقوط اللقطة (snapshotFallback) لا تُحفظ الحالة
         المُعاد بناؤها من أعمدة الصف فوق لقطة السحابة: تقدّم اللاعب
         يبقى محفوظاً حتى يُشخَّص سبب السقوط ويُصلح. */
      if(!snapshotFallback) await saveCloud();
      lpStep='render'; await loadSessionBuffs(); /* v129.14 (playtest #2) — البركة قبل أول عقد */ fillLoadingScreen(); showGame();
      if(offGrant>0) toast('استرجعت +'+offGrant+' طاقة أثناء غيابك'); }
    else if(data){ lpStep='render'; state = sanitizeState(defaultState(cleanStr(data.username, 'لاعب'), 'shadow'), data); await loadSessionBuffs(); /* v129.14 (playtest #2) — البركة قبل أول عقد */ fillLoadingScreen(); showGame(); }
    else { hideLoadingScreen(); showScreen('#onboarding-screen'); buildFactions(); }
  }catch(e){ console.error('[auth] loadProfile failed:', e && e.message ? e.message : e); err('السيرفر غير متاح حالياً، حاول لاحقاً'); authDiag('loadProfile/'+lpStep, e); $('#btn-retry-auth').classList.remove('hidden'); hideLoadingScreen(); showScreen('#auth-screen'); }
}
function showGame(){ syncServerTime(); if(state) sanitizeState(state, profile); showScreen('#game-screen'); updateBanners(); loadKing(); settleWeeklyTournament(); checkFounder();
  /* v86 — the matchmaking queue is gone (Mina: «وحشة»): a stale
     pvpSearchAt from a v85 session is simply zeroed. The 4 ⚡ entry
     fee is refunded (capped at max energy) since the search it paid
     for can never resolve now, and a stale tournament real-round
     flag is cleared (its button is gone too). No queue row exists
     to delete anymore. */
  if(state && state.pvpSearchAt){
    /* A result claimed this boot means the 4 ⚡ bought a real match
       (v69 invariant) — no refund in that case, only the flag clear. */
    if(!window.__pvpBootClaimed){
      const max = (typeof calcMaxEnergy==='function')?calcMaxEnergy(state):state.energy+4;
      state.energy = Math.min(max, Math.max(0, Math.round(num(state.energy, 0)))+4);
    }
    state.pvpSearchAt = 0;
    if(state.tournament) state.tournament.realRoundPending = false;
    saveCloud();
  } else if(state && state.tournament && state.tournament.realRoundPending){
    state.tournament.realRoundPending = false;
    saveCloud();
  }
  hideLoadingScreen(); go('character');
  /* v129.23.2 (Mina) — unseen faction leader call splashes the moment
     the game opens; council data was loaded in loadSessionBuffs. */
  if(typeof loadKingsBlade==='function') loadKingsBlade(); /* v129.30 — حالة النصل + شظايا اليوم */
  if(typeof checkLivingTitles==='function') checkLivingTitles(); /* v129.30 */
  leaderCallSplashArmed = true;
  frostSplashArmed = true; /* v129.24.1 — frost event splash once per Cairo day on open */
  /* Modal queue: leader call first, then frost splash (each close
     handler retries the other — never two modals at once). */
  if(!(typeof maybeShowGearRefundNotice==='function' && maybeShowGearRefundNotice())
     && !(typeof maybeShowLeaderCallSplash==='function' && maybeShowLeaderCallSplash())
     && typeof maybeShowFrostSplash==='function') maybeShowFrostSplash();
  /* v129.52.1 — login chain auto-claims once per session at boot: it was
     manual-only, so a player who missed the button on day 1 silently
     restarted at day 1 on day 2 (20-account find, group B LOW-1). The
     claim itself is server-idempotent (nf_credit login:<date>). */
  if(state && !window.__loginAutoClaimed && ((state.loginReward||{}).lastDate)!==todayStr()){
    window.__loginAutoClaimed = true;
    setTimeout(()=>{ try{ if(state && ((state.loginReward||{}).lastDate)!==todayStr()) window.__claimLoginReward(); }catch(e){} }, 1500);
  }
}
const _b_btn_retry_auth=$('#btn-retry-auth'); if(_b_btn_retry_auth) _b_btn_retry_auth.onclick = ()=>{ $('#btn-retry-auth').classList.add('hidden'); $('#btn-repair-auth').classList.add('hidden'); $('#auth-error').classList.add('hidden'); hideAuthDiag(); checkSession(); };
/* v129.13 — زر الإصلاح: يلغي تسجيل الـ Service Worker ويمسح كل الـ
   caches ثم يعيد التحميل مع ?cb=<timestamp> — يعالج حالة كاش تالف
   (مكتبة Supabase لم تتحمل) حتمياً. لا يمس localStorage أبداً: اللاعب
   يبقى مسجلاً دخوله. */
const _b_btn_repair_auth=$('#btn-repair-auth'); if(_b_btn_repair_auth) _b_btn_repair_auth.onclick = async ()=>{
  try{ if('serviceWorker' in navigator){ const regs = await navigator.serviceWorker.getRegistrations(); for(const r of regs){ try{ await r.unregister(); }catch(e){} } } }catch(e){}
  try{ if(window.caches){ const keys = await caches.keys(); for(const k of keys){ try{ await caches.delete(k); }catch(e){} } } }catch(e){}
  location.href = location.pathname + '?cb=' + Date.now();
};
const _b_btn_signin=$('#btn-signin'); if(_b_btn_signin) _b_btn_signin.onclick = async ()=>{
  if(!sb){ err('تعذّر تحميل مكتبة الاتصال — جرّب زر الإصلاح'); $('#btn-repair-auth').classList.remove('hidden'); return; }
  const email=$('#auth-email').value.trim(), pw=$('#auth-password').value;
  $('#auth-error').classList.add('hidden');
  if(!email||!pw) return err('اكتب الإيميل وكلمة المرور.');
  /* v129.13 (audit HIGH-2b) — مهلة 8 ثوانٍ + catch يسجّل الخطأ الحقيقي:
     قبلها كان رفض الشبكة رفضاً غير معالَج بلا أي رسالة للمستخدم. */
  try{
    const { data, error } = await withTimeout(sb.auth.signInWithPassword({ email, password:pw }), NET_TIMEOUT_MS, 'signin');
    if(error){
      /* v51: show the REAL reason instead of blaming the connection for every
         auth failure — Mina was locked out by "Email not confirmed" while the
         screen said "لا يوجد اتصال". Only a genuine fetch/network failure
         keeps the no-connection message. */
      const m=(error.message||'').toLowerCase();
      if(m.includes('email not confirmed')){ return err('حسابك لسه متأكدش — افتح إيميل التأكيد اللي اتبعت لك واضغط الرابط.'); }
      if(m.includes('rate limit')) return err('حاولت تسجيل الدخول كذا مرة ورا بعض — استنى دقايق وحاول تاني.');
      if(m.includes('invalid login credentials')) return err('الإيميل أو كلمة المرور غلط — اتأكد منهم وحاول تاني.');
      if(m.includes('failed to fetch')||m.includes('network')||m.includes('load failed')) return err('لا يوجد اتصال — تحقق من الإنترنت وحاول مجدداً.');
      return err('تعذّر تسجيل الدخول: '+error.message);
    }
    user=data.user; showLoadingScreen(); await loadProfile();
  }catch(e){
    console.error('[auth] sign-in failed:', e && e.message ? e.message : e);
    err('تعذّر الاتصال بالسيرفر — تحقق من الإنترنت وحاول مجدداً.');
    authDiag('sign-in', e);
  }
};
const _b_btn_signup=$('#btn-signup'); if(_b_btn_signup) _b_btn_signup.onclick = async ()=>{
  if(!sb){ err('تعذّر تحميل مكتبة الاتصال — جرّب زر الإصلاح'); $('#btn-repair-auth').classList.remove('hidden'); return; }
  const email=$('#auth-email').value.trim(), pw=$('#auth-password').value;
  $('#auth-error').classList.add('hidden');
  if(!email||!pw) return err('اكتب الإيميل وكلمة المرور.');
  if(pw.length<6) return err('كلمة المرور 6 أحرف على الأقل.');
  /* v129.13 (audit HIGH-2a) — نفس تحصين تسجيل الدخول: حارس !sb أعلاه +
     مهلة 8 ثوانٍ + try/catch يسجّل الخطأ الحقيقي ويعرض رسالة واضحة.
     قبلها كان المعالج بلا حارس وبلا try/catch وبلا مهلة — رفض غير
     معالَج بلا أي رسالة للمستخدم إطلاقاً. */
  try{
    const { data, error } = await withTimeout(sb.auth.signUp({ email, password:pw }), NET_TIMEOUT_MS, 'signup');
    if(error){
      /* v51: same honest errors as sign-in — a rate limit is not a generic
         failure, and an already-registered email is not a new account. */
      const m=(error.message||'').toLowerCase();
      if(m.includes('rate limit')) return err('اتبعتت رسائل تأكيد كتير في وقت قصير — استنى ساعة وحاول تاني.');
      if(m.includes('already registered')||m.includes('user already exists')) return err('الإيميل ده مسجّل بالفعل — سجّل الدخول بيه بدل ما تعمل حساب جديد.');
      return err('تعذّر إنشاء حساب: '+error.message);
    }
    if(!data || !data.session){
      /* v51: no session yet, so do NOT enter onboarding: a character made
         now would never save to the cloud. v129 (audit #12) — the old
         message assumed email confirmation is ON; it has been OFF since
         2026-12-03, so the "open your email" branch was misleading and is
         gone. If confirmation is ever switched ON in the Supabase
         dashboard, this branch must say so again — Mina to confirm the
         dashboard setting. */
      return err('تم إنشاء الحساب — سجّل الدخول الآن.');
    }
    if(!data.user) return err('تم إنشاء الحساب — سجّل الدخول الآن.');
    user=data.user; showScreen('#onboarding-screen'); buildFactions();
  }catch(e){
    console.error('[auth] sign-up failed:', e && e.message ? e.message : e);
    err('تعذّر الاتصال بالسيرفر — تحقق من الإنترنت وحاول مجدداً.');
    authDiag('sign-up', e);
  }
};
/* v70 (playtest #3) — #auth-error was never cleared: once shown, it
   stayed visible through later attempts, so a signup that succeeded
   still showed "اكتب الإيميل وكلمة المرور." left over from an earlier
   empty attempt. The error is now hidden at the start of every attempt
   (see the three handlers above) and while typing, so it only ever
   shows when a field is actually empty. */
['auth-email','auth-password'].forEach(id=>{ const el=document.getElementById(id); if(el) el.addEventListener('input', ()=>{ const e=$('#auth-error'); if(e) e.classList.add('hidden'); hideAuthDiag(); }); });
let selectedFaction='shadow';
function buildFactions(){
  $('#faction-list').innerHTML = D.factions.filter(f=>!f.secret).map(f=>
    `<div class="faction ${f.id===selectedFaction?'selected':''}" data-f="${f.id}">${imgTag(f.img,'faction-img',f.name)}<b>${f.name}</b><br><span class="muted">${f.bonus}</span><br>${f.desc}</div>`).join('') +
    `<div class="faction">${imgTag('faction-void','faction-img','أسياد العدم')}<b>أسياد العدم</b><br><span class="muted">فصيل سري — يُفتح بشروط خفية داخل اللعبة.</span></div><p class="muted">اختيار الفصيل شبه دائم: تغييره لاحقاً بحجر التحول (150 شظية، مرة في الموسم).</p>`; /* v129.52 permanence told upfront */
  $$('#faction-list .faction[data-f]').forEach(el=> el.onclick=()=>{ selectedFaction=el.dataset.f; buildFactions(); });
}
const _b_btn_create_char=$('#btn-create-char'); if(_b_btn_create_char) _b_btn_create_char.onclick = async ()=>{
  if(_b_btn_create_char.disabled) return; _b_btn_create_char.disabled=true;
  const name=$('#char-name').value.trim();
  if(!name){ _b_btn_create_char.disabled=false; return toast('اكتب اسم بطلك أولاً'); }
  if(sb && user){ try{ const {data:_dup}=await sb.from('profiles').select('id').eq('username',name).neq('id',user.id).limit(1); if(_dup && _dup.length){ _b_btn_create_char.disabled=false; return toast('هذا الاسم مستخدم — اختر اسماً آخر'); } }catch(e){} }
  state = defaultState(name, selectedFaction);
  /* v71 — founder reward: stamp the account creation time HERE ONLY.
     Never in defaultState() — a default would stamp every old save at
     load time and make every old account look newly created. */
  state.createdAt = new Date().toISOString();
  const _saved=await saveCloud(); if(!_saved){ _b_btn_create_char.disabled=false; return toast('تعذّر حفظ بطلك — تحقق من الاتصال وحاول مجدداً'); } showGame(); toast('أهلاً بك في نايتفل، '+name+'! طاقتك القصوى تكبر مع مستواك ومخبأك.'); /* v129.52 energy 20->45 explained */
};

/* ---------- Banners / events / King ---------- */
/* v103 — Full Moon widened to ALL of Friday Cairo (was Fri 20:00–22:00):
   Friday 00:00–23:59 Cairo = Thu 22:00 UTC → Fri 22:00 UTC. Everything
   that reads isFullMoonNow() (contracts ×2, moon boss, notification,
   next-goal) widens with this one change. */
function isFullMoonNow(){
  const now=new Date();
  return (now.getUTCDay()===4 && now.getUTCHours()>=22) || (now.getUTCDay()===5 && now.getUTCHours()<22);
}
function fullMoonCountdown(){
  const now=new Date(); const d=new Date(now);
  /* Next start of Friday Cairo = next Thursday 22:00 UTC. */
  d.setUTCDate(now.getUTCDate()+((4-now.getUTCDay()+7)%7)); d.setUTCHours(22,0,0,0);
  if(d<=now) d.setUTCDate(d.getUTCDate()+7);
  const h=Math.floor((d-now)/36e5), m=Math.floor(((d-now)%36e5)/6e4);
  return 'بعد '+h+' س و '+m+' د';
}
function updateBanners(){
  /* v25: the old top banners are replaced by in-screen event cards
     (Character screen) and the king line on City War; keep only the
     Full Moon notification. */
  if(isFullMoonNow()) notify('ليلة البدر','المكافآت ×2 الآن');
}
async function loadKing(){
  // Weekly King = top real player by Elo on the leaderboard.
  if(!sb) return;
  try{
    const { data } = await sb.from('profiles').select('username, snapshot').limit(100);
    /* v100 — rank by Elo desc like the Arena board (Elo lives in the
       snapshot, floor 1000, default 1000). The old query ordered by level
       desc, limit 1, so the king was the highest-LEVEL player even when a
       lower-level player had the higher Elo. Test accounts (موس_تجربة*)
       are excluded like the Arena board — otherwise test account A
       (Elo 1031) would outrank every real player and nobody could be
       king. Everything else is unchanged: the pool, the name-match for
       state.king, the title grant, the war declaration. */
    const rows = (data||[]).filter(p=> p && !(cleanStr(p.username,'').indexOf(BOARD_TEST_PREFIX)===0));
    const eloOf = p=>{ const s=(p.snapshot&&typeof p.snapshot==='object')?p.snapshot:{}; return Math.max(1000, Math.round(num(s.elo, 1000))); };
    rows.sort((a,b)=>eloOf(b)-eloOf(a));
    if(rows.length){ const top=rows[0]; kingCache={ name:cleanStr(top.username, 'لاعب'), elo:eloOf(top) }; state.king = (kingCache.name===cleanStr(state.name, 'لاعب')); if(state.king && grantTitle('ملك المدينة')) saveSoon(); }
  }catch(e){}
  updateBanners();
}

/* ---------- Screens ---------- */
function renderScreen(s){
  if(!state) return;
  const renderers={ character:renderCharacter, contracts:renderContracts, arena:renderArena, citywar:renderCityWar, market:renderMarket, companions:renderCompanions, hideout:renderHideout, topup:renderTopup, leaderboard:renderLeaderboard, quests:renderQuests, settings:renderSettings, tower:renderTower, dungeon:renderDungeon, giftcodes:renderGiftCodes, community:renderCommunity, story:renderStory };
  if(!renderers[s]) return;
  /* v129.11 — عزل كل رسمة: رمي عارض في شاشة لا يقتل التنقل. */
  try{ renderers[s](); }
  catch(e){
    console.error('[v129.11] render failed:', s, e);
    const el = $('#screen-'+s);
    if(el) el.innerHTML = '<div class="card"><h3>تعذّر عرض هذه الشاشة</h3><p class="muted">حدث خطأ غير متوقع — جرّب إعادة فتحها.</p><button class="btn small" onclick="window.__goScreen(\''+s+'\')">حاول مجدداً</button></div>';
  }
}
function cardRow(title, body, btnLabel, onClick){
  return `<div class="card"><div class="card-row"><div class="text"><h3>${title}</h3><div>${body}</div></div>${btnLabel?`<button class="btn primary" data-act>${btnLabel}</button>`:''}</div></div>`;
}
/* ---------- v87 — new-player journey + «اعمل إيه دلوقتي؟» ---------- */
/* Guided first-10-minutes quest chain, shown as a card on the Character
   (home) screen until completed. Steps are sequential and AUTO-DETECTED
   from real progress, so a veteran (e.g. Mina, level 5) never redoes
   anything: step 1 = any contract ever claimed, step 2 = today's boss
   beaten, step 3 = a weapon bought from the market (flag) or any weapon
   already in inventory/equipped (veteran auto-detect; there is no
   starter weapon, so any owned weapon counts). */
const JOURNEY_STEPS = [
  { id:'contract', title:'أكمل عقداً', desc:'اقبل عقداً من لوحة العقود واستلم مكافأته', screen:'contracts' },
  { id:'boss', title:'اهزم زعيم اليوم', desc:'اهجم على زعيم اليوم في الساحة حتى تهزمه', screen:'arena' },
  { id:'weapon', title:'اشترِ أول سلاح', desc:'اشترِ أي سلاح من السوق', screen:'market' },
];
const JOURNEY_REWARD = { gold:100, shards:10 };
function journeyHasWeapon(){
  const ids = [...(state.inventory||[]), ...Object.values(state.equipped||{}).filter(Boolean)];
  /* v92 — any weapon counts, not only market rows: legend/premium weapons
     (w17/w19/w20-tournament/p1–p4) are not in D.weapons. */
  return ids.some(id=>((D.weapons||[]).find(w=>w.id===id)) || String(id||'').indexOf('w')===0);
}
/* v92 — the three journey steps are INDEPENDENT, not a chain: the old code
   gated the weapon step behind the daily boss (step>=2), so a player who
   bought a weapon before beating the boss saw «اشترِ أول سلاح» stuck at ⏳
   even with the weapon in inventory. Each step latches once done (j.steps),
   so a boss beaten on an earlier day still counts. */
function journeyStepLive(i){
  if(!state) return false;
  if(i===0) return Math.max(0, Math.round(num(state.contractsDone, 0)))>0;
  if(i===1){ const b=state.boss||{}; return b.date===todayStr() && !!b.done; }
  if(i===2) return !!(state.boughtWeapon || journeyHasWeapon());
  return false;
}
function journeyStepsDone(){
  const j = (state && state.newPlayerJourney && typeof state.newPlayerJourney==='object') ? state.newPlayerJourney : {};
  const latched = Array.isArray(j.steps) ? j.steps : [];
  return [0,1,2].map(i=>!!latched[i] || journeyStepLive(i));
}
function journeyNextStep(){
  const done = journeyStepsDone();
  const idx = done.findIndex(x=>!x);
  return idx<0 ? 2 : idx;
}
function journeyDetectedStep(){
  if(!state) return 0;
  return journeyStepsDone().filter(Boolean).length;
}
/* Syncs the stored step from real progress; on reaching step 3 it grants
   the reward ONCE (done flag) and the card disappears. Called from
   renderCharacter, so the reward lands the moment the player comes home
   after finishing the last step. */
function syncJourney(){
  if(!state) return;
  const j = state.newPlayerJourney || (state.newPlayerJourney = { step:0, done:false });
  if(j.done) return;
  /* v92 — migrate old saves: a stored linear step latches the first N steps. */
  if(!Array.isArray(j.steps)){
    const old = Math.max(0, Math.min(3, Math.round(num(j.step, 0))));
    j.steps = [old>=1, old>=2, old>=3];
  }
  j.steps = journeyStepsDone();
  const det = j.steps.filter(Boolean).length;
  if(det > j.step) j.step = det;
  if(j.step>=3){
    j.done = true; j.step = 3;
    state.gold = Math.max(0, Math.round(num(state.gold, 0))) + JOURNEY_REWARD.gold;
    state.shards = Math.max(0, Math.round(num(state.shards, 0))) + JOURNEY_REWARD.shards;
    const journeyBonus=trackGold(JOURNEY_REWARD.gold); const journeyTotal=JOURNEY_REWARD.gold+journeyBonus; /* v96 — true total incl. companion bonus (v92 rule). */
    logActivity('أكملت رحلة البداية +'+journeyTotal+' ذهب، +10 '+SHARD_TXT+'');
    toast('أكملت رحلة البداية! +'+journeyTotal+' ذهب، +10 شظايا');
    saveCloud();
  }
}
function journeyCardHtml(){
  const j = state.newPlayerJourney;
  if(!j || j.done) return '';
  const done = journeyStepsDone();
  const cur = journeyNextStep();
  const steps = JOURNEY_STEPS.map((s,i)=>{
    const mark = done[i] ? 'تم' : (i===cur ? 'الآن' : '');
    return `<div class="journey-step ${done[i]?'done':(i===cur?'current':'')}"><span class="journey-mark">${mark}</span><div class="journey-step-txt"><b>${s.title}</b></div></div>`;
  }).join('');
  return `<div class="card journey-card play-now"><h3>رحلة البداية</h3>${steps}<p class="muted">+${JOURNEY_REWARD.gold} ${goldIcon()} +${JOURNEY_REWARD.shards} ${SHARD_GEM}</p><button class="btn primary play-now-btn" onclick="window.__goScreen('${JOURNEY_STEPS[cur].screen}')">العب · ${JOURNEY_STEPS[cur].title}</button></div>`; /* v129.47 merged guidance */
}
/* «اعمل إيه دلوقتي؟» — ONE honest next goal on the home screen.
   Priority (first available wins); every branch checks the REAL flag,
   so a finished task is never shown: (a) unclaimed login reward /
   unspun wheel → quests; (b) contract ready to claim, or no active
   contract → contracts; (c) claimable daily quest → quests; (d) running
   event (Full Moon / today's 2x event) → its screen; (e) unfinished
   journey step → its screen; (f) fallback: train, else start a contract. */
function nextGoal(){
  if(!state) return null;
  const t = todayStr();
  const lr = state.loginReward||{};
  if(lr.lastDate!==t) return { text:'استلم مكافأة دخول اليوم', screen:'quests', tab:'today' };
  if(state.wheelDate!==t) return { text:'أدر عجلة الحظ اليومية', screen:'quests', tab:'today' };
  const ac = state.activeContract;
  if(ac && Date.now()>=ac.endsAt) return { text:'عقدك جاهز — استلم مكافأته', screen:'contracts' };
  if(!ac) return { text:'ابدأ عقداً جديداً من لوحة العقود', screen:'contracts' };
  const claimable = (D.dailyQuests||[]).find(q=>{
    const qv = Math.max(0, Math.round(num((state.quests||{})[q.id], 0)));
    return qv>=dailyQuestTarget(q) && !((state.dailyClaimed||{})[q.id]);
  });
  if(claimable) return { text:'استلم مكافأة مهمة: '+claimable.name, screen:'quests', tab:'today' };
  if(isFullMoonNow()) return { text:'ليلة البدر جارية — زعيم القمر بانتظارك', screen:'arena' };
  if(isXpDay()) return { text:'اليوم يوم الخبرة — كل الخبرة ×2', screen:'contracts' };
  if(isGoldDay()) return { text:'اليوم يوم الذهب — الذهب ×2', screen:'contracts' };
  if(isWarDay()) return { text:'اليوم يوم نقاط الحرب — تحدَّ لاعباً حقيقياً', screen:'arena' };
  if(isFundDay()) return { text:'اليوم يوم الصندوق — تبرع لصندوق فصيلك', screen:'citywar' };
  const j = state.newPlayerJourney;
  if(j && !j.done){ const cur = JOURNEY_STEPS[journeyNextStep()]; return { text:'رحلة البداية: '+cur.title, screen:cur.screen }; }
  if(trainRemaining()>0) return { text:'درّب إحصائية لرفع قوتك', screen:'character' };
  return { text:'عقدك ينتهي قريباً — جهّز التالي', screen:'contracts' };
}
function nextGoalHtml(){
  const g = nextGoal();
  if(!g) return '';
  return `<div class="card next-goal-bar" onclick="window.__nextGoalGo('${g.screen}','${g.tab||''}')"><span class="next-goal-txt"><b>اعمل إيه دلوقتي؟</b> ${g.text}</span><span class="next-goal-arrow"></span></div>`;
}
window.__nextGoalGo = (screen, tab)=>{
  if(screen==='character'){ go('character'); setTimeout(()=>{ const el=document.getElementById('train-card'); if(el && el.scrollIntoView) el.scrollIntoView({ behavior:'smooth', block:'start' }); }, 60); return; }
  /* v100 — a quests notification opens the RIGHT tab (rewards for the
     login gift / wheel, daily for a claimable quest), not the first one. */
  if(screen==='quests' && tab){ window.__goQuestsTab(tab); return; }
  if(screen==='citywar'){ go('citywar'); return; }
  go(screen);
};
/* ================= v102 — Character tabs =================
   The 6 stacked sections become 3 top tabs (hero / gear / card).
   Same model as the v98 Leaderboard / v100 Quests tabs:
   state.charTab sanitized on load, go() resets to the hero tab on every
   open, only the active pane renders. The home widgets (event banner,
   next goal, journey) stay above the tabs
   — they are the home screen, not character sections. */
window.__setCharTab = t => { state.charTab = CHAR_TABS.indexOf(t)>=0 ? t : 'hero'; saveSoon(); renderCharacter(); };
function renderCharacter(){
  if(!state) return;
  claimPendingCreditsThrottled();
  sanitizeState(state, profile);
  syncJourney(); /* v87 — advance the new-player journey from real progress (grants the once-only reward) */
  const f = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  const comp = D.companions.find(c=>c.id===state.activeCompanion);
  const lvl = Math.max(1, Math.round(num(state.level, 1)));
  const gb = gearBonus();
  const t = statTotals();
  const statRows = [
    { k:'attack', name:'الهجوم', base:state.stats.attack, bonus:gb.attack, total:t.attack, desc:'ضرر خام في الغارات' },
    { k:'speed', name:'الرشاقة', base:state.stats.speed, bonus:gb.speed, total:t.speed, desc:'فرصة المراوغة في القتال' },
    { k:'defense', name:'الدفاع', base:state.stats.defense, bonus:gb.defense, total:t.defense, desc:'تقليل الضرر' },
    { k:'stamina', name:'التحمّل', base:state.stats.stamina, bonus:gb.stamina, total:t.stamina, desc:'+5 صحة قصوى لكل نقطة' },
    { k:'crit', name:'الحرجة', base:state.stats.crit, bonus:critBonus(), total:t.crit, desc:'فرصة الضربة الحرجة' },
  ];
  const slots = [
    { slot:'weapon', label:'سلاح' }, { slot:'armor', label:'درع' },
    { slot:'helmet', label:'خوذة' }, { slot:'gloves', label:'قفازات' },
    { slot:'boots', label:'حذاء' }, /* v129.26 — 5 slots (Mina) */
  ];
  const power = calcPower(); /* v129.56.15 one power number everywhere (character/home/arena/league) */
  const skinDef = (state.cosmetics && state.cosmetics.skin) ? (D.cosmetics.skins.find(x=>x.id===state.cosmetics.skin)||null) : null;
  /* v58 — the equipped skin wins over the faction art; a faction skin only counts for its own faction (defense in depth: the store never sells it to others, and the sanitize + faction-change code unequip it). */
  const heroStem = (skinDef && (!skinDef.faction || skinDef.faction===state.faction)) ? skinDef.img : f.img;
  /* v102 — only the active pane renders; the tab lives in state.charTab
     (sanitized on load), so handlers that re-render keep the tab. */
  const tab = (state && CHAR_TABS.indexOf(state.charTab)>=0) ? state.charTab : 'hero';
  if(state) state.charTab = tab;
  const btn = (t,label)=>`<button class="btn${tab===t?' primary':''}" onclick="window.__setCharTab('${t}')">${label}</button>`;
  const tabsHtml = `<div class="char-tabs">${btn('hero','البطل')}${btn('card','بطاقتي')}</div>`;
  /* v103 — tab visibility fix (Mina's v102 phone test «نفس مشكلة»): the
     tabs used to render BELOW this long widget stack, so they sat below
     the fold on open and the player never saw them. The tabs now come
     first and the widgets render below the active pane
     (tabsHtml + pane + topHtml). v125-fix (Issue 1) — topHtml renders
     below the HERO pane only; gear and card show their own pane. */
  const topHtml = `
  <canvas id="ember-canvas" class="ember-canvas" aria-hidden="true"></canvas>
  ${dailyChecklistHtml()}
  ${eventCardsHtml()}`; /* v129.41 guidance above hero */
  if(tab==='card'){
    /* v129.22.2 — Mina: «ليه الألقاب موجودة فى الانجازات وشاشة
       الشخصية» — titles collection/selection lives in Achievements
       only (where they're earned); the chosen title still displays in
       the header. No duplicate management here. */
    $('#screen-character').innerHTML = tabsHtml + `<div class="card"><h3>بطاقتي</h3><div class="hero-img-wrap">${imgTag(heroStem,'hero-img',state.name)}</div><p class="muted">${f.desc||f.bonus||''}</p>
  <div class="info-lines"><span>فوز <b>${Math.max(0, Math.round(num(state.realPvpWins, 0)))}</b> · هزيمة <b>${Math.max(0, Math.round(num(state.realPvpLosses, 0)))}</b> · سلسلة <b>${state.streak}</b></span><span>مستوى <b>${lvl}</b> · قوة <b>${fmt(power)}</b> · حرب <b>${fmt(state.warPoints||0)}</b></span><span><b>${f.name}</b>${state.activeTitle?' · <b>'+state.activeTitle+'</b>':''}${state.kingsBlade?' · <b>حامل نصل الملك</b>':''}</span><span id="standing-line"></span></div><button class="btn primary" onclick="window.__shareCard()">شارك بطاقتي</button></div>`;
    loadStanding(); /* v129.48 standing #N faction/city */
    return;
  }
  /* default tab: hero — frame + training + equipped gear. */
  /* v129.47 journey XOR play-now, never both */
  $('#screen-character').innerHTML = tabsHtml + ((state.newPlayerJourney && !state.newPlayerJourney.done) ? journeyCardHtml() : playNowHtml()) + `
  <div class="card hero-frame"><div class="hero-img-wrap">${imgTag(heroStem,'hero-img','بطل الظل')}</div><div class="hero-sub">${ic('swords')} <b>${fmt(power)}</b> <button class="btn small share-hero-btn" onclick="window.__shareCard()">شارك</button></div></div>
  ${/* v54 — your faction's story under your picture (verbatim v51 lore) + its bonus, which was nowhere on this screen. Lore clamps to 2 lines. */''}
  <p class="hero-bonus">${f.bonus}</p>
  ${voidPathPanelHtml()}
  ${/* v104 — the profile card moved to Settings ONLY (Mina 2026-12-06); it no longer renders here. */''}
  <h2 class="section-title-center">التدريب</h2>
  <div class="card train-card" id="train-card">
    ${/* v62 — per-level training cap: each level grants 5 points shared across all stats. v92 — the denominator is the real cap (5×level), not a hardcoded 5. */''}
    ${trainRemaining()>0 ? `<p class="muted">${trainRemaining()} نقطة</p>` : `<p class="muted">0 نقطة</p>`}
    ${statRows.map(r=>`<div class="train-row"><div class="train-info"><div class="train-name">${r.name} <b class="train-num">${r.total}</b></div></div><button class="train-btn"${(trainRemaining()<=0||Math.round(num(state.gold,0))<trainCost(r.base))?' disabled':''} onclick="window.__train('${r.k}')">${Math.round(num(state.gold,0))<trainCost(r.base)?fmt(trainCost(r.base))+' ذهب':fmt(trainCost(r.base))+' '+goldIcon()+' · 1+'}</button></div>`).join('')}
  </div>
  ${/* v129.18 (Mina 2026-12-12 «انقل العتاد المجهز لأيقونة المعدات») —
    the equipped list moves behind a «المعدات» button opening a modal
    panel (equippedPanelHtml); the hero pane keeps a one-line summary:
    equipped count, the weapon, and a warning dot on empty slots. */''}
  ${(()=>{ const eqCount = slots.filter(s=>state.equipped[s.slot]).length;
    const wid = state.equipped.weapon; const wit = wid?findItem(wid):null;
    return `<button class="card equip-open-btn" onclick="window.__openEquipment()"><span class="equip-open-ic">${ic('swords')}${eqCount<slots.length?'<i class="equip-warn-dot"></i>':''}</span><span class="equip-open-txt"><b>المعدات</b> <span class="muted">${eqCount}/${slots.length}</span></span><span class="equip-open-arrow"></span></button>`; })()}
  ${/* v62 — the activity card is gone (Mina: it was useless — 7 identical training lines in one minute). logActivity() itself stays; other code still calls it. */''}
  ` + topHtml; /* v129.17 fix pass 2 — Legacy (prestige) removed entirely per Mina 2026-12-12 «شيل الإرث خالص»: no entry card, no reset path. An already-earned state.legacy gold bonus keeps applying via legacyMult (not stripped). */
  startEmbers(); /* v94 — (re)bind the living-background canvas after the screen's innerHTML was replaced */
}
/* v129.18 — equipment panel: the equipped-gear rows that used to sit
   on the hero pane, unchanged (same trader-row markup the 129.17.2
   hotfix protects), inside the standard modal. Actions refresh the
   panel in place so unequip/sell never leave stale rows behind. */
const EQUIP_SLOTS = [
  { slot:'weapon', label:'سلاح' }, { slot:'armor', label:'درع' },
  { slot:'helmet', label:'خوذة' }, { slot:'gloves', label:'قفازات' },
  { slot:'boots', label:'حذاء' }, /* v129.26 — 5 slots (Mina) */
];
function equippedPanelHtml(){
  const rows = EQUIP_SLOTS.map(s=>{ const id=state.equipped[s.slot]; const it=id?findItem(id):null;
    return `<div class="card trader-row gear-row">${it?`${imgTag(it.img,'trader-thumb',it.name)}<div class="trader-row-info"><b>${namedItemName(it)}</b><span class="muted">${s.label} · ${itemStatLine(it)} · قوة ${effPower(it)}${enhBonus(it)>0?' (+'+enhBonus(it)+')':''}</span></div><button class="btn small" onclick="window.__unequip('${s.slot}')">انزع</button>${enhanceBtnHtml(it,id,1)}${sellInfo(it)?`<button class="btn small" onclick="window.__sellEquipped('${id}')">بيع</button>`:`<span class="muted">هدية — لا تُباع</span>`}`:`<div class="trader-thumb gear-thumb-empty"></div><div class="trader-row-info"><b>${s.label}</b><span class="muted">لا يوجد عتاد مجهّز</span></div>`}</div>`; }).join('');
  /* v129.19 (Mina 2026-12-12 14:28) — the panel holds BOTH sections:
     «المجهّز» above and «الحقيبة» (owned, unequipped) below, so gear
     management lives in one place. Equip/unequip refresh in place. */
  const eqIds = Object.values(state.equipped||{}).filter(Boolean);
  const bag = (state.inventory||[]).filter(id=>!eqIds.includes(id));
  const bagRows = bag.length ? bag.map(id=>{ const it=findItem(id); if(!it) return '';
    return `<div class="card trader-row gear-row">${imgTag(it.img,'trader-thumb',it.name)}<div class="trader-row-info"><b>${namedItemName(it)}</b><span class="muted">${itemStatLine(it)} · قوة ${effPower(it)}${enhBonus(it)>0?' (+'+enhBonus(it)+')':''}</span></div><button class="btn small" onclick="window.__equip('${id}')">جهّز</button>${enhanceBtnHtml(it, id, 1)}${sellInfo(it)?`<button class="btn small" onclick="window.__sellEquipped('${id}')">بيع</button>`:`<span class="muted">هدية — لا تُباع</span>`}</div>`; }).join('')
    : '<p class="muted">الحقيبة فارغة — اشترِ من السوق.</p>';
  return '<h3>المعدات</h3><button class="btn small" onclick="document.getElementById(\'modal\').classList.add(\'hidden\');window.__goScreen(\'market\')">السوق</button><h4>المجهّز</h4><div class="gear-rows">'+rows+'</div><h4>الحقيبة</h4><div class="gear-rows">'+bagRows+'</div>';
}
function enhanceBtnHtml(it, id, fromPanel){
  const enhLvl = Math.max(0, Math.round(num((state.enhance||{})[id], 0)));
  if(enhLvl>=maxEnhLevelFor(it)) return '<button class="btn small" disabled title="سقف تطوير هذه القطعة">الحد الأقصى ✓</button><span class="muted">سقف القطعة</span>';
  const req = enhanceForgeReq(enhLvl+1);
  if(hideoutRoomLvl('forge')<req) return '<button class="btn small" disabled>تطوير</button><span class="muted">يتطلب '+hideoutRoomName('forge')+' مستوى '+req+'</span>';
  return '<button class="btn small" onclick="window.__enhance(\''+id+'\''+(fromPanel?',1':'')+')">تطوير</button>';
}
window.__openEquipment = ()=>{ showModal(equippedPanelHtml()); };
/* v129.18 (Mina 2026-12-12 14:18) — equipped-row buttons stay plain and
   short («انزع» / «بيع»); the sell amount + enhance refund live here in
   the confirmation dialog (and in the sell toast), not on the button.
   Market/inventory sell labels are unchanged. */
window.__sellEquipped = id=>{
  const it = findItem(id); if(!it) return;
  const sv = sellInfo(it); if(!sv) return toast('لا يمكن بيعه');
  const enhLvl = Math.max(0, Math.round(num((state.enhance||{})[id], 0)));
  const enhRefund = enhanceRefund(it, enhLvl); /* v129.19 — 50% of formula gold, stones never refunded */
  const _onlyWeapon=state.equipped&&state.equipped.weapon===id&&!(state.inventory||[]).some(x=>x!==id&&String(x).indexOf('w')===0); showModal('<h3>بيع «'+namedItemName(it)+'»؟</h3>'+(_onlyWeapon?'<p><b>تنبيه: هذا سلاحك الوحيد — ستصبح بلا سلاح.</b></p>':'')+'<p class="muted">يمنحك الآن: '+itemStatLine(it)+' · قوة '+effPower(it)+(enhLvl>0?' (شامل تعزيز +'+enhLvl+')':'')+'</p><p>ستحصل على <b>'+sv.amount.toLocaleString('en-US')+' '+(sv.cur==='shard'?SHARD_TXT:'ذهب')+'</b>'+(enhRefund>0?' + استرداد نصف ذهب التطوير الذي دفعته <b>'+enhRefund.toLocaleString('en-US')+' ذهب</b>':'')+'.</p><button class="btn primary" onclick="window.__confirmSellEquipped(\''+id+'\')">بيع</button> <button class="btn" onclick="window.__openEquipment()">إلغاء</button>');
};
window.__confirmSellEquipped = async id=>{ await window.__sell(id); showModal(equippedPanelHtml()); };
function refreshEquipmentPanel(){
  const m = byId('modal');
  if(m && !m.classList.contains('hidden') && byId('modal-body') && byId('modal-body').innerHTML.indexOf('<h4>الحقيبة</h4>')>=0){
    byId('modal-body').innerHTML = equippedPanelHtml();
  }
}
let __trainBusy=false;
window.__train = async k=>{ if(__trainBusy) return; if(['attack','defense','speed','crit','stamina'].indexOf(k)<0) return; if(trainRemaining()<=0) return toast('لا نقاط متبقية — ارفع مستواك'); const cost=trainCost(state.stats[k]); if(state.gold<cost) return toast('ذهب غير كافٍ'); __trainBusy=true; try{ const _before={...state.stats}; state.gold-=cost; state.stats[k]=Math.round(num(_before[k],5))+1; ['attack','defense','speed','crit','stamina'].forEach(x=>{ if(x!==k) state.stats[x]=_before[x]; }); state.quests.q3=(state.quests.q3||0)+1; const _nm={attack:'الهجوم',defense:'الدفاع',speed:'الرشاقة',crit:'الحرجة',stamina:'التحمّل'}[k]; logActivity('درّبت '+_nm+' — أصبح '+state.stats[k]); renderTop(); renderCharacter(); await saveCloud(); toast('درّبت '+_nm+' +1 — أصبح '+state.stats[k]+' مقابل '+fmt(cost)+' ذهب'); } finally { __trainBusy=false; } }; /* v129.56.17 one stat, one charge, no multi-fire */
window.__equip = async id=>{ const it=findItem(id); if(!it) return toast('غير موجود'); if(!(state.inventory||[]).includes(id)) return toast('لا تملك هذا العنصر'); if(Object.values(state.equipped||{}).includes(id)) return toast('مجهّز بالفعل'); /* v129.41 C3 */ if(D.weapons.find(w=>w.id===id)) state.equipped.weapon=id; else if(D.armors.find(a=>a.id===id)) state.equipped.armor=id; else if(D.gloves.find(a=>a.id===id)) state.equipped.gloves=id; else if(D.boots.find(a=>a.id===id)) state.equipped.boots=id; else if(D.helmets.find(a=>a.id===id)) state.equipped.helmet=id; else if(D.crafted.find(a=>a.id===id)) state.equipped[(D.crafted.find(a=>a.id===id).slot)||'weapon']=id; else return toast('لا يمكن تجهيز هذا العنصر'); await saveCloud(); renderTop(); renderCharacter(); refreshEquipmentPanel(); toast('جهّزت «'+it.name+'»'); };
/* v129.14 (M-7) — سقف التطوير مربوط بالمستوى: +1 + كل 5 مستويات (1–4: +1، 5–9: +2 … 21+: +5)، فلا يقفز لاعب مستوى 1 بعتاد +5 فوق السلم. */
function maxEnhLevel(lvl){ return Math.min(5, 1+Math.floor(Math.max(1, Math.round(num(lvl, 1)))/5)); }
/* v129.19 — enhance rework (Mina 2026-12-12, spec enhance-rework-2026-12-12):
   gold degree d = round10(0.10 x P x 1.5^(d-1)), min 25; stones
   [2,3,5,8,12] (30 total); forge gate +2@2 +3@4 +4@6 +5@8 (+1 free).
   P = gold-equivalent price: gold items price as-is; shard items
   price x equation exchange G(L)/S(L) at the item's required level
   (enhance paid in gold+stones — no shard tax, never shard->gold);
   crafted gold+scrap*50; price:0 gifts power*50. No fail chance, no
   daily cap, no forge gold discount. Existing degrees grandfathered:
   the gate only blocks buying the NEXT degree. */
const ENH_STONES = [2,3,5,8,12];
const ENH_FORGE_REQ = [0,2,4,6,8];
function enhanceForgeReq(degree){ const d=Math.max(1, Math.min(5, Math.round(num(degree,1)))); return ENH_FORGE_REQ[d-1]; }
function enhanceShardRate(L){ L=Math.max(1, Math.min(100, Math.round(num(L,1)))); return (1825 + 13680*Math.min(3, 1+0.02*L)) / (25 + 0.1*L); }
function enhanceBasePrice(it){ if(!it) return 0; if(it.kind==='craft') return Math.max(0, Math.round(num(it.gold,0)) + Math.round(num(it.scrap,0))*50); const p=Math.max(0, num(it.price,0)); if(p>0){ const isShard = it.kind==='shard' || (it.kind==='trader' && it.cur==='shard'); return isShard ? p*enhanceShardRate(marketReqLevel(it)) : p; } return Math.max(0, Math.round(num(it.power,0)))*50; }
function enhanceCost(it, degree){ const d=Math.max(1, Math.min(5, Math.round(num(degree,1)))); const gold=Math.max(25, Math.ceil(0.10*enhanceBasePrice(it)*Math.pow(1.5, d-1)/10 - 0.5)*10 /* round10, half-down (spec table: 10,125 -> 10,120) */); return { gold:gold, stones:ENH_STONES[d-1] }; }
function enhanceRefund(it, lvl){ const L=Math.max(0, Math.min(5, Math.round(num(lvl,0)))); let sum=0; for(let d=1; d<=L; d++) sum+=enhanceCost(it,d).gold; return Math.round(sum/2); }
window.__enhance = (id, fromPanel)=>{ const it=findItem(id); if(!it) return toast('غير موجود'); const lvl=Math.max(0, Math.round(num((state.enhance||{})[id],0))); const cap=maxEnhLevelFor(it); if(lvl>=cap) return toast('وصل للحد الأقصى +'+cap+(cap<maxEnhLevel(state.level)?' — لا يتجاوز قوة سلاح السلّم التالي':' (مستواك '+Math.max(1, Math.round(num(state.level,1)))+')')); const req=enhanceForgeReq(lvl+1); if(hideoutRoomLvl('forge')<req) return toast('يتطلب '+hideoutRoomName('forge')+' مستوى '+req); const c=enhanceCost(it, lvl+1); const goldOk=Math.round(num(state.gold,0))>=c.gold; const stonesOk=Math.round(num(state.scrap,0))>=c.stones; const warn=!goldOk?'ذهب غير كافٍ':(!stonesOk?'أحجار الظل غير كافية (لديك '+Math.round(num(state.scrap,0))+')':''); showModal('<h3>تطوير «'+namedItemName(it)+'»</h3><p>التطوير إلى +'+(lvl+1)+': <b'+(goldOk?'':' class="req-lock"')+'>'+c.gold.toLocaleString('en-US')+' ذهب</b> + <b'+(stonesOk?'':' class="req-lock"')+'>'+c.stones+' أحجار ظل</b> — قوة +1</p>'+(warn?'<p class="req-lock">'+warn+'</p>':'')+'<button class="btn primary" '+(goldOk&&stonesOk?'':'disabled ')+'onclick="window.__confirmEnhance(\''+id+'\''+(fromPanel?',1':'')+')">طوّر</button> <button class="btn" onclick="'+(fromPanel?'window.__openEquipment()':'document.getElementById(\'modal\').classList.add(\'hidden\')')+'">إلغاء</button>'); };
window.__confirmEnhance = async (id, fromPanel)=>{ const it=findItem(id); if(!it) return toast('غير موجود'); if(!(state.inventory||[]).includes(id)) return toast('لا تملك هذا العنصر'); const lvl=Math.max(0, Math.round(num((state.enhance||{})[id],0))); if(lvl>=maxEnhLevelFor(it)) return toast('وصل للحد الأقصى'); const req=enhanceForgeReq(lvl+1); if(hideoutRoomLvl('forge')<req) return toast('يتطلب '+hideoutRoomName('forge')+' مستوى '+req); const c=enhanceCost(it, lvl+1); if(Math.round(num(state.gold,0))<c.gold) return toast('ذهب غير كافٍ'); if(Math.round(num(state.scrap,0))<c.stones) return toast('أحجار الظل غير كافية (لديك '+Math.round(num(state.scrap,0))+')'); const _txn = await nfItemTxn('enhance', id); if(!_txn) return; if(!_txn.fallback){ c.gold=_txn.cost_gold; c.stones=_txn.cost_stones; } state.gold=Math.round(num(state.gold,0))-c.gold; state.scrap=Math.round(num(state.scrap,0))-c.stones; state.enhance=state.enhance||{}; state.enhance[id]=lvl+1; await saveCloud(); renderTop(); renderCharacter(); if(fromPanel) showModal(equippedPanelHtml()); else document.getElementById('modal').classList.add('hidden'); toast('تم التطوير إلى +'+(lvl+1)); };
/* v74 — EVERY item sells, always (Mina 2026-12-04: «عاوز اقدر ابيع اى
   سلاح — عاوز كلمة بيع على كل الاسلحة»). One "half value" rule, and
   the currency follows what the item was bought with — NEVER a
   shard→gold conversion (v69 rule: the shard→gold exchange was removed
   and shard-item gold selling was deliberately blocked):
   - gold items (kind 'gold', trader cur 'gold'): floor(price/2) 🪙
   - shard items (kind 'shard', trader cur 'shard'): floor(price/2) ◆
   - price:0 items (exclusive / crafted / nemesis):
     floor(power × 50) 🪙 (e.g. power-30 doom launcher at
     4,500 sells for 2,250). v129.14 — first-top-up gifts (kind
     'first-topup') do NOT sell at all: a free gift must not convert
     to gold (the power-25 sword used to pay 1,250). v129.17 (E-3) — exclusive/nemesis reward weapons join the same rule (w17 sold for 1,650 gold and was re-granted weekly = infinite gold). v129.13 — the named legendary (w19-named,
     power 38 → 1,900) was cancelled by Mina's decision and no longer
     exists as an item; owned copies convert to 1,900 gold in
     sanitizeState. The player-market LISTING rules are unchanged:
   shard/exclusive items still cannot be listed (__listItem blocks
   them); this is only the direct «بيع» button. */
function sellInfo(it){ if(!it) return null; /* v129.14 (playtest 2026-12-10 #4) — هدايا الشحنة الأولى (kind 'first-topup') لا تُباع: سعرها 0 فكانت تُباع بذهب مجاني (السيف 1,250 + الدرع 500) رغم أنها هدية بلا سعر. */
  if(it.kind==='first-topup'||it.kind==='exclusive'||it.kind==='nemesis') return null; /* v129.17 (E-3) — exclusive/nemesis reward weapons (w13, w14, w17, w20-tournament, w-worldsend-bow, w-first-king-blade) are free gifts like first-topup: selling w17 for 1,650 gold and re-claiming it weekly from __claimClanChampionSword was an infinite gold loop. */ /* v129.22 — trader exclusives (tx*): sell-back = half the GOLD part only; the stones paid are never refunded (spec §6), so no buy-sell loop even at deal price. */ if(it.exclusive && num(it.goldPrice,0)>0) return { amount: Math.max(1, Math.floor(num(it.goldPrice,0)/2)), cur:'gold' }; const isShard = it.kind==='shard' || (it.kind==='trader' && it.cur==='shard'); const p=Math.round(num(it.price,0)); if(p>0) return { amount: Math.max(1, Math.floor(p/2)), cur: isShard?'shard':'gold' }; /* v129.14 (L-8) — المصنوعات (c1–c4): نصف تكلفة الصنع الكاملة (ذهب + أحجار×50): c1/c2 → 700، c3 → 1000، c4 → 4300. */ if(it.kind==='craft') return { amount: Math.max(1, Math.floor((Math.round(num(it.gold,0)) + Math.round(num(it.scrap,0))*50)/2)), cur: 'gold' }; /* v112 — price:0 ALWAYS pays gold (market audit #7): the old branch paid shards for a price:0 shard item (none exists today, but the rule is gold-only). */ return { amount: Math.floor(num(it.power,0)*50), cur: 'gold' }; }
function sellLabel(it){ const sv=sellInfo(it); if(!sv) return ''; const el2=Math.max(0, Math.round(num((state.enhance||{})[it.id], 0))); const er=enhanceRefund(it, el2); return 'بيع ('+sv.amount.toLocaleString('en-US')+' '+(sv.cur==='shard'?SHARD_GEM:goldIcon())+(er>0?' + استرداد تطوير '+er.toLocaleString('en-US')+' ذهب':'')+')'; } /* fix pass 2 — enhance refund was toast-only */
window.__sell = async id=>{ const it=findItem(id); if(!it) return toast('غير موجود'); if(!(state.inventory||[]).includes(id) && !Object.values(state.equipped||{}).includes(id)) return toast('لا تملك هذا العنصر'); /* v129.41 C3: no infinite sell */ const sv=sellInfo(it); if(!sv || sv.amount<=0) return toast('لا يمكن بيعه'); const _txn = await nfItemTxn('sell', id); if(!_txn) return; if(!_txn.fallback){ sv.amount=_txn.sell_amount; sv.cur=_txn.sell_cur; } let sellShown=sv.amount; /* v129.43 */ if(sv.cur==='shard') state.shards+=sv.amount; else { state.gold+=sv.amount; sellShown=sv.amount+trackGold(sv.amount, true); } /* v92 — selling for gold now counts toward the gold counters · v129.14 (L-8) — noBonus: البيع يدفع 50% صافية بلا مكافأة مرافق/اشتراك مميز (كانت تصل ~74%). */
  /* v129.19 — استرداد 50% من ذهب صيغة التطوير حتى الدرجة الحالية، الأحجار لا تُسترد، ويُمسح مستوى التطوير مع البيع. */
  const enhLvl=(state.enhance||{})[id]||0; const enhRefund=(_txn && !_txn.fallback) ? Math.max(0,Math.round(num(_txn.enhance_refund,0))) : enhanceRefund(it, enhLvl); /* v129.43 */
  if(enhRefund>0){ state.gold+=enhRefund; }
  if(state.enhance) delete state.enhance[id]; /* v62 — selling an equipped item must clear its slot, or the ghost keeps granting stats. */ Object.keys(state.equipped||{}).forEach(k=>{ if(state.equipped[k]===id) state.equipped[k]=null; }); { const _i=state.inventory.indexOf(id); if(_i>=0) state.inventory.splice(_i,1); } await saveCloud(); renderTop(); renderCharacter(); refreshEquipmentPanel(); toast('بعت '+namedItemName(it)+' بـ '+sellShown.toLocaleString('en-US')+' '+(sv.cur==='shard'?SHARD_TXT:'ذهب')+(enhRefund>0?' + استرداد تطوير '+enhRefund.toLocaleString('en-US')+' ذهب':'')); };
/* v63 — the chapter reward is paid ONCE per chapter (first read only):
   the old code paid +100 gold + 40 XP on every tap, an infinite free
   gold fountain. state.readChapters tracks which chapters already paid. */
window.__readChapter = async ()=>{
  const chap = Math.min(6, Math.floor(Math.max(1, Math.round(num(state.level, 1)))/2)+1);
  state.readChapters = state.readChapters||{};
  if(state.readChapters[chap]) return toast('قرأت هذا الفصل بالفعل — المكافأة مرة واحدة فقط لكل فصل');
  state.readChapters[chap]=true;
  state.gold+=100; const storyBonus=trackGold(100); const storyTotal=100+storyBonus; const xpGot=gainXp(40); await saveCloud(); renderTop(); renderScreen(currentScreen);
  toast('قرأت فصلاً جديداً: +'+storyTotal+' ذهب، +'+xpGot+' خبرة');
};
/* v127.3 — gift-code redeem: local codes first (NIGHTFALL/MOON, unchanged),
   then the Supabase redeem_gift_code RPC for owner-created codes. Before
   v127.3 the box only knew the two local codes, so a real owner code
   answered «كود غير صحيح»; the RPC helper (__redeemGiftCode) was dead code
   that read a nonexistent #gift-code-input, so it could never have run. */
function giftMsg(m){ const el=$('#gift-msg'); if(el) el.textContent=m||''; if(m) toast(m); }
window.__gift = async ()=>{ giftMsg('');
  const code=normGiftCode(($('#gift-code').value||''));
  if(!code) return giftMsg('اكتب الكود أولاً');
  const r=D.giftCodes[code];
  if(r){
    if(state.giftCodes.includes(code)) return giftMsg('استخدمت هذا الكود من قبل');
    /* v129 (audit H-02) — the grant and the used-code mark save together;
       if the save fails, roll the grant BACK so the code can be redeemed
       again after reconnect instead of being silently lost (local codes
       have no server-side record to recover from). */
    const _ctrBefore = JSON.stringify({g:state.goldToday,gw:state.goldWeek,q:state.quests});
    const goldBefore = Math.max(0, Math.round(num(state.gold, 0)));
    const shardsBefore = Math.max(0, Math.round(num(state.shards, 0)));
    state.giftCodes.push(code);
    state.gold+=r.gold; const codeBonus=trackGold(r.gold); const codeTotal=r.gold+codeBonus;
    state.shards+=r.shards;
    const savedLocal = await saveCloud(); renderTop(); renderSettings();
    if(!savedLocal){
      state.gold=goldBefore; state.shards=shardsBefore; try{ const _c=JSON.parse(_ctrBefore); state.goldToday=_c.g; state.goldWeek=_c.gw; state.quests=_c.q; }catch(e){}
      state.giftCodes=state.giftCodes.filter(c=>c!==code);
      saveSoon(); renderTop(); renderSettings();
      return toast('تعذّر حفظ المكافأة — لم يُستهلك الكود، حاول لاحقاً عند عودة الاتصال');
    }
    return toast('تم! +'+codeTotal+' ذهب، +'+r.shards+' شظايا');
  }
  /* Not a local code: ask the server. The RPC validates + records the
     redemption atomically (one per player per code); the client only
     credits the exact reward the RPC confirms — never before. */
  if(!sb) return giftMsg('أكواد الهدايا تحتاج السحابة — تحقق من الاتصال وحاول لاحقاً');
  /* v129 (audit H-02) — confirm the save path works BEFORE the RPC burns
     the code server-side: a failed pre-save means the code is NOT redeemed
     and the player can retry later with the code intact. */
  const preSaved = await saveCloud();
  if(!preSaved) return giftMsg('تعذّر الاتصال بالسيرفر — لم يُستبدل الكود، حاول لاحقاً');
  let res;
  try{
    toast('جارٍ التحقق من الكود…');
    const { data, error } = await withTimeout(sb.rpc('redeem_gift_code', { p_code:code }), 10000, 'gift'); /* v129.55 invalid code never hangs silently */
    if(error) throw error;
    res=data;
  }catch(e){
    const msg=String((e && e.message)||'');
    if(msg.indexOf('does not exist')>=0 || msg.indexOf('42883')>=0 || msg.indexOf('PGRST202')>=0) return giftMsg('أكواد الهدايا غير متاحة حالياً.');
    return giftMsg('تعذّر التحقق من الكود — حاول لاحقاً');
  }
  if(!res || res.ok!==true){ const key=(res && res.error)||'not_found'; return giftMsg(GIFT_ERROR_MSGS[key]||'الكود غير صحيح — تأكد من الكود وحاول تاني'); }
  const amt=Math.max(0, Math.round(num(res.reward_amount, 0)));
  let rewardText='';
  if(res.reward_type==='gold'){ state.gold=Math.max(0, Math.round(num(state.gold, 0)))+amt; logActivity('استبدلت كود هدية: +'+amt+' ذهب'); rewardText=amt+' ذهب!'; }
  else if(res.reward_type==='stones'){ state.scrap=Math.max(0, Math.round(num(state.scrap, 0)))+amt; logActivity('استبدلت كود هدية: +'+amt+' أحجار ظل'); rewardText=amt+' أحجار ظل!'; }
  else if(res.reward_type==='shards'){ state.shards=Math.max(0, Math.round(num(state.shards, 0)))+amt; logActivity('استبدلت كود هدية: +'+amt+' '+SHARD_TXT); rewardText=amt+' '+SHARD_TXT+'!'; }
  else { return toast('تعذّر التحقق من الكود — حاول لاحقاً'); }
  const inp=$('#gift-code'); if(inp) inp.value='';
  /* v129 (audit H-02) — the reward is already in memory; if this save
     fails, saveCloud already toasted once and scheduled a background
     retry, so the reward persists on the next successful save instead
     of vanishing with a burned code. */
  const savedAfter = await saveCloud(); renderTop(); renderSettings();
  if(savedAfter) toast('حصلت على '+rewardText);
  else toast('حصلت على '+rewardText+' — لكن تعذّر حفظها الآن؛ ابقَ في اللعبة وسيُحفظ تقدّمك تلقائياً عند عودة الاتصال');
};
/* v127.3 — invite codes are validated against REAL player invite codes
   before anything is granted. Before v127.3 the box accepted ANY string
   (it never checked the code against a player): a gift code typed here
   was "accepted" once, paid the invite reward, and burned the player's
   one invite redemption — while the gift-code reward itself never arrived.
   A rejection grants nothing, records nothing, and leaves inviteRedeemed
   false so a real invite code can still be redeemed afterwards. */
window.__redeemInvite = async ()=>{
  const code=($('#invite-code').value||'').trim().toUpperCase();
  if(!code) return toast('اكتب كود الدعوة');
  if(state.inviteRedeemed) return toast('استخدمت كود دعوة من قبل');
  if(code===state.inviteCode) return toast('لا يمكنك استخدام كودك أنت');
  if(!sb) return toast('كود الدعوة يحتاج السحابة — تحقق من الاتصال وحاول لاحقاً');
  let inv=null;
  try{
    /* v129.11 (L-13) — فلتر على الخادم على snapshot->>inviteCode بدل
       قراءة أول 200 ملف وتصفيتها محلياً. نحتاج id فقط (لصف invite_credits). */
    const { data, error } = await sb.from('profiles').select('id').eq('snapshot->>inviteCode', code).maybeSingle();
    if(error) throw error;
    inv=data||null;
  }catch(e){ return toast('تعذّر التحقق من الكود — حاول لاحقاً'); }
  if(!inv) return toast('ده مش كود دعوة');
  state.inviteRedeemed=true; state.gold+=150; const redeemBonus=trackGold(150); const redeemTotal=150+redeemBonus; state.shards+=5;
  renderTop(); /* v73 (fix 8) — show the new balance immediately. */
  /* v129.14 (L-3) — نتيجة الإدخال تُفحص: فشله (شبكة/تكرار) يسترجع المنح
     كاملاً بدل ابتلاعه في catch فارغ — منح بلا سجل كان يضيع حق صاحب الكود. */
  let invErr=null;
  try{ const { data:invData, error:invRpcErr } = await sb.rpc('invite_redeem_credit', { p_inviter_id:inv.id });
    if(invRpcErr && rpcMissingErr(invRpcErr)){ const { error:invInsErr } = await sb.from('invite_credits').insert({ inviter_id:inv.id, redeemer_name:state.name }); invErr=invInsErr||null; }
    else if(invRpcErr) invErr = invRpcErr;
    else if(!invData || !invData.ok) invErr = new Error((invData&&invData.error)||'invite_rejected');
  }catch(e){ invErr=e; }
  if(invErr){
    state.inviteRedeemed=false; state.gold=Math.max(0, Math.round(num(state.gold, 0))-redeemTotal); state.shards=Math.max(0, Math.round(num(state.shards, 0))-5);
    if(state.goldToday) state.goldToday.amount=Math.max(0, Math.round(num(state.goldToday.amount, 0))-redeemTotal);
    if(state.goldWeek) state.goldWeek.amount=Math.max(0, Math.round(num(state.goldWeek.amount, 0))-redeemTotal);
    if(state.quests) state.quests.q4=Math.max(0, Math.round(num(state.quests.q4, 0))-redeemTotal);
    renderTop();
    return toast('تعذّر تسجيل الدعوة — لم تُمنح المكافأة، حاول لاحقاً');
  }
  await saveCloud(); renderTop(); renderSettings();
  toast('تم! +'+redeemTotal+' ذهب، +5 شظايا — وصاحب الكود سيأخذ 100 ذهب و20 شظية');
};
window.__claimLegend = async chainId=>{
  const ch=(D.legendChains||[]).find(x=>x.id===chainId); if(!ch) return;
  /* v118 (Batch 1, H-16) — persistent flag first: selling the sword must
     NOT reopen the claim. The inventory check stays as a second guard
     (it also covers pre-v118 claims on the first load before sanitize
     self-heals the flag). */
  if((state.legendClaimed||{})[chainId]) return toast('استلمت هذا السلاح من قبل');
  if((state.inventory||[]).includes(ch.reward)) return toast('استلمت هذا السلاح من قبل');
  if(legendDoneCount(chainId)<3) return toast('أكمل المراحل الثلاث أولاً');
  state.inventory.push(ch.reward); state.legendQuests[chainId]=3; state.legendClaimed=state.legendClaimed||{}; state.legendClaimed[chainId]=true; checkVoidPath();
  renderTop(); renderQuests(); renderCharacter(); toast('حصلت على «'+ch.rewardName+'»!'); saveOrWarn(); /* v129.53 */
};
/* __legacyReset removed 2026-12-12 (Mina: «شيل الإرث خالص»). */

/* Original contract board — names/descriptions as in the original. */
const CONTRACT_DEFS = [
  { id:'m1', name:'إحراق مخبأ آمن', desc:'لا تترك سوى علامة حرق وشائعة.', dur:'8 دقائق', durMs:480000, energy:6, reward:348, xp:73, drop:15 },
  /* v45 — توصيل الدفتر الأسود is the one contract visible in Mina's
     original screenshot (9b45834b): 30s, 3 energy, 131 gold, 32 XP,
     8% loot chance. m1/m3 have no screenshot evidence yet — their
     values are the old estimates. */
  { id:'m2', name:'توصيل الدفتر الأسود', desc:'انقل دفترًا عبر وسط المدينة دون أن يتعقّبك أحد.', dur:'5 دقائق', durMs:300000, energy:3, reward:131, xp:32, drop:8 },
  { id:'m3', name:'غارة على الميناء', desc:'اقتحم مستودعاً في الميناء واستولِ على بضاعته.', dur:'15 دقائق', durMs:900000, energy:8, reward:520, xp:120, drop:20 },
  /* v86 — 9 new contracts (Mina: only 3 existed). Same ratios as the
     originals: gold 44–65 per energy, XP 11–15 per energy, drop 8–20%. */
  { id:'m4', name:'سرقة شحنة الأسلحة', desc:'اعترض شحنة أسلحة قبل وصولها لمخازن الفصيل المنافس.', dur:'11 دقائق', durMs:660000, energy:5, reward:280, xp:65, drop:12 },
  { id:'m5', name:'حماية التاجر', desc:'رافق تاجراً عبر الأحياء الخطرة حتى يصل ببضاعته سالماً.', dur:'8 دقائق', durMs:480000, energy:4, reward:200, xp:50, drop:10 },
  { id:'m6', name:'تخريب برج المراقبة', desc:'عطّل برج مراقبة العدو قبل هجوم الفجر.', dur:'11 دقائق', durMs:660000, energy:7, reward:420, xp:95, drop:16 },
  { id:'m7', name:'تحصيل دين قديم', desc:'حصّل ديناً قديماً من تاجر يتهرّب منذ شهور.', dur:'5 دقائق', durMs:300000, energy:3, reward:150, xp:38, drop:9 },
  { id:'m8', name:'تهريب عبر الأنفاق', desc:'مرّر بضاعة محظورة عبر أنفاق المدينة القديمة.', dur:'11 دقائق', durMs:660000, energy:6, reward:330, xp:78, drop:14 },
  { id:'m9', name:'إسكات المخبر', desc:'أسكت مخبراً يبيع أسرار فصيلك قبل أن يتكلم.', dur:'15 دقائق', durMs:900000, energy:8, reward:500, xp:110, drop:18 },
  { id:'m10', name:'سرقة خزنة البنك', desc:'افتح خزنة البنك في وضح النهار واخرج بالغنيمة.', dur:'11 دقائق', durMs:660000, energy:7, reward:400, xp:90, drop:15 },
  { id:'m11', name:'مرافقة القافلة', desc:'احرس قافلة إمدادات عبر الصحراء حتى بوابة المدينة.', dur:'8 دقائق', durMs:480000, energy:5, reward:260, xp:62, drop:11 },
  { id:'m12', name:'حرق سجلات الشرطة', desc:'أحرق سجلات الشرطة التي تدين رجال فصيلك.', dur:'8 دقائق', durMs:480000, energy:4, reward:220, xp:52, drop:10 },
];
function renderContracts(){
  const mult = isFullMoonNow()?2:1;
  const ac = state.activeContract;
  const activeHtml = ac ? (()=>{ const c=CONTRACT_DEFS.find(x=>x.id===ac.id)||{name:'عقد'}; if(ac.goldTotal==null){ ac.goldTotal=previewGold(ac.reward,'contract'); ac.xpTotal=previewXp(ac.xp||30,'contract'); ac.dropLocked=Math.max(0,Math.min(100,Math.round(num(ac.drop,15)*huntEventMult()))); saveSoon(); } /* v129.56.10 legacy contract locks at first view, then never moves */ const left=Math.max(0, ac.endsAt-Date.now()); const done=left<=0; return `<div class="card contract-card active-contract"><h3>عقد جارٍ: ${c.name}</h3><p>${ac.goldTotal} ${goldIcon()}${isGoldDay()?' (شامل يوم الذهب ×2)':''} + ${ac.xpTotal} خبرة (مثبتة من وقت القبول) + 20 نقاط تذكرة الموسم — الوقت المتبقي: <b id="contract-timer">${done?'انتهى الوقت!':(()=>{const sec=Math.ceil(left/1000);return sec>=60?Math.floor(sec/60)+' دقيقة و'+(sec%60)+' ثانية':sec+' ثانية';})()}</b></p>${done?`<button class="btn primary" onclick="window.__claimContract()">استلام المكافأة</button>`:`<button class="btn primary" disabled>استلام المكافأة</button>`}${done?'<button class="btn" disabled>انتهى — استلم مجاناً</button>':finishUsedToday()>=3?'<button class="btn" disabled>وصلت للحد اليومي (3)</button>':Math.round(num(state.shards,0))<vipFinishCost()?`<button class="btn" disabled>إنهاء فوري — تحتاج ${vipFinishCost()} شظايا</button>`:`<button class="btn" onclick="window.__finishContractNow()">إنهاء فوري (${vipFinishCost()} ${SHARD_GEM})</button>` /* v129.43 */ /* v129.17 (market audit نصوص-م4) — 2 شظايا = 40% لا «نصف الثمن» · fix pass 2: no instant-finish once claimable (shard waste) */}</div>`; })() : '';
  /* v45 — title and layout matched to the original's contracts screen
     (screenshot 9b45834b): "العقود — الحانة", board label as plain bold
     text, refresh as a dark pill button, stats in a 2x2 grid in the
     original's order (duration / energy / gold / XP), drop chance as
     its own line. */
  const _ql=quickContractLeft();
  const _qd=CONTRACT_DEFS.find(c=>c.id==='m7')||CONTRACT_DEFS[0]; const _quickHtml='<div class="card quick-contract-card"><h3>عقد سريع مجاني</h3><p class="muted">بدون طاقة · +'+previewGold(_qd.reward,'contract')+' ذهب'+(isGoldDay()?' (شامل يوم الذهب ×2)':'')+' · +'+previewXp(_qd.xp,'contract')+' خبرة · كل 4 ساعات'+(_ql>0?' · متاح بعد '+Math.floor(_ql/3600000)+' ساعة و'+Math.ceil((_ql%3600000)/60000)+' دقيقة':'')+'</p><button class="btn primary" '+((ac||_ql>0)?'disabled':'')+' onclick="window.__quickContract()">'+(ac?'لديك عقد نشط':(_ql>0?'متاح بعد '+Math.ceil(_ql/60000)+' دقيقة':'استلم العقد السريع الفوري'))+'</button></div>';
  const _last=(!ac&&state.lastContractId)?CONTRACT_DEFS.find(c=>c.id===state.lastContractId):null;
  const _againHtml=_last?'<div class="card again-contract-card"><button class="btn primary" '+(Math.round(num(state.energy,0))<_last.energy?'disabled':'')+' onclick="window.__mission(\''+_last.id+'\')">عقد تاني · '+_last.name+' ('+_last.energy+' طاقة)</button></div>':'';
  $('#screen-contracts').innerHTML = screenHead('contracts') + `
    ${_quickHtml}${_againHtml}${activeHtml}
  ${[...CONTRACT_DEFS].sort((a,b)=>a.energy-b.energy).map(c=>`<div class="card contract-card"><h3 class="contract-name">${c.name}</h3><p class="muted contract-desc">${c.desc}</p><div class="contract-stats"><span>${ic('stopwatch')} ${c.dur}</span><span class="cyan">${energyIcon()} ${c.energy}</span><span class="gold">${previewGold(c.reward*mult,'contract')} ${goldIcon()}${isGoldDay()?' <small style="display:block">(شامل يوم الذهب ×2)</small>':''}</span><span class="purple">${ic('star')} ${previewXp(c.xp,'contract')}</span></div><p class="contract-drop">فرصة أحجار ظل ${c.drop}%</p><button class="btn primary accept-btn" ${(ac||Math.round(num(state.energy,0))<c.energy)?'disabled':''} onclick="window.__mission('${c.id}')">${ac?'لديك عقد نشط':(Math.round(num(state.energy,0))<c.energy?'تحتاج '+c.energy+' طاقة (لديك '+Math.round(num(state.energy,0))+')':'اقبل')}</button></div>`).join('')}`;
}
/* v55 — the wandering trader: 6 EXCLUSIVE weapons (kind 'trader' in
   data.js — never sold in the Market), 3 gold + 3 shard, rotating 3/day
   deterministically, each once a day. Each item shows its own new image.
   (v53 sold market items at normal prices with no images — replaced.)
   v56 — library grew to 30 weapons (15 gold + 15 shard), same rotation.
   v57 — the modal now shows ALL 30 weapons: today's 3 as full cards with
   buy buttons, the other 27 as compact dimmed rows with an "appears in N
   days" label. LABEL MATH (truthful, not the naive formula): the rotation
   is a sliding 3-day window — day d shows pool[d], pool[d+1], pool[d+2] —
   so a weapon at pool index p with r = (p - day) mod 30 is buyable TODAY
   when r <= 2 and first becomes buyable in (r - 2) days otherwise. The
   label uses that days-until-buyable, so "يظهر غداً" really means tomorrow. */
/* v129.22 — wandering trader EXCLUSIVES rework (Mina 2026-12-12
   «عاوز تطورو بالحصرية», spec trader-exclusives-2026-12-12): four
   shelves — daily deal (-45%, 1/day, Cairo midnight) · exclusives
   (tx1–tx10 + بومة القافلة, 3-day rotation, once per lifetime) ·
   materials (shadow-stone bundles, cap 10 stones/cycle) · legacy wt*
   shelf (3 rotating, 1/day each). The old global 1-buy/day cap is
   gone; limits are per shelf. Mixed prices pay gold+stones atomically;
   sell-back is half the gold part only (stones never refunded), so
   even the -45% deal cannot loop (pay 55% → sell 50%). */
function traderCycleNow(){ return Math.floor(Math.floor(Date.now()/864e5)/3); }
function traderEnsureState(){
  const cycle = traderCycleNow();
  if(state.traderCycle!==cycle){ state.traderCycle=cycle; state.traderStonesBought=0; }
  const today = frostCairoDateStr();
  if(state.traderDealDate!==today){ state.traderDealDate=today; state.traderDealBought=false; }
  const day = Math.floor(Date.now()/864e5);
  if(state.traderDay!==day){ state.traderDay=day; state.traderBought=[]; }
  return cycle;
}
/* Casual daily gold income (§2.6 yardstick, same curve the market
   equation harness uses) — stone-bundle prices are days of this. */
function casualGoldIncome(L){ L=Math.max(1, Math.min(100, Math.round(num(L,1)))); return Math.min(180, 80+L)*57*Math.min(3, 1+0.02*L) + Math.min(1825, 850+50*L); }
function stoneBundlePrice(n, L){ const days = n>=10 ? 0.9 : 0.5; return Math.round(casualGoldIncome(L)*days/10)*10; }
function traderExclusives(){ return (D.weapons||[]).filter(w=>w.exclusive); }
/* Rotation display (spec §2): nearest band ≤ level, next band above
   (locked aspiration), one deterministic-random from the rest. */
function traderShownExclusives(level, cycle){
  const all = traderExclusives().slice().sort((a,b)=>a.minLevel-b.minLevel);
  if(!all.length) return [];
  let band = all[0], next = null;
  for(const w of all){ if(w.minLevel<=level) band=w; else { next=w; break; } }
  const shown = [band];
  if(next && next.id!==band.id) shown.push(next);
  const rest = all.filter(w=>!shown.includes(w));
  if(rest.length){
    let h = (Math.round(num(cycle,0))*2654435761) >>> 0;
    shown.push(rest[h % rest.length]);
  }
  return shown;
}
function traderNextBand(level){
  const all = traderExclusives().slice().sort((a,b)=>a.minLevel-b.minLevel);
  return all.find(w=>w.minLevel>level) || null;
}
/* Daily deal (spec §5): deterministic from Cairo date + level band,
   rotating type stones → wt → exclusive → potions; falls back when the
   type is unavailable (owned / cap full) so a deal always exists.
   Pay 55% of the gold part; stones part (exclusives) paid in full. */
function traderDealFor(dateStr, level){
  const owned = id => (state.inventory||[]).includes(id);
  const parts = String(dateStr||frostCairoDateStr()).split('-').map(Number);
  const dayNum = Math.floor(Date.UTC(parts[0], parts[1]-1, parts[2]) / 864e5);
  const band = traderExclusives().filter(w=>w.minLevel<=level).length;
  const types = ['stones','wt','exclusive','potions'];
  const start = ((dayNum + band) % 4 + 4) % 4;
  for(let k=0;k<4;k++){
    const type = types[(start+k)%4];
    if(type==='stones'){
      if(Math.max(0, Math.round(num(state.traderStonesBought,0))) + 10 > 10) continue;
      const nominal = stoneBundlePrice(10, level);
      return { type, stones:10, nominal, gold:Math.round(nominal*0.55), stonePrice:0, name:'حزمة كبيرة — 10 أحجار ظل' };
    }
    if(type==='wt'){
      const pool = (D.weapons||[]).filter(w=>w.kind==='trader' && !w.exclusive && !owned(w.id) && marketReqLevel(w)<=level) /* v129.56.10 deal never promotes a locked item */
        .sort((a,b)=>Math.abs(marketReqLevel(a)-level)-Math.abs(marketReqLevel(b)-level));
      if(!pool.length) continue;
      const it = pool[((dayNum%pool.length)+pool.length)%pool.length];
      return { type, id:it.id, nominal:it.price, gold:Math.round(it.price*0.55), cur:it.cur, stonePrice:0, name:it.name, minLevel:marketReqLevel(it) }; /* v129.38 playtest: deal carries its level gate */
    }
    if(type==='exclusive'){
      const it = traderExclusives().filter(w=>w.minLevel<=level && !owned(w.id)).sort((a,b)=>b.minLevel-a.minLevel)[0] || null; /* v129.56.10 highest band you can actually use, never the locked next band */
      if(!it) continue;
      return { type, id:it.id, nominal:it.goldPrice, gold:Math.round(it.goldPrice*0.55), stonePrice:it.stonePrice, name:it.name, minLevel:it.minLevel }; /* v129.38 playtest */
    }
    if(type==='potions'){
      const nominal = 3*1200; /* 3× جرعة البرق الكبير list price */
      return { type, refills:3, nominal, gold:Math.round(nominal*0.55), stonePrice:0, name:'3 جرعات ملء طاقة كاملة' };
    }
  }
  return null;
}
function traderPinnedDeal(){ /* v129.56.15 deal computed ONCE per Cairo day and pinned: banner/modal/buy read the same deal, level-up or inventory change cannot swap weapon/price (playtest 2026-12-24 banner 1540 vs modal 1155) */
  traderEnsureState();
  const today = state.traderDealDate;
  const pin = state.traderDealPinned;
  if(pin && pin.date===today && pin.deal && pin.deal.name) return pin.deal;
  const deal = traderDealFor(today, state.level);
  state.traderDealPinned = deal ? { date: today, deal } : null;
  if(deal && typeof saveSoon==='function') saveSoon();
  return deal;
}
function traderCountdownText(ms){
  const s = Math.max(0, Math.floor(ms/1000));
  const d = Math.floor(s/86400), h = Math.floor((s%86400)/3600), m = Math.floor((s%3600)/60);
  if(d>0) return 'بعد '+d+' يوم و '+h+' ساعة';
  if(h>0) return 'بعد '+h+' ساعة و '+m+' دقيقة';
  return 'بعد '+m+' دقيقة';
}
window.__traderHelp = ()=>{
  showModal('<h3>التاجر المتجول</h3><p>حصريات لا توجد في السوق: أسلحة قوية تُدفع بالذهب وأحجار الظل، كل واحدة مرة واحدة في العمر، وتتغير كل 3 أيام. بومة القافلة تزيد فرصة سقوط أحجار الظل. حزم الأحجار محدودة بـ10 أحجار في الدورة حتى تبقى الأحجار عملة لعب. صفقة اليوم خصم 45% على عنصر واحد وتتجدد عند منتصف ليل القاهرة. أسلحة التاجر لا تُباع في سوق اللاعبين، وبيعها للمتجر بنصف الجزء الذهبي فقط — الأحجار لا تُسترد.</p>');
};
window.__merchant = ()=>{
  const cycle = traderEnsureState();
  const owned = id => (state.inventory||[]).includes(id);
  const fmtN = n => Math.round(num(n,0)).toLocaleString('en-US');
  const priceTxt = (gold, stones) => fmtN(gold)+' ذهب'+(stones?' + '+stones+' أحجار ظل':'');
  const cycleEndMs = (cycle+1)*3*864e5 - Date.now();
  const dealEndMs = Date.parse(frostCairoDateStr()+'T00:00:00+02:00') + 864e5 - Date.now();

  /* — صفقة اليوم — */
  const deal = traderPinnedDeal();
  let dealHtml = '';
  if(deal){
    const dealImg = deal.id ? imgTag(findItem(deal.id).img,'trader-thumb',deal.name)
      : `<span class="trader-thumb frost-shop-ic">${deal.type==='stones'?stoneIcon():energyIcon()}</span>`;
    const dealLocked = Math.max(0, Math.round(num(deal.minLevel,0))) > state.level; /* v129.38 — L20 deal was buyable at L12 */
    const dealBtn = state.traderDealBought
      ? '<button class="btn small" disabled>اشتريت صفقة اليوم</button>'
      : dealLocked ? `<button class="btn small" disabled>يحتاج مستوى ${deal.minLevel}</button>`
      : (deal.cur==='shard' ? Math.round(num(state.shards,0))<deal.gold : (Math.round(num(state.gold,0))<deal.gold || Math.round(num(state.scrap,0))<Math.round(num(deal.stonePrice,0)))) ? `<button class="btn small" disabled>تحتاج ${deal.cur==='shard' ? fmtN(deal.gold)+' شظية' : priceTxt(deal.gold, deal.stonePrice)}</button>`
      : `<button class="btn small primary" onclick="window.__buyTraderDeal()">شراء · ${deal.cur==='shard' ? fmtN(deal.gold)+' شظية' : priceTxt(deal.gold, deal.stonePrice)}</button>`; /* v129.43 */
    dealHtml = `<p class="trader-section">صفقة اليوم <span class="exclusive-badge">−45%</span> <span class="muted">تتجدد ${traderCountdownText(dealEndMs)}</span></p>
      <div class="card trader-row gear-row deal-row">${dealImg}<div class="trader-row-info"><b>${deal.name}</b>${deal.id&&findItem(deal.id)?'<span class="muted">'+itemStatLine(findItem(deal.id))+' · قوة '+effPower(findItem(deal.id))+'</span>':''}<span class="muted"><bdi><s>${deal.cur==='shard'?fmtN(deal.nominal)+' شظية':fmtN(deal.nominal)+' ذهب'}</s></bdi> ← <bdi>${deal.cur==='shard'?fmtN(deal.gold)+' شظية':priceTxt(deal.gold, deal.stonePrice)}</bdi></span></div>${dealBtn}</div>`;
  }

  /* — الحصريات — */
  const exCard = it=>{
    const isOwned = owned(it.id);
    const locked = !isOwned && state.level < it.minLevel;
    const btn = isOwned ? '<p><b>تملكه ✓</b></p>'
      : locked ? `<button class="btn" disabled>مقفل — يفتح عند مستوى ${it.minLevel} · ${priceTxt(it.goldPrice, it.stonePrice)}</button>`
      : (Math.round(num(state.gold,0))<it.goldPrice || Math.round(num(state.scrap,0))<Math.round(num(it.stonePrice,0))) ? `<button class="btn" disabled>تحتاج ${priceTxt(it.goldPrice, it.stonePrice)}</button>`
      : `<button class="btn primary" onclick="window.__buyTraderExclusive('${it.id}')">شراء · ${priceTxt(it.goldPrice, it.stonePrice)}</button>`; /* v129.43 */
    return `<div class="card trader-item"><h3>${it.name} <span class="exclusive-badge">حصري — صفقة تاجر</span></h3><span class="wimg-wrap">${imgTag(it.img,'item-img',it.name)}</span><p>${itemStatLine(it)}</p><p class="muted">قوة ${Math.round(num(it.power,0))} · ${it.tier||''} · مستوى ${it.minLevel}</p>${btn}</div>`;
  };
  const owl = (D.companions||[]).find(c=>c.id==='cp-trader-owl');
  let owlHtml = '';
  if(owl && !(state.companions||[]).includes(owl.id)){
    const locked = state.level < owl.minLevel;
    owlHtml = `<div class="card trader-item"><h3>${owl.name} <span class="exclusive-badge">حصري</span></h3><span class="wimg-wrap">${imgTag(owl.img,'item-img',owl.name)}</span><p>${compBonusText(owl, 1)}</p><p class="muted">مرافق · مستوى ${owl.minLevel} · ترقية حتى +35%</p>${locked?`<button class="btn" disabled>مستوى ${owl.minLevel} · ${priceTxt(owl.goldPrice, owl.stonePrice)}</button>`:(Math.round(num(state.gold,0))<owl.goldPrice||Math.round(num(state.scrap,0))<Math.round(num(owl.stonePrice,0)))?`<button class="btn" disabled>تحتاج ${priceTxt(owl.goldPrice, owl.stonePrice)}</button>`:`<button class="btn primary" onclick="window.__buyTraderOwl()">شراء · ${priceTxt(owl.goldPrice, owl.stonePrice)}</button>`}</div>`;
  }
  const exHtml = `<p class="trader-section">حصريات <span class="muted">يغادر ${traderCountdownText(cycleEndMs)}</span></p>`
    + traderShownExclusives(state.level, cycle).filter(it=>!(deal && !state.traderDealBought && deal.id===it.id)).map(exCard).join('') + owlHtml; /* v129.56.10 deal item appears once, at the deal price */

  /* — المواد — */
  const stonesLeft = Math.max(0, 10 - Math.max(0, Math.round(num(state.traderStonesBought,0))));
  const bundleRow = n=>{
    const price = stoneBundlePrice(n, state.level);
    const btn = stonesLeft < n
      ? '<button class="btn small" disabled>اكتمل حد الدورة</button>'
      : (Math.round(num(state.gold,0))<price ? `<button class="btn small" disabled>تحتاج ${fmt(price)} ذهب (لديك ${fmt(Math.round(num(state.gold,0)))})</button>` : `<button class="btn small primary" onclick="window.__buyStoneBundle(${n})">شراء · ${fmt(price)} ذهب</button>`);
    return `<div class="card trader-row gear-row"><span class="trader-thumb frost-shop-ic">${stoneIcon()}</span><div class="trader-row-info"><b>${n===10?'حزمة كبيرة':'حزمة صغيرة'} — ${n} أحجار ظل</b><span class="muted">متبقي من حد الدورة: ${stonesLeft}/10</span></div>${btn}</div>`;
  };
  const refills = Math.max(0, Math.round(num(state.energyRefills,0)));
  const matHtml = `<p class="trader-section">مواد</p>` + bundleRow(5) + bundleRow(10)
    + (refills>0 ? `<div class="card trader-row gear-row"><span class="trader-thumb frost-shop-ic">${energyIcon()}</span><div class="trader-row-info"><b>ملء طاقة كاملة ×${refills}</b><span class="muted">من صفقات التاجر — ضمن حد 5 جرعات طاقة/يوم</span></div><button class="btn small primary" onclick="window.__useEnergyRefill()">استخدم</button></div>` : '');

  /* — أسلحة التاجر القديمة (wt*) — */
  const pool = (D.weapons||[]).filter(w=>w.kind==='trader' && !w.exclusive && Math.abs(marketReqLevel(w)-state.level)<=6).sort((a,b)=>Math.abs(marketReqLevel(a)-state.level)-Math.abs(marketReqLevel(b)-state.level)).slice(0,9).map(w=>w.id); /* v129.54 trader near-level only */
  const day = Math.floor(Date.now()/864e5);
  const n = pool.length;
  const todayIdx = n ? [...new Set([0,1,2].map(i=>(day+i)%n))] : []; /* v129.56.8 — pool<3 (L16: عنصران) كان يكرر بطاقة، وpool فارغ (L17+) كان يترك عنوان «3 كل يوم» بلا بطاقات */
  const bought = state.traderBought||[];
  const wtCard = it=>{
    const done = bought.includes(it.id) || owned(it.id);
    const isShard = it.cur==='shard';
    const cur = isShard ? SHARD_GEM : goldIcon();
    const req = marketReqLevel(it);
    const locked = !done && state.level < req;
    return `<div class="card trader-row gear-row">${imgTag(it.img,'trader-thumb',it.name)}<div class="trader-row-info"><b>${it.name}</b><span class="muted">${itemStatLine(it)} · قوة ${Math.round(num(it.power,0))} · مستوى ${req}</span></div>${done?'<span class="trader-when">تملكه ✓</span>':(locked?`<button class="btn small" disabled>مستوى ${req} · ${fmtN(it.price)} ${cur}</button>`:(isShard?Math.round(num(state.shards,0)):Math.round(num(state.gold,0)))<it.price?`<button class="btn small" disabled>تحتاج ${fmtN(it.price)} ${cur}</button>`:`<button class="btn small primary" onclick="window.__buyTrader('${it.id}')">شراء · ${fmtN(it.price)} ${cur}</button>`)}</div>`;
  };
  const wtHtml = todayIdx.length ? `<p class="trader-section">أسلحة التاجر <span class="muted">${todayIdx.length} كل يوم · واحدة من كل سلعة في اليوم</span></p>`
    + todayIdx.map(i=>findItem(pool[i])).filter(it=>it && !(deal && !state.traderDealBought && deal.id===it.id)).map(wtCard).join('') : ''; /* v129.56.10 wt deal item once */ /* v129.56.8 — لا رف قريب المستوى = لا قسم أصلاً */

  showModal('<div class="trader-modal-head">'+imgTag('trader','trader-modal-img','التاجر المتجول')+'<h3>التاجر المتجول <button class="help-btn" onclick="window.__traderHelp()" aria-label="مساعدة">؟</button></h3></div><p class="muted">حصريات تتغير كل 3 أيام — وصفقة جديدة كل يوم.</p>'
    + dealHtml + exHtml + matHtml + wtHtml);
};
function refreshTraderViews(){ renderTop(); if(typeof currentScreen!=='undefined' && currentScreen==='market' && typeof renderMarket==='function') renderMarket(); window.__merchant(); } /* v129.56.15 market balances behind modal refresh too */
function traderPayMixed(gold, stones){
  /* Atomic mixed payment: any shortage = nothing deducted (spec §6). */
  if(Math.round(num(state.gold,0)) < gold) return 'ذهب غير كافٍ';
  if(Math.round(num(state.scrap,0)) < stones) return 'أحجار الظل غير كافية (لديك '+Math.round(num(state.scrap,0))+')';
  state.gold = Math.round(num(state.gold,0)) - gold;
  state.scrap = Math.round(num(state.scrap,0)) - stones;
  return '';
}
window.__buyTraderExclusive = async (id)=>{ /* v129.41 C2: price from catalog only */
  const it = findItem(id);
  if(!it || !it.exclusive) return toast('غير موجود');
  if((state.inventory||[]).includes(id)) return toast('تملكه بالفعل ✓');
  if(state.level < it.minLevel) return toast('تحتاج مستوى '+it.minLevel+' لهذا السلاح');
  const err = traderPayMixed(it.goldPrice, it.stonePrice);
  if(err) return toast(err);
  state.inventory.push(id);
  state.boughtWeapon = true;
  logActivity('اشتريت من التاجر الحصري «'+it.name+'»');
  await saveCloud(); refreshTraderViews();
  toast('اشتريت «'+it.name+'»!');
};
window.__buyTraderOwl = async ()=>{
  const owl = (D.companions||[]).find(c=>c.id==='cp-trader-owl');
  if(!owl) return toast('غير موجود');
  if((state.companions||[]).includes(owl.id)) return toast('لديك «'+owl.name+'» بالفعل ✓');
  if(state.level < owl.minLevel) return toast('تحتاج مستوى '+owl.minLevel+' لهذه البومة');
  const err = traderPayMixed(owl.goldPrice, owl.stonePrice);
  if(err) return toast(err);
  const _prevOwl=(D.companions||[]).find(c=>c.id===state.activeCompanion);
  state.companions.push(owl.id);
  state.companionLevels[owl.id] = 1;
  if(!state.activeCompanion) state.activeCompanion = owl.id; /* v129.56.10 never silently replace the active companion */
  refreshMaxEnergy();
  logActivity('اشتريت «'+owl.name+'» من التاجر المتجول');
  await saveCloud(); refreshTraderViews();
  toast(state.activeCompanion===owl.id?'«'+owl.name+'» ترافقك الآن — +15% فرصة سقوط أحجار الظل':'اشتريت «'+owl.name+'» — النشط يبقى «'+(_prevOwl?_prevOwl.name:'')+'»، فعّل البومة من «مقرّي» متى أردت');
};
async function buyStoneBundleAt(n, price){ /* v129.41 C2: private, not on window */
  traderEnsureState();
  n = n>=10 ? 10 : 5;
  if(Math.max(0, Math.round(num(state.traderStonesBought,0))) + n > 10){ toast('اكتمل حد الدورة — 10 أحجار كل 3 أيام'); return false; }
  if(Math.round(num(state.gold,0)) < price){ toast('ذهب غير كافٍ'); return false; }
  state.gold = Math.round(num(state.gold,0)) - price;
  state.scrap = Math.round(num(state.scrap,0)) + n;
  state.traderStonesBought = Math.max(0, Math.round(num(state.traderStonesBought,0))) + n;
  logActivity('اشتريت '+n+' أحجار ظل من التاجر المتجول');
  await saveCloud(); refreshTraderViews();
  toast('+'+n+' أحجار ظل');
  return true;
}
window.__buyStoneBundle = async (n)=>{ n = n>=10 ? 10 : 5; return buyStoneBundleAt(n, stoneBundlePrice(n, state.level)); };
window.__buyTraderDeal = async ()=>{
  traderEnsureState();
  if(state.traderDealBought) return toast('اشتريت صفقة اليوم بالفعل');
  const deal = traderPinnedDeal();
  if(!deal) return toast('لا صفقة اليوم');
  if(Math.max(0, Math.round(num(deal.minLevel,0))) > state.level) return toast('صفقة اليوم تحتاج مستوى '+deal.minLevel+' — مستواك '+state.level); /* v129.38 */
  if(deal.type==='stones'){
    if(Math.max(0, Math.round(num(state.traderStonesBought,0))) + 10 > 10) return toast('اكتمل حد أحجار الدورة');
    if(Math.round(num(state.gold,0)) < deal.gold) return toast('ذهب غير كافٍ');
    const _ok = await buyStoneBundleAt(10, deal.gold);
    if(_ok){ state.traderDealBought = true; await saveCloud(); }
    return;
  }
  if(deal.type==='exclusive'){
    const it = findItem(deal.id);
    if(!it || (state.inventory||[]).includes(deal.id)) return toast('تملكه بالفعل ✓');
    const err = traderPayMixed(deal.gold, deal.stonePrice);
    if(err) return toast(err);
    state.traderDealBought = true;
    state.inventory.push(deal.id);
    state.boughtWeapon = true;
    logActivity('صفقة اليوم: اشتريت «'+it.name+'» بخصم 45%');
    await saveCloud(); refreshTraderViews();
    toast('صفقة اليوم! اشتريت «'+it.name+'»');
    return;
  }
  if(deal.type==='wt'){
    const it = findItem(deal.id);
    if(!it || (state.inventory||[]).includes(deal.id)) return toast('تملكه بالفعل ✓');
    if(deal.cur==='shard'){ if(state.shards<deal.gold) return toast('شظايا غير كافية'); state.shards-=deal.gold; }
    else { if(Math.round(num(state.gold,0))<deal.gold) return toast('ذهب غير كافٍ'); state.gold=Math.round(num(state.gold,0))-deal.gold; }
    state.traderDealBought = true;
    state.inventory.push(deal.id);
    state.boughtWeapon = true;
    logActivity('صفقة اليوم: اشتريت «'+it.name+'» بخصم 45%');
    await saveCloud(); refreshTraderViews();
    toast('صفقة اليوم! اشتريت «'+it.name+'»');
    return;
  }
  /* potions: stored full refills, used from the materials shelf */
  if(Math.round(num(state.gold,0)) < deal.gold) return toast('ذهب غير كافٍ');
  state.gold = Math.round(num(state.gold,0)) - deal.gold;
  state.energyRefills = Math.max(0, Math.round(num(state.energyRefills,0))) + 3;
  state.traderDealBought = true;
  logActivity('صفقة اليوم: 3 جرعات ملء طاقة كاملة');
  await saveCloud(); refreshTraderViews();
  toast('صفقة اليوم! +3 ملء طاقة كاملة في رف المواد');
};
window.__useEnergyRefill = async ()=>{
  if(Math.max(0, Math.round(num(state.energyRefills,0))) <= 0) return toast('لا ملء طاقة لديك');
  const maxE = Math.max(1, Math.round(num(state.maxEnergy, 20)));
  if(Math.round(num(state.energy,0)) >= maxE) return toast('طاقتك ممتلئة — لا تحتاج ملءاً');
  if(potionEnergyLeft() <= 0) return toast('وصلت للحد اليومي — 5 جرعات طاقة في اليوم');
  state.energyRefills = Math.max(0, Math.round(num(state.energyRefills,0))) - 1;
  state.energy = maxE;
  potionEnergyDayBump();
  await saveCloud(); refreshTraderViews();
  toast('طاقتك الآن كاملة '+maxE+'/'+maxE);
};
window.__buyTrader = async (id)=>{ /* v129.41 C2 */
  const _bt = findItem(id);
  if(!_bt || _bt.kind!=='trader' || _bt.exclusive) return toast('غير موجود');
  const price = Math.max(0, Math.round(num(_bt.price, 0))), cur = _bt.cur;
  if(price<=0) return toast('غير موجود');
  if((state.inventory||[]).includes(id)) return toast('تملكه بالفعل ✓');
  /* v129.14 (HIGH-4) — التاجر مقفول بالمستوى مثل المتجر تماماً (قرار مينا
     «اقفل التاجر خليه بالمستوى»): نفس marketReqLevel ونفس الرسالة. */
  const _tit=findItem(id); const _req=marketReqLevel(_tit); if(state.level<_req) return toast('تحتاج مستوى '+_req+' لهذا السلاح');
  const isShard = cur==='shard';
  if(isShard && state.shards<price) return toast('شظايا غير كافية — احصل عليها من متجر الشحن (تجريبي)');
  if(!isShard && state.gold<price) return toast('ذهب غير كافٍ');
  /* v112 — same UTC-day basis as __merchant (trader audit #5). */
  const day = Math.floor(Date.now()/864e5);
  if(state.traderDay!==day){ state.traderDay=day; state.traderBought=[]; }
  if((state.traderBought||[]).includes(id)) return toast('اشتريت هذه السلعة اليوم بالفعل');
  if(isShard) state.shards-=price; else state.gold-=price;
  state.inventory.push(id);
  if((D.weapons||[]).find(w=>w.id===id)) state.boughtWeapon=true; /* v87 — journey step 3: bought a weapon */
  state.traderBought.push(id);
  logActivity('اشتريت من التاجر المتجول «'+(findItem(id)?findItem(id).name:id)+'»');
  await saveCloud(); refreshTraderViews();
  toast('تم الشراء من التاجر!');
};
/* v53 — Full Moon boss fight, modeled on the daily boss (__attackBoss).
   The button was dead (no handler existed). Once per Full Moon night. */
window.__moonBoss = async ()=>{
  if(!isFullMoonNow()) return toast('زعيم القمر يظهر في ليلة البدر فقط');
  const t=todayStr();
  if(state.moonBossDate===t && state.moonBossDone) return toast('هزمت زعيم القمر الليلة — عُد في البدر القادم');
  if(state.energy<3) return toast('طاقة غير كافية (تحتاج 3)');
  const boss=(D.dailyBosses||[]).find(b=>b.img==='moon-boss')||{name:'زعيم القمر', baseHp:320, gold:600, shards:20};
  const maxHp=4*(boss.baseHp + Math.max(1, Math.round(num(state.level,1)))*20); /* v119 (H-18) — ×4 with the one-power rescale. */
  if(state.moonBossDate!==t){ state.moonBossDate=t; state.moonBossHp=maxHp; state.moonBossDone=false; }
  state.energy-=3;
  frostCount('bossHits'); /* v129.10 — event quest q5 (no-op on Friday: the event is hidden then) */
  const dmg=Math.max(5, Math.round(totalPower()*0.8 + 10 + Math.random()*25));
  state.moonBossHp=Math.max(0, state.moonBossHp-dmg);
  if(state.moonBossHp<=0){
    state.moonBossDone=true; state.moonBossBeatenEver=true; const gold=moonGoldBase(boss.gold); /* v119 (M-07) — moonGoldBase, shared with previewGold(…,'moon') */ state.gold+=gold; const moonBonus=trackGold(gold); const moonTotal=gold+moonBonus; state.shards+=boss.shards; const moonXpGot=gainXp(40); awardPassXp(20);
    logActivity('هزمت زعيم القمر «'+boss.name+'» +'+moonTotal+' ذهب، +'+boss.shards+' '+SHARD_TXT+'، +'+moonXpGot+' خبرة');
    await saveCloud(); renderTop(); renderArena();
    toast('هزمت «'+boss.name+'»! +'+moonTotal+' ذهب، +'+boss.shards+' شظايا، +'+moonXpGot+' خبرة');
  } else {
    logActivity('ضربت زعيم القمر «'+boss.name+'» — '+dmg+' ضرر');
    await saveCloud(); renderTop(); renderArena();
    toast('ضربت زعيم القمر بـ '+dmg+' ضرر! بقي '+state.moonBossHp+' من صحته');
  }
};
window.__mission = async (id)=>{ const def=CONTRACT_DEFS.find(c=>c.id===id); if(!def) return toast('عقد غير موجود'); if(state.activeContract) return toast('لديك عقد نشط بالفعل — أكمله أولاً'); if(state.energy<def.energy) return toast('طاقة غير كافية'); state.energy-=def.energy; state.lastContractId=def.id; const _rw=def.reward*(isFullMoonNow()?2:1); state.activeContract={ id:def.id, reward:_rw, endsAt:Date.now()+def.durMs, xp:def.xp, drop:def.drop, goldTotal:previewGold(_rw,'contract'), xpTotal:previewXp(def.xp,'contract'), dropLocked:Math.max(0,Math.min(100,Math.round(def.drop*huntEventMult()))) }; await saveCloud(); renderTop(); renderContracts(); toast('بدأ العقد! المكافأة مثبتة: +'+state.activeContract.goldTotal+' ذهب، +'+state.activeContract.xpTotal+' خبرة'); /* v129.56.10 reward locked at accept */ }; /* v129.41 C2 */
window.__claimContract = async ()=>{ const ac0=state.activeContract; if(!ac0) return toast('لا يوجد عقد نشط'); if(Date.now()<ac0.endsAt) return toast('العقد لم ينتهِ بعد'); const _def=CONTRACT_DEFS.find(c=>c.id===ac0.id); const ac=_def?{id:_def.id,reward:Math.max(0,Math.round(num(ac0.reward,_def.reward))),xp:_def.xp,drop:_def.drop,endsAt:ac0.endsAt}:ac0; /* v129.47 stored reward: preview=grant (Full Moon at accept) */ /* v87 — gold day ×2 on the claim (Full Moon ×2 is applied at ACCEPT time, and gold day is Monday while Full Moon is Friday evening, so they never stack). v119 (M-07) — contractGoldBase, shared with the card preview; plaza +5% XP when your faction controls the plaza (H-08). */ const reward=contractGoldBase(ac.reward); const xp=Math.max(0, Math.round(num(ac.xp, 30))); const _lockedGold=(ac0.goldTotal!=null&&Math.round(num(ac0.goldTotal,0))>0)?Math.round(num(ac0.goldTotal,0)):null; const _lockedXp=(ac0.xpTotal!=null&&Math.round(num(ac0.xpTotal,0))>0)?Math.round(num(ac0.xpTotal,0)):null; const drop=(ac0.dropLocked!=null)?Math.max(0,Math.min(100,Math.round(num(ac0.dropLocked,15)))):Math.max(0, Math.min(100, Math.round(num(ac.drop, 15)*huntEventMult()))); /* v129.56.10 grant = locked accept totals */
  if(!(await nfClaim('contract','contract:'+ac.id+':'+ac0.endsAt, _lockedGold!=null?_lockedGold:reward+goldBonusFor(reward), 0, 0, ()=>{ state.activeContract=null; saveCloud(); renderContracts(); }))) return; /* v129.43 */ /* v94 — hunting day ×2 on the contract drop chance */ state.activeContract=null; const _goldBefore=Math.round(num(state.gold,0)), _shardBefore=Math.round(num(state.shards,0)), _powBefore=(typeof calcPower==='function'?calcPower():0); __lvlGrant=null; __mileGrant=null; __suppressLvlToast=true; let rewardTotal; if(_lockedGold!=null){ state.gold+=_lockedGold; trackGold(_lockedGold,true); rewardTotal=_lockedGold; } else { state.gold+=reward; const contractBonus=trackGold(reward); rewardTotal=reward+contractBonus; } const xpGot=_lockedXp!=null?gainXp(_lockedXp,true):gainXp(Math.round(xp*districtControlMult('contractXp'))); awardPassXp(20); state.contractsDone=Math.max(0, Math.round(num(state.contractsDone, 0)))+1; state.contractsWeek=Math.max(0, Math.round(num(state.contractsWeek, 0)))+1; /* v129 — weekly counter for wq1. */ addFactionContrib(5); addFactionQuestProgress('q1', reward); addDistrictPoints('plaza', state.faction, 5); state.quests.q1=(state.quests.q1||0)+1; frostCount('contracts'); /* v129.10 — event quest q2 counts contracts completed during the event only */ if(Math.random()*100<drop*(1+stoneBonusRate())){ state.scrap=(state.scrap||0)+1; toast('غنيمة! +1 أحجار الظل'); } /* v129.22 — owl scales contract stone-drop chance */ logActivity('أكملت عقداً +'+rewardTotal+' ذهب'); /* v129.6 (#2) — the UI updates FIRST (topbar + contracts + toasts) and the cloud save runs in the background: on a slow connection the awaited saveCloud() delayed renderTop(), so the loot toast said «+1 أحجار الظل» while the stone count in the header still showed the old number — the grant had already landed in state, but the player never saw it move. The grant itself is unchanged and still saved (saveCloud retries internally). */ __suppressLvlToast=false; renderTop(); renderContracts(); const _lg=__lvlGrant||{gold:0,shards:0,level:state.level}; const _mg=__mileGrant||{gold:0,shards:0}; __lvlGrant=null; __mileGrant=null; __lvlNote=''; __mileNote=''; const _parts=['عقد +'+rewardTotal+(isGoldDay()?' شامل يوم الذهب ×2':'')]; if(_lg.gold>0)_parts.push('مكافأة مستوى '+_lg.level+' +'+_lg.gold); if(_mg.gold>0)_parts.push('مكافأة نشاط +'+_mg.gold); const _totGold=rewardTotal+_lg.gold+_mg.gold; const _totShards=_lg.shards+_mg.shards; const _powDelta=(typeof calcPower==='function'?calcPower():0)-_powBefore; await saveOrWarn('أكملت العقد! +'+_totGold+' ذهب ('+_parts.join(' + ')+')'+(_totShards>0?'، +'+_totShards+' شظايا':'')+'، +'+xpGot+' خبرة، +20 نقاط تذكرة الموسم'+(_lg.gold>0&&_powDelta>0?'، قوة +'+_powDelta+' من المستوى الجديد':'')); }; /* v129.56.16 breakdown sums to actual delta */ /* v129.56.12 level/activity gold explained inside the contract toast itself, captured before the slow save */
window.__finishContractNow = async ()=>{ const ac=state.activeContract; if(!ac) return toast('لا يوجد عقد نشط'); if(Date.now()>=ac.endsAt){ renderContracts(); return toast('انتهى العقد بالفعل — استلم المكافأة مجاناً'); } /* fix pass 2 — never charge shards for an already-finished contract */ const fday=todayStr(); if(state.finishDay!==fday){ state.finishDay=fday; state.finishUsed=0; } if(Math.max(0, Math.round(num(state.finishUsed, 0)))>=3) return toast('وصلت للحد اليومي (3) — عُد غداً'); const cost=vipFinishCost(); if(state.shards<cost) return toast('شظايا غير كافية (تحتاج '+cost+')'); state.shards-=cost; state.finishUsed=Math.max(0, Math.round(num(state.finishUsed, 0)))+1; const _ends=ac.endsAt; ac.endsAt=Date.now(); await window.__claimContract(); if(state.activeContract===ac){ state.shards+=cost; state.finishUsed=Math.max(0,state.finishUsed-1); ac.endsAt=_ends; renderTop(); renderContracts(); toast('لم يكتمل الإنهاء — استرددت الشظايا'); } }; /* v129.47 refund on failed claim */
/* ---------- Raids (were called but never defined — fixed) ---------- */
/* Raid a named arena rival (original: 5 energy, steals their gold). */
/* v69 — the win chance now uses the RIVAL's real power (passed from the
   rival card), not a fixed 400 baseline: raiding a 140-power rival at
   128 power is a fair fight, raiding a 452-power rival is not. */
/* ---------- Arena: real PvP ---------- */
/* Arena rivals — the original's fixed rivals with their exact stats,
   gold carried and war points. Power = 4 x stat sum + 12 x level. */
const ARENA_RIVALS = [
  /* v69 — low-power rivals for new players (the weakest rival was 352
     power vs a level-2 player's ~128 — a new player could not win a
     fight). Salim (140) and Nora (200) sit near a new player's power;
     Dario and Mira stay for stronger players. */
  { name:'سليم الحداد', faction:'حرّاس التقنية', ficon:FACTION_ICONS.tech, level:1, gold:300, war:20, stats:{ attack:7, speed:6, defense:7, stamina:6, crit:6 } },
  { name:'نورا السريعة', faction:'صيادو الظل', ficon:FACTION_ICONS.shadow, level:2, gold:450, war:35, stats:{ attack:9, speed:10, defense:8, stamina:9, crit:8 } },
  { name:'داريو فولت', faction:'حرّاس التقنية', ficon:FACTION_ICONS.tech, level:6, gold:1122, war:164, stats:{ attack:19, speed:20, defense:17, stamina:19, crit:20 } },
  { name:'ميرا كاستيلان', faction:'حرّاس التقنية', ficon:FACTION_ICONS.tech, level:4, gold:1700, war:209, stats:{ attack:16, speed:13, defense:14, stamina:16, crit:17 } },
];
/* Countdown to the next Friday 20:00 Cairo (Full Moon / war night). */
function nextFridayCountdown(){
  const now=new Date();
  const target=new Date(now); target.setUTCHours(18,0,0,0);
  let add=(5 - now.getUTCDay() + 7)%7;
  if(add===0 && now>=target) add=7;
  target.setUTCDate(now.getUTCDate()+add);
  let s=Math.max(0, Math.floor((target-now)/1000));
  const h=Math.floor(s/3600), m=String(Math.floor((s%3600)/60)).padStart(2,'0'), ss=String(s%60).padStart(2,'0');
  return (h>=24?Math.floor(h/24)+' يوم و'+(h%24)+' ساعة':h+' ساعة و'+m+' دقيقة'); /* v129.36 no 142:52:23 */
}
function renderArena(){ /* v129.47 target line in players card below */
  if(state && state.arenaTab==='chat'){ $('#screen-arena').innerHTML = screenHead('arena') + hubTabsHtml('arena','chat') + communityHtml(); loadGlobalChat(); syncIncomingFriends(); return; } /* v129.45 */
  const sk=D.factionSkills[state.faction]||D.factionSkills.shadow;
  const wb=state.weeklyBoss||{hp:8500,maxHp:8500}; /* v120: base 8500 (was 10400 in v119). */
  const wbPct=Math.max(0, Math.min(100, Math.round((wb.hp/wb.maxHp)*100)));
  const charge = state.skillCooldownAt>Date.now() ? Math.max(0, Math.round(100*(1-(state.skillCooldownAt-Date.now())/60000))) : 100;
  /* v63 — the bar is a cooldown countdown, not charging: show the seconds left. */
  const cdLeft = state.skillCooldownAt>Date.now() ? Math.ceil((state.skillCooldownAt-Date.now())/1000) : 0;
  /* v52 — Tower + Dungeon live here now (combat challenges belong to the
     combat hub, not the Character screen). */
  const tw = state.tower||{best:0, floor:1};
  const dg = state.dungeon||{date:'', rooms:0, done:false};
  $('#screen-arena').innerHTML = screenHead('arena') + hubTabsHtml('arena','arena') + `
  <div class="entry-grid">
    <div class="card entry-card" onclick="window.__goScreen('tower')"><span class="entry-ic">${ic('tower')}</span><b>برج الظل</b><span class="muted">أفضل طابق: ${Math.max(Math.max(0, Math.round(num(tw.best, 0))), Math.max(1, Math.round(num(tw.floor, 1))))}/100</span></div>
    <div class="card entry-card" onclick="window.__goScreen('dungeon')"><span class="entry-ic">${ic('hole')}</span><b>الزنزانة اليومية</b><span class="muted">${dg.done?(dg.outcome==='fell'?'سقطت عند '+dg.rooms+'/5':dg.outcome==='exit'?'خرجت بالغنائم':'أكملتها اليوم'):(dg.extra?'دخول إضافي · غرفة '+(dg.rooms+1)+'/5':(dg.rooms>0?'الغرفة '+(dg.rooms+1)+' من 5':'5 غرف بانتظارك'))}</span></div>
  </div>
  ${frostBossCardHtml()}
  <div class="card board-card"><h3>لاعبون حقيقيون</h3><p class="muted">الفوز: +${previewGold(Math.round(160*(typeof factionBuffMult==='function'?factionBuffMult('pvp'):1)),'plain')} ${goldIcon()} · +2 ${SHARD_GEM} · +${previewXp(50)} خبرة · نقاط حرب ودوري</p>
  <div class="arena-tools">
    <button class="btn primary arena-find-btn" onclick="window.__arenaFind()">ابحث عن خصم</button>
    <div class="arena-search"><input id="arena-search-input" type="search" placeholder="ابحث باسم لاعب…" value="${escHtml(arenaFilter.query)}" onkeydown="if(event.key==='Enter')window.__arenaSearch()"><button class="btn" onclick="window.__arenaSearch()">بحث</button></div>
    <div class="arena-filters">
      <select id="arena-faction-filter" onchange="window.__arenaFilter('faction',this.value)"><option value="">كل الفصائل</option>${D.factions.map(f=>'<option value="'+f.id+'"'+(arenaFilter.faction===f.id?' selected':'')+'>'+escHtml(f.name)+'</option>').join('')}</select>
      <button class="btn arena-chip${arenaFilter.online?' on':''}" onclick="window.__arenaFilter('online',${arenaFilter.online?'false':'true'})">متصل الآن</button>
      <button class="btn arena-chip${arenaFilter.near?' on':''}" onclick="window.__arenaFilter('near',${arenaFilter.near?'false':'true'})">قريب من مستواي</button>
    </div>
  </div>
  <div id="board-players"><p class="muted">جارٍ تحميل اللاعبين…</p></div></div>
  ${revengeCardHtml()}
  ${nemesisCardHtml()}
  <div class="card skill-card"><h3>مهارة الفصيل: ${sk.name}</h3><p class="muted">${sk.desc||'تُستخدم مرة في القتال القادم ثم تحتاج دقيقة للشحن.'}</p>
  <button class="btn skill-toggle-btn" onclick="window.__toggleSkill()">استخدمها في القتال القادم ${state.skillActive?''+ic('check')+'':''+ic('checkbox')+''}</button>
  <div class="bar-track skill-charge-track"><i class="bar-fill skill-charge-fill" style="width:${charge}%"></i></div>${charge>=100?'':'<p class="skill-charge-num">فترة الانتظار: بقي '+cdLeft+' ثانية</p>'}</div>
  <div class="card boss-weekly-card"><p class="boss-weekly-tag">الزعيم الأسبوعي · ضررك +25% دائماً</p><h3>الكاردينال الأحمر</h3>${imgTag('boss-cardinal','item-img','الكاردينال الأحمر')}<p>كل ضربة: <b>+${previewGold(15*bossEventMult(),'plain')} ${goldIcon()} +${1*bossEventMult()} ${stoneIcon()}</b> · القتل: <b>+${previewGold(300*bossEventMult(),'plain')} ${goldIcon()} +${15*bossEventMult()} ${SHARD_GEM} +${10*bossEventMult()} ${stoneIcon()} +${previewXp(100)} خبرة</b></p><p>الضرر المتوقع: <b><span dir="ltr" style="white-space:nowrap">${Math.round((totalPower()*0.8+10)*1.25)}-${Math.round((totalPower()*0.8+10+25)*1.25)}</span></b></p>${wb.dead?'<p><b>هزمت الكاردينال الأحمر هذا الأسبوع!</b></p>':`<button class="btn boss-attack-btn" onclick="window.__attackWeeklyBoss()">${ic('swords')} هاجم · 5 طاقة</button>`}<div class="bar-track boss-hp-track"><i class="bar-fill boss-hp-fill" style="width:${wbPct}%"></i></div><p class="boss-hp-num">الصحة: ${wb.hp}/${wb.maxHp}</p></div>
  ${raidCardHtml()}
  ${(()=>{ const boss=bossOfToday(); const b=ensureBossToday(); const pct=Math.max(0, Math.min(100, Math.round((b.hp/Math.max(1,b.maxHp))*100))); const dmgMin=Math.round(totalPower()*0.8+10), dmgMax=dmgMin+25; return `<div class="card boss-card"><h3>تحدي الزعيم اليومي — ${boss.name}</h3>${imgTag(boss.img,'item-img',boss.name)}<p>صحة الزعيم: <b>${b.hp}/${b.maxHp}</b> (تزداد مع مستواك)</p><p>الضرر المتوقع: <b><span dir="ltr" style="white-space:nowrap">${dmgMin}-${dmgMax}</span></b></p><div class="stat-bar boss-hp"><i style="width:${pct}%"></i></div><p>${previewGold(boss.gold,'boss')} ${goldIcon()} + ${Math.round(boss.shards*bossEventMult())} ${SHARD_GEM} + ${previewXp(40)} خبرة · الضربة 3 ${energyIcon()}</p>${b.done?'<p><b>هزمت زعيم اليوم!</b></p>':`<button class="btn primary" ${Math.round(num(state.energy,0))<3?'disabled':''} onclick="window.__attackBoss()">${Math.round(num(state.energy,0))<3?'تحتاج 3 طاقة':'اهجم على الزعيم (3 '+energyIcon()+')'}</button>`}</div>`; })()}
  ${bountyBoardHtml()}
  ${(()=>{ if(!isFullMoonNow()) return ''; const done = state.moonBossDate===todayStr() && !!state.moonBossDone; const hp = (state.moonBossDate===todayStr() && state.moonBossHp!=null) ? Math.max(0, Math.round(num(state.moonBossHp,0))) : null; const mb=(D.dailyBosses||[]).find(b=>b.img==='moon-boss')||{baseHp:320}; const mbMax=4*(mb.baseHp + Math.max(1, Math.round(num(state.level,1)))*20); /* v119 (H-18) — ×4 like the stored moonBossHp. */ return `<div class="card"><h3>زعيم القمر النادر</h3>${imgTag('moon-boss','item-img','زعيم القمر')}${hp!=null?'<p>صحة الزعيم: <b>'+hp+'/'+mbMax+'</b></p>':''}${done?'<p><b>هزمت زعيم القمر الليلة!</b></p>':`<button class="btn primary" ${Math.round(num(state.energy,0))<3?'disabled':''} onclick="window.__moonBoss()">${Math.round(num(state.energy,0))<3?'تحتاج 3 طاقة':'اهجم على زعيم القمر (3 '+energyIcon()+')'}</button>`}</div>`; })()}
  ${tournamentCardHtml()}
  ${selfBetCardHtml()}`;
  loadBoardPlayers();
  bgLoad(loadRevenge, 'revenge'); /* v129.29 قائمة الثأر */
  bgLoad(loadRivalry, 'rivalry'); /* v129.29 enemy-of-week mult for PvP wins */
  loadRaidState();
  loadBounties();
  loadFrostBossState(); /* v129.18 — shared frost boss (loaderGate TTL); v129.24 damage board loads in the leaderboard tab */
}
window.__attackWeeklyBoss = async ()=>{
  const wb=state.weeklyBoss||{hp:8500,maxHp:8500}; /* v120: base 8500 (was 10400 in v119). */
  if(wb.dead) return toast('هزمت الكاردينال الأحمر هذا الأسبوع بالفعل');
  if(state.energy<5) return toast('طاقة غير كافية (تحتاج 5)');
  state.energy-=5;
  frostCount('bossHits'); /* v129.10 — event quest q5 counts every boss hit while the event is live */
  const dmg=Math.max(5, Math.round((totalPower()*0.8 + 10 + Math.random()*25)*1.25));
  wb.hp=Math.max(0, wb.hp-dmg);
  const hitGold=15*bossEventMult(), hitScrap=1*bossEventMult(); /* v94 — bosses day ×2 on boss loot */
  state.gold+=hitGold; const hitBonus=trackGold(hitGold); const hitTotal=hitGold+hitBonus; state.scrap=(state.scrap||0)+hitScrap+rollStoneBonus(); state.weeklyBossHits=Math.max(0, Math.round(num(state.weeklyBossHits, 0)))+1; state.quests=state.quests||{}; state.quests.q2=Math.max(0,Math.round(num(state.quests.q2,0)))+1; const q2Now=state.quests.q2; /* v129.56.12 Cardinal is a weekly boss too — its hits count toward «دم في الشوارع» */
  if(wb.hp<=0){
    const killGold=300*bossEventMult(), killShards=15*bossEventMult(), killScrap=10*bossEventMult();
    wb.dead=true; state.gold+=killGold; const killBonus=trackGold(killGold); const killTotal=killGold+killBonus; state.shards+=killShards; state.scrap=(state.scrap||0)+killScrap; const xpGot=gainXp(100);
    logActivity('هزمت الكاردينال الأحمر +'+killTotal+' ذهب، +'+killShards+' '+SHARD_TXT+'');
    /* v69 (playtest #2) — render BEFORE the slow cloud save (same stale-HP
       race as the daily boss). */
    renderTop(); renderArena();
    toast('هزمت الكاردينال الأحمر! +'+killTotal+' ذهب، +'+killShards+' شظية، +'+killScrap+' أحجار، +'+xpGot+' خبرة · مهمة «دم في الشوارع» '+Math.min(5,q2Now)+'/5');
    await saveCloud();
  } else {
    logActivity('ضربت الكاردينال الأحمر — '+dmg+' ضرر');
    renderTop(); renderArena();
    toast('ضربت الكاردينال بـ '+dmg+' ضرر! +'+hitTotal+' ذهب، +'+hitScrap+' أحجار الظل — بقي '+wb.hp+' من صحته · مهمة «دم في الشوارع» '+Math.min(5,q2Now)+'/5');
    await saveCloud();
  }
};
/* ================= v129.10 — «أسبوع الصقيع» + «ملك الصقيع» ================
   Seasonal event, season 742, window Sat 2026-12-12 00:00 → Sat
   2026-12-19 00:00 Cairo (EVENT_FROST in data.js). Friday 2026-12-18
   is inside the window calendrically but the event UI is HIDDEN that
   day on purpose: Friday belongs to Full Moon + City War alone.
   v129.18 — SHARED boss (Mina 2026-12-12 «خليه مشترك»): one global
   HP pool on the server, tiers I/II/III for everyone, participant-
   scaled HP + stall valve, shield/enrage phases, frost tokens + event
   shop, contribution leaderboard, daily rotating quests, kill rewards
   split by contribution (fair-share multiplier). SQL 08. The old solo
   HP formula below survives only for the migration seed. */
function isFridayCairo(d){
  const x = d || new Date();
  /* Friday 00:00–23:59 Cairo = Thu 22:00 UTC → Fri 22:00 UTC — the
     same boundary isFullMoonNow() uses. */
  return (x.getUTCDay()===4 && x.getUTCHours()>=22) || (x.getUTCDay()===5 && x.getUTCHours()<22);
}
function isFrostEventNow(d){
  const x = d || new Date();
  const t = x.getTime();
  if(!(t >= Date.parse(EVENT_FROST.start) && t < Date.parse(EVENT_FROST.end))) return false;
  return !isFridayCairo(x); /* Friday: Full Moon + City War only — no event UI, no counters. */
}
/* v129.14 (M-9) — فترة استلام 48 ساعة بعد إغلاق الحدث (حتى 21 ديسمبر
   00:00 القاهرة): العدادات مجمدة (frostCount لا يعمل خارج النافذة)،
   بطاقة الزعيم مخفية، وبطاقة المهام تظهر للاستلام فقط. */
/* v129.40 — seasonal boss rotation schedule helpers (data: SEASONAL_BOSSES).
   Current frost window untouched; helpers only identify windows + teaser. */
function seasonalBossAt(d){
  const t = (d ? new Date(d) : new Date()).getTime();
  return (typeof SEASONAL_BOSSES!=='undefined' ? SEASONAL_BOSSES : []).find(b=> t >= Date.parse(b.start) && t < Date.parse(b.claimEnd || b.end)) || null;
}
function nextSeasonalBoss(d){
  const t = (d ? new Date(d) : new Date()).getTime();
  return (typeof SEASONAL_BOSSES!=='undefined' ? SEASONAL_BOSSES : []).filter(b=> Date.parse(b.start) > t)
    .sort((a,b)=>Date.parse(a.start)-Date.parse(b.start))[0] || null;
}
function seasonalBossTeaserHtml(){
  if(isFrostEventNow() || isFrostClaimGrace()) return '';
  const nx = nextSeasonalBoss(); if(!nx) return '';
  const when = new Date(Date.parse(nx.start)).toLocaleDateString('ar-EG', { day:'numeric', month:'long', timeZone:'Africa/Cairo' });
  return `<div class="card event-card seasonal-teaser"><div class="event-strip">${nx.img?imgTag(nx.img,'seasonal-teaser-img',nx.bossName):''}<div class="event-txt"><h3>الزعيم الموسمي القادم: ${nx.bossName}</h3><p>${nx.name} يبدأ ${when} — زعيم مشترك لكل اللاعبين، و${nx.currency} ومتجر حدث.</p></div></div></div>`;
}
function isFrostClaimGrace(){
  const t = Date.now();
  return t >= Date.parse(EVENT_FROST.end) && t < Date.parse(EVENT_FROST.claimEnd || EVENT_FROST.end);
}
function frostBossHp(lvl){ const L=Math.max(1, Math.round(num(lvl!=null?lvl:(state?state.level:1),1))); return 4*(EVENT_FROST.boss.baseHp + L*40); /* L1: 3760 · L4: 4240 · L7: 4720 · L8: 4880 — v129.14 root-cause fix: المستوى وسيط اختياري، فأول sanitizeState أثناء الدخول (state العام null) لا يرمي */ }
function ensureFrostBoss(){
  const ef = state.eventFrost;
  if(!ef || ef.key!==EVENT_FROST.key) return null; /* sanitizeState should have fixed this */
  /* v129.14 (L-11) — صحة الزعيم كانت تتجمد عند أول رؤية: إن تغيّر
     مستواك أُعيد حساب الحد الأقصى. v129.17 fix pass 2 (playtest
     2026-12-12): إعادة القياس القديمة كانت تُبقي «الضرر المتلقّى»
     ثابتاً فترتفع الصحة الحالية مع كل ترقية مستوى (+160/مستوى —
     الزعيم يشفى بلا ضربة، والخادم يتبنّى القيم المحفوظة كما هي:
     frost_state_ensure لا يعيد القياس أبداً). الآن: زعيم متضرر تبقى
     صحته الحالية كما هي تماماً ويتغيّر الحد الأقصى فقط؛ وزعيم لم
     يُلمس بعد يبقى ممتلئاً عند القياس الجديد. */
  if(!ef.killed){
    const hp=frostBossHp();
    if(ef.bossMaxHp<=0){ ef.bossHp=hp; ef.bossMaxHp=hp; }
    else if(ef.bossMaxHp!==hp){
      const untouched = Math.max(0, Math.round(num(ef.hits, 0)))===0 && ef.bossHp>=ef.bossMaxHp;
      ef.bossMaxHp=hp;
      ef.bossHp = untouched ? hp : Math.min(Math.max(0, ef.bossHp), hp);
    }
  }
  return ef;
}
function frostCountdown(){
  /* fix pass 2 — count to the PLAYABLE end (Thu 17 Dec 24:00 Cairo =
     end − 24h hidden Friday), not the calendar end; the old countdown
     overstated playable time by a day and contradicted the card text. */
  const now=new Date(); const end=new Date(Date.parse(EVENT_FROST.end)-864e5);
  let s=Math.max(0, Math.floor((end-now)/1000));
  const d=Math.floor(s/86400), h=Math.floor((s%86400)/3600), m=Math.floor((s%3600)/60);
  if(d>0) return 'بعد '+d+' يوم و '+h+' ساعة';
  if(h>0) return 'بعد '+h+' ساعة و '+m+' دقيقة';
  return 'بعد '+m+' دقيقة';
}
/* Event-only counters: +1 ONLY while the event is live, so nothing
   earned before the window (or on Friday) can complete a quest
   retroactively. Call sites: __claimContract (fq2), PvP win (fq3),
   every boss hit (fq5); fq1/fq4 read the boss record itself. */
/* v129.18 — daily rotating quests (spec §6): 3 of 10 per Cairo day,
   deterministic for every player: idx = (dayOfYear×3 + i) mod 10,
   skipping duplicates inside the day. Progress lives in ef.daily and
   resets at Cairo midnight (play window only — in the claim grace the
   last day's quests stay claimable, counters frozen). */
function frostCairoDateStr(d){
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone:'Africa/Cairo', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(d || new Date());
  const g = t => (parts.find(p=>p.type===t)||{}).value || '01';
  return g('year')+'-'+g('month')+'-'+g('day');
}
function frostDailyIds(dateStr){
  const pool = EVENT_FROST.dailyQuests || [];
  if(!pool.length) return [];
  const p = String(dateStr||frostCairoDateStr()).split('-').map(Number);
  const doy = Math.floor((Date.UTC(p[0], p[1]-1, p[2]) - Date.UTC(p[0], 0, 0)) / 864e5);
  const ids = [];
  for(let i=0; ids.length<3 && i<pool.length*2; i++){
    const id = pool[(doy*3 + i) % pool.length].id;
    if(ids.indexOf(id)<0) ids.push(id);
  }
  return ids;
}
function frostEnsureDaily(){
  const ef = state && state.eventFrost;
  if(!ef || ef.key!==EVENT_FROST.key) return null;
  if(!ef.daily || typeof ef.daily!=='object') ef.daily = { date:'', prog:{}, claimed:{} };
  const today = frostCairoDateStr();
  if(isFrostEventNow() && ef.daily.date!==today) ef.daily = { date:today, prog:{}, claimed:{} };
  /* v129.55 d10 shield already broken today -> counts done (server mirrors in SQL42) */
  try{ const c=(typeof frostBossCache==='function')?frostBossCache():null;
    if(c && ef.daily.date===today && (c.enraged || c.finished || Math.round(num(c.tier,1))>1 || (Math.round(num(c.shield_max,0))>0 && Math.round(num(c.shield,0))===0 && c.spawned))){
      ef.daily.prog=ef.daily.prog||{}; if(Math.round(num(ef.daily.prog.d10,0))<1) ef.daily.prog.d10=1;
    } }catch(e){}
  return ef.daily;
}
function frostDailyCount(id, amt){
  if(!isFrostEventNow() || !state || !state.eventFrost) return;
  const daily = frostEnsureDaily();
  if(!daily) return;
  const q = (EVENT_FROST.dailyQuests||[]).find(x=>x.id===id);
  if(!q) return;
  daily.prog[id] = Math.min(q.target, Math.max(0, Math.round(num(daily.prog[id], 0))) + Math.max(0, Math.round(num(amt, 1))));
}
function frostCount(key){
  if(!isFrostEventNow() || !state || !state.eventFrost) return;
  const ef = state.eventFrost;
  if(ef.key!==EVENT_FROST.key) return;
  ef[key] = Math.max(0, Math.round(num(ef[key], 0)))+1;
  /* v129.18 — the same hooks feed the daily quests (d3 contracts,
     d4 PvP wins, d5 any-boss hits). */
  if(key==='contracts') frostDailyCount('d3', 1);
  else if(key==='pvpWins') frostDailyCount('d4', 1);
  else if(key==='bossHits') frostDailyCount('d5', 1);
}
function frostQuestProgress(id){
  const ef = state.eventFrost||{};
  switch(id){
    case 'q1': return Math.max(0, Math.round(num(ef.hits, 0)));
    case 'q2': return Math.max(0, Math.round(num(ef.contracts, 0)));
    case 'q3': return Math.max(0, Math.round(num(ef.pvpWins, 0)));
    /* v129.18 — q4 is no longer a solo kill: qualify in a fallen tier. */
    case 'q4': return (ef.tierQualified || ((ef.bossCache||{}).claimable_tiers||[]).length) ? 1 : 0;
    case 'q5': return Math.max(0, Math.round(num(ef.bossHits, 0)));
    default: return 0;
  }
}
/* v129.22.2 — Mina: «مفروض مهام أسبوع الصقيع تكون مع المهمات». The
   event quests (q1–q5 + daily rotating) live in ONE place now: the
   «أسبوع الصقيع» tab of the Quests screen. The character banner and
   the arena boss card keep only a compact link row (no duplicate
   list). The tab exists only while the event or its claim grace is
   open; after claimEnd (Dec 21 00:00 Cairo) it disappears cleanly.
   Friday stays hidden like all frost UI. */
function frostQuestsVisible(){ return isFrostEventNow() || isFrostClaimGrace(); }
function frostClaimableCount(){
  if(!state || !frostQuestsVisible()) return 0;
  const ef = state.eventFrost||{};
  let n = (EVENT_FROST.quests||[]).filter(q=> frostQuestProgress(q.id)>=q.target && !((ef.claimed||{})[q.id])).length;
  const daily = frostEnsureDaily();
  if(daily){
    n += frostDailyIds(daily.date || frostCairoDateStr()).filter(id=>{
      const q = (EVENT_FROST.dailyQuests||[]).find(x=>x.id===id);
      return q && Math.max(0, Math.round(num((daily.prog||{})[id], 0)))>=q.target && !((daily.claimed||{})[id]);
    }).length;
  }
  return n;
}
function frostQuestRowsHtml(){
  const ef = state.eventFrost||{};
  const claimed = (ef.claimed||{});
  return (EVENT_FROST.quests||[]).map(q=>{
    const prog = frostQuestProgress(q.id);
    const isClaimed = !!claimed[q.id];
    const done = prog>=q.target;
    const rewardTxt = (q.reward.gold? previewGold(q.reward.gold,'plain')+' '+goldIcon():'') + ((q.reward.gold&&q.reward.shards)?' · ':'') + (q.reward.shards? q.reward.shards+' '+SHARD_GEM:'') + (q.reward.scrap?((q.reward.gold||q.reward.shards)?' · ':'')+q.reward.scrap+' '+stoneIcon():'') + (q.id==='q4'?' · لقب «قاهر الصقيع»':'');
    const chip = isClaimed ? '<span class="quest-chip claimed">استُلمت</span>'
      : done ? '<button class="btn small quest-claim-btn" onclick="window.__claimFrostQuest(\''+q.id+'\')">استلم</button>'
      : (isFrostClaimGrace() ? '<span class="quest-chip">لم تكتمل</span>' : '<span class="quest-chip ongoing"></span>');
    const pct = Math.max(0, Math.min(100, Math.round((prog/q.target)*100)));
    return `<div class="quest-item"><div class="quest-top"><b>${q.name}</b>${chip}</div><div class="quest-bar"><i class="${done?'done':''}" style="width:${pct}%"></i></div><p class="quest-meta">${rewardTxt} · ${Math.min(prog,q.target)}/${q.target}</p></div>`;
  }).join('');
}
/* v129.24 — frostQuestsLinkHtml deleted: quests one door (Quests «اليوم» + يومك row). */
function frostQuestsPaneHtml(){
  if(!frostQuestsVisible()) return '';
  const grace = isFrostClaimGrace();
  return `<div class="card quest-card"><h3 class="quest-head">أسبوع الصقيع</h3><p class="muted">${grace?'انتهى اللعب — استلم مكافآتك قبل نهاية الأحد 20 ديسمبر.':'يتبقى للعب: '+frostCountdown()+' · الاستلام حتى الأحد 20 ديسمبر.'} ${frostTokensHtml()}</p><p class="muted">مهام الأسبوع مكافأتها ذهب وشظايا، ومهام الصقيع اليومية تمنح +10 عملات صقيع لكل مهمة.</p>${frostQuestRowsHtml()}${frostDailyHtml()}<button class="day-row frost-quests-link" onclick="window.__goScreen('arena')"><span class="day-label">ملك الصقيع</span><span class="day-chip todo">افتح</span></button></div>`;
}
/* Claim handlers refresh whichever screen the player claimed from —
   the quests tab is the door now, arena/character keep link rows. */
function refreshFrostQuestViews(){
  renderTop();
  if(currentScreen==='quests') renderQuests();
  else if(currentScreen==='arena') renderArena();
  else if(currentScreen==='character') renderCharacter();
}
/* v129.18 — shared-boss HP equation, mirror of frost_shared_hp in
   SQL 08 (spec §1): target hits/player × avg hit × participants ÷ 1.2
   (the shield adds 20% effective HP), rounded to the nearest 100. */
function frostSharedHp(tier, avgHit, n){
  const hits = tier===1 ? 25 : tier===2 ? 30 : 45;
  const avg = Math.max(50, num(avgHit, 884));
  const nn = Math.min(200, Math.max(2, Math.round(num(n, 2))));
  return Math.round(hits * avg * nn / 1.2 / 100) * 100;
}
/* v129.18 — kill-reward math mirror of frost_claim_tier (SQL 08):
   fair-share multiplier min(2, share×N), last-hit +10% gold/shards. */
function frostTierReward(tier, share, n, lastHit){
  const base = (EVENT_FROST.tiers||[]).find(t=>t.tier===tier) || (EVENT_FROST.tiers||[])[0];
  const mult = Math.min(2, Math.round(Math.max(0, num(share, 0)) * Math.max(1, Math.round(num(n, 1))) * 1e10) / 1e10); /* float-safe fair share: 0.1×10 must be exactly 1 */
  const lh = lastHit ? 1.1 : 1;
  const up = v => Math.max(v>0?1:0, Math.ceil(Math.round(v * mult * 1e10) / 1e10)); /* float-safe ceil, mirrors SQL numeric */
  return { mult, gold:Math.ceil(Math.round(base.gold*mult*lh*1e10)/1e10), shards:Math.ceil(Math.round(base.shards*mult*lh*1e10)/1e10),
    scrap:up(base.scrap), xp:up(base.xp), tokens:up(base.tokens),
    pass:up(base.pass), war:up(base.war), season:up(base.season), title:base.title };
}
function frostTokensHtml(){
  const ef = state.eventFrost||{};
  return ic('snowflake')+' عملات الصقيع: <b>'+fmt(Math.max(0, Math.round(num(ef.tokens, 0))))+'</b>';
}
/* v129.24.1 — Mina: «بطاقة أسبوع الصقيع تبقى شعار حي على الشاشة
   يظهر لما لاعب يفتح ويقفله». The permanent character-screen card
   is gone; instead the event splashes ONCE per Cairo day the moment
   the game opens (playable window + claim grace; Friday suppressed
   like all frost UI; never after claimEnd). Closing (either button)
   marks today seen; tomorrow it splashes again. Modal queue with
   the leader-call splash: leader call FIRST (personal/urgent), then
   frost — each close handler retries the other, so an async council
   load landing while the frost splash is open never loses the call,
   and two modals never stack. Quests-ready stays red dot + يومك. */
let frostSplashArmed = false;
let frostSplashShownDate = '';
function frostSplashDue(){
  if(!state || (!isFrostEventNow() && !isFrostClaimGrace())) return false;
  return state.frostSplashSeenDate !== frostCairoDateStr();
}
function frostSplashHtml(){
  const ef = state.eventFrost||{};
  const grace = isFrostClaimGrace();
  const c = frostBossCache();
  const tier = Math.max(1, Math.min(3, Math.round(num(c.tier, 1))));
  const hp = Math.max(0, Math.round(num(c.hp, 0))), maxHp = Math.max(0, Math.round(num(c.max_hp, 0)));
  const line = grace ? 'انتهى اللعب — استلم مكافآتك قبل نهاية الأحد 20 ديسمبر'
    : ((typeof frostBossFresh==='undefined'||frostBossFresh) && c.spawned && maxHp>0)
      ? 'ملك الصقيع — الدرجة '+tier+' من 3 · الصحة المشتركة '+fmt(hp)+'/'+fmt(maxHp)
      : 'ملك الصقيع — زعيم مشترك يضربه كل اللاعبين معاً';
  const meta = (grace ? 'فترة الاستلام' : 'يتبقى للعب: '+frostCountdown())
    + ' · '+ic('snowflake')+' عملاتي: <b>'+fmt(Math.max(0, Math.round(num(ef.tokens, 0))))+'</b>';
  return `<div class="frost-splash">${imgTag('event-frost-king','frost-splash-art','ملك الصقيع')}<h3 class="frost-splash-title">أسبوع الصقيع</h3><p class="frost-splash-line">${line}</p><p class="frost-splash-meta">${meta}</p><div class="frost-splash-actions"><button class="btn primary" onclick="window.__closeFrostSplash(1)">إلى الحدث</button><button class="btn" onclick="window.__closeFrostSplash(0)">حسناً</button></div></div>`;
}
/* v129.26 — one-time cancelled-categories refund notice (totals set by
   the sanitizeState migration); first in the modal queue on open. */
function maybeShowGearRefundNotice(){
  try{
    const r = state && state.pendingGearRefund; if(!r) return false;
    const m = byId('modal');
    if(m && !m.classList.contains('hidden')) return false;
    const parts = [];
    if(r.gold>0) parts.push('<b>'+r.gold.toLocaleString('en-US')+' ذهب</b>');
    if(r.shards>0) parts.push('<b>'+r.shards.toLocaleString('en-US')+' شظية دم</b>');
    if(r.scrap>0) parts.push('<b>'+r.scrap.toLocaleString('en-US')+' حجر ظل</b>');
    showModal('<h3>تحديث المعدات</h3><p>أُلغيت فئات الآثار والعباءات والأدوات، وبقيت خمس فئات: سلاح ودرع وخوذة وقفازات وحذاء.</p><p>استُردّت قيمة قطعك الملغية ('+r.count+') كاملة مع ذهب تطويرها: '+parts.join(' + ')+'.</p><button class="btn primary" onclick="window.__closeGearRefundNotice()">حسناً</button>');
    const mc = byId('modal-close');
    if(mc){ mc.onclick = ()=>window.__closeGearRefundNotice(); if(mc.style) mc.style.display='none'; }
    return true;
  }catch(e){ return false; }
}
window.__closeGearRefundNotice = ()=>{
  if(state){ delete state.pendingGearRefund; saveSoon(); }
  const m = byId('modal'); if(m) m.classList.add('hidden');
  const mc = byId('modal-close');
  if(mc){ mc.onclick = ()=>{ const mm = byId('modal'); if(mm) mm.classList.add('hidden'); }; if(mc.style) mc.style.display=''; }
  if(!(typeof maybeShowLeaderCallSplash==='function' && maybeShowLeaderCallSplash())
     && typeof maybeShowFrostSplash==='function') maybeShowFrostSplash();
};
function maybeShowFrostSplash(){
  try{
    if(!frostSplashArmed || !frostSplashDue()) return false;
    const today = frostCairoDateStr();
    if(frostSplashShownDate===today) return false; /* never double-fire in one session */
    const m = byId('modal');
    if(m && !m.classList.contains('hidden')) return false; /* queue: leader call (or any modal) first; its close retries us */
    if(typeof frostBossFresh!=='undefined' && !frostBossFresh && typeof window!=='undefined' && !window.__nfFrostSplashWaited){ window.__nfFrostSplashWaited=true; loadFrostBossState().then(()=>maybeShowFrostSplash()); return false; } /* v129.53 fetch before printing HP */
    frostSplashShownDate = today;
    showModal(frostSplashHtml());
    const mc = byId('modal-close');
    if(mc){ mc.onclick = ()=>window.__closeFrostSplash(0); if(mc.style) mc.style.display='none'; } /* splash has its own clear buttons */
    return true;
  }catch(e){ return false; }
}
window.__closeFrostSplash = (goEvent)=>{
  if(state){ state.frostSplashSeenDate = frostCairoDateStr(); saveSoon(); }
  const m = byId('modal'); if(m) m.classList.add('hidden');
  const mc = byId('modal-close');
  if(mc){ mc.onclick = ()=>{ const mm = byId('modal'); if(mm) mm.classList.add('hidden'); }; if(mc.style) mc.style.display=''; }
  if(goEvent){ go('arena'); return; }
  /* A leader call may have landed while this splash was open (its
     attempt saw the modal and backed off) — give it its turn now. */
  if(typeof maybeShowCouncilMigrationNotice==='function' && maybeShowCouncilMigrationNotice()) return;
  if(typeof maybeShowLeaderCallSplash==='function') maybeShowLeaderCallSplash();
};
/* v129.18 — shared boss state cache. The server is the only truth for
   the global pool; ef.bossCache keeps the last known state for display
   when offline (spec §7: no local HP simulation, attack disabled). */
let frostBossOffline = false;
let frostBossFresh = false; /* v129.53 splash must not print persisted stale HP */
let frostLbCache = null;
function frostBossCache(){
  const ef = state && state.eventFrost;
  return (ef && ef.bossCache && typeof ef.bossCache==='object') ? ef.bossCache : {};
}
async function loadFrostBossState(){
  if(!sb || (!isFrostEventNow() && !isFrostClaimGrace())) return;
  const done = loaderGate('frostBoss');
  if(!done) return;
  try{
    const { data, error } = await sb.rpc('frost_boss_state');
    if(error) throw error;
    if(data && data.ok){
      frostBossOffline = false; frostBossFresh = true;
      const ef = state.eventFrost;
      const before = stableSig(ef.bossCache||{});
      ef.bossCache = data;
      if((data.claimable_tiers||[]).length) ef.tierQualified = true;
      if(data.finished) ef.killed = true;
      if(stableSig(data)!==before && currentScreen==='arena') renderArena();
      else if(stableSig(data)!==before && currentScreen==='quests') renderQuests(); /* v129.22.2 — q4 claimable state on the frost quests tab */
    }
  }catch(e){
    frostBossOffline = true; /* SQL 08 not run yet or no connection */
  } finally{ done(); }
}
async function loadFrostLeaderboard(){
  if(!sb || (!isFrostEventNow() && !isFrostClaimGrace())) return;
  const done = loaderGate('frostLb');
  if(!done) return;
  try{
    const { data, error } = await sb.rpc('frost_leaderboard');
    if(error) throw error;
    if(data && data.ok){
      const before = stableSig(frostLbCache||{});
      frostLbCache = data;
      if(stableSig(data)!==before && currentScreen==='leaderboard') renderLeaderboard(); /* v129.24 — frost damage board lives in the arena hub leaderboard tab */
    }
  }catch(e){ /* leaderboard is display-only; the card shows a retry note */ }
  finally{ done(); }
}
function frostDailyHtml(){
  const ef = state.eventFrost||{};
  const daily = frostEnsureDaily() || { date:'', prog:{}, claimed:{} };
  const ids = frostDailyIds(daily.date || frostCairoDateStr());
  const rows = ids.map(id=>{
    const q = (EVENT_FROST.dailyQuests||[]).find(x=>x.id===id);
    if(!q) return '';
    const prog = Math.max(0, Math.round(num(daily.prog[id], 0)));
    const isClaimed = !!(daily.claimed||{})[id];
    const done = prog>=q.target;
    const rewardTxt = '10 '+ic('snowflake') + (q.gold?' · '+previewGold(q.gold,'plain')+' '+goldIcon():'') + (q.shards?' · '+q.shards+' '+SHARD_GEM:'') + (q.scrap?' · '+q.scrap+' '+stoneIcon():'');
    const chip = isClaimed ? '<span class="quest-chip claimed">استُلمت</span>'
      : done ? '<button class="btn small quest-claim-btn" onclick="window.__claimFrostDaily(\''+id+'\')">استلم</button>'
      : (isFrostClaimGrace() ? '<span class="quest-chip">لم تكتمل</span>' : '<span class="quest-chip ongoing"></span>');
    const pct = Math.max(0, Math.min(100, Math.round((prog/q.target)*100)));
    return `<div class="quest-item"><div class="quest-top"><b>${q.name}</b>${chip}</div><div class="quest-bar"><i class="${done?'done':''}" style="width:${pct}%"></i></div><p class="quest-meta">${rewardTxt} · ${fmt(Math.min(prog,q.target))}/${fmt(q.target)}</p></div>`;
  }).join('');
  return `<div class="frost-quests"><h3>مهام الصقيع اليومية</h3>${rows}</div>`;
}
function frostShopHtml(){
  const ef = state.eventFrost||{};
  const bought = ef.shopBought||{};
  const tokens = Math.max(0, Math.round(num(ef.tokens, 0)));
  const rows = (EVENT_FROST.shop||[]).map(it=>{
    const n = Math.max(0, Math.round(num(bought[it.id], 0)));
    const soldOut = n>=it.limit;
    const btn = soldOut ? '<button class="btn small" disabled>اكتمل الحد</button>'
      : tokens<it.price ? `<button class="btn small" disabled>تحتاج ${it.price} ${ic('snowflake')}</button>` /* v129.38 — unaffordable = disabled, not just unhighlighted */
      : `<button class="btn small primary" onclick="window.__frostShopBuy('${it.id}')">اشترِ · ${it.price} ${ic('snowflake')}</button>`;
    /* v129.22 — proper drawn icon per item, sized to its box (Mina
       screenshot 2026-12-12: tiny snowflake glyph lost in a big box). */
    const FROST_SHOP_ICONS = { title:ic('crown'), namecard:ic('idcard'), shards20:SHARD_GEM, stones5:stoneIcon(), energy:energyIcon(), gold5k:goldIcon() };
    const thumb = it.id==='blade' ? imgTag('w-frost-king-blade','trader-thumb',it.name)
      : it.id==='avatar' ? imgTag('event-frost-king','trader-thumb',it.name)
      : `<span class="trader-thumb frost-shop-ic">${FROST_SHOP_ICONS[it.id]||ic('snowflake')}</span>`;
    return `<div class="card trader-row gear-row">${thumb}<div class="trader-row-info"><b>${it.name}</b><span class="muted">${it.desc}${n>0?' · اشتريت '+n+'/'+it.limit:''}</span></div>${btn}</div>`;
  }).join('');
  /* v129.24 — shop lives in the Market «متجر الصقيع» tab now. */
  return `<div class="frost-shop"><div class="card frost-shop-head"><h3>متجر الصقيع</h3><p>${frostTokensHtml()}</p>${isFrostClaimGrace()?'<p class="muted"><b>انتهى اللعب — فترة الاستلام فقط:</b> اصرف عملاتك قبل نهاية الأحد 20 ديسمبر، والمتبقي بعدها يتحول تلقائياً: كل عملة = 10 ذهب.</p>':'<p class="muted">اكسب العملات من ضرب ملك الصقيع ومهام الحدث اليومية. العملات المتبقية بعد نهاية الأحد 20 ديسمبر تتحول تلقائياً: كل عملة = 10 ذهب.</p>'}</div>${rows}</div>`;
}
function frostLeaderboardHtml(){
  const ef = state.eventFrost||{};
  let body;
  if(!frostLbCache){
    body = '<p class="muted">جارٍ تحميل لوحة المساهمة…</p>';
  } else {
    const top = frostLbCache.top||[];
    const me = frostLbCache.me;
    body = top.map(r=>`<div class="lb-rank-row${r.rank<=3?' top3':''}${me && r.name===me.name && r.rank===me.rank?' lb-me':''}"><span class="lb-medal">${r.rank}</span><span class="lb-name">${escHtml(cleanStr(r.name,'لاعب'))}<small class="muted">آخر درجة ساهم فيها: ${r.tier}</small></span><b class="lb-pts">${fmt(r.damage)} ضرر</b></div>`).join('')
      || '<p class="muted">لا مساهمات بعد — كن أول من يضرب.</p>';
    if(me && !top.some(r=>r.name===me.name && r.rank===me.rank)) body += /* v129.53 test/tie self hidden */ `<div class="lb-rank-row lb-me"><span class="lb-medal">${me.rank}</span><span class="lb-name">${escHtml(cleanStr(me.name,'أنت'))} (أنت)</span><b class="lb-pts">${fmt(me.damage)} ضرر</b></div>`;
  }
  const meRank = frostLbCache && frostLbCache.me ? Math.round(num(frostLbCache.me.rank, 0)) : 0;
  const claimBtn = (isFrostClaimGrace() && meRank>=1 && meRank<=10 && !ef.lbClaimed)
    ? `<button class="btn primary" onclick="window.__claimFrostLb()">استلم جائزة الترتيب (${meRank===1?'لقب «أسطورة الصقيع» + 100':meRank<=3?'50':'25'} ${SHARD_GEM})</button>` : '';
  return `<div class="frost-lb"><h3>أقوى ضربات الصقيع</h3>${frostLbCache&&(frostLbCache.top||[]).length<10?'<p class="muted">المشاركون حتى الآن '+((frostLbCache.top||[]).length)+' — الترتيب يتحرك مع كل ضربة.</p>':''}<p class="muted">الترتيب بإجمالي الضرر عبر كل الدرجات. الجوائز: الأول لقب «أسطورة الصقيع» + 100 ${SHARD_GEM} · الثاني والثالث 50 · 4–10: 25 — تُستلم في فترة السماح حتى نهاية الأحد 20 ديسمبر.</p>${body}${claimBtn}</div>`;
}
function frostBossCardHtml(){
  if(!isFrostEventNow() && !isFrostClaimGrace()) return '';
  const ef = state.eventFrost;
  if(!ef || ef.key!==EVENT_FROST.key) return '';
  frostEnsureDaily();
  const c = frostBossCache();
  const tier = Math.max(1, Math.min(3, Math.round(num(c.tier, 1))));
  const tierDef = (EVENT_FROST.tiers||[]).find(t=>t.tier===tier) || { name:'ملك الصقيع', gold:700, shards:20, scrap:5, xp:40, tokens:40, title:'قاهر الصقيع' };
  const spawned = !!c.spawned;
  const hp = Math.max(0, Math.round(num(c.hp, 0))), maxHp = Math.max(0, Math.round(num(c.max_hp, 0)));
  const shield = Math.max(0, Math.round(num(c.shield, 0))), shieldMax = Math.max(0, Math.round(num(c.shield_max, 0)));
  const enraged = !!c.enraged, finished = !!c.finished || !!ef.killed;
  const pct = maxHp>0 ? Math.max(0, Math.min(100, Math.round((hp/maxHp)*100))) : 0;
  const shieldPct = shieldMax>0 ? Math.max(0, Math.min(100, Math.round((shield/shieldMax)*100))) : 0;
  const dmgMin=Math.round(totalPower()*0.8+10), dmgMax=dmgMin+25;
  const novaN = Math.max(0, Math.round(num(ef.novaCount, 0)));
  const cost = enraged ? 4 : 3;
  const grace = isFrostClaimGrace();
  const deathTier = Math.max(0, Math.round(num(c.last_death_tier, 0)));
  const banner = (deathTier>Math.max(0, Math.round(num(ef.lastSeenTierDeath, 0))))
    ? `<div class="frost-death-banner"><b>سقط ${(EVENT_FROST.tiers||[])[deathTier-1] ? (EVENT_FROST.tiers||[])[deathTier-1].name : 'ملك الصقيع'}!</b> الضربة الأخيرة: ${escHtml(cleanStr(c.last_hit_name,'لاعب'))}${deathTier<3?' — ظهر '+(EVENT_FROST.tiers||[])[deathTier].name:' — انتهى ملك الصقيع لهذا الحدث'}<button class="btn small" onclick="window.__frostSeenDeath()">تمام</button></div>` : '';
  const claimable = (c.claimable_tiers||[]).filter(t=>!(ef.tierClaimed||{})[String(t)]);
  const claimBtns = claimable.map(t=>`<button class="btn primary" onclick="window.__claimFrostTier(${t})">استلم حصتك من الدرجة ${t}</button>`).join('');
  const hpLine = !spawned
    ? '<p class="boss-hp-num">الصحة المشتركة: تُحسب عند أول ضربة</p>'
    : `<p class="boss-hp-num">الصحة المشتركة: ${fmt(hp)}/${fmt(maxHp)}</p>`;
  const attackBtn = grace ? '<p><b>انتهى اللعب — فترة استلام فقط.</b></p>'
    : finished ? '<p><b>سقط ملك الصقيع بدرجاته الثلاث — أحسنتم يا أبطال المدينة!</b></p>'
    : frostBossOffline ? `<button class="btn primary" onclick="window.__frostOfflineRetry()">${ic('swords')} اهجم على ملك الصقيع (${cost} ${energyIcon()})</button><p class="muted">لا اتصال بالخادم — الهجوم متوقف مؤقتاً.</p>`
    : `<button class="btn primary" ${Math.round(num(state.energy,0))<cost?'disabled':''} onclick="window.__attackFrostBoss()">${Math.round(num(state.energy,0))<cost?'تحتاج '+cost+' طاقة':'اهجم على ملك الصقيع ('+cost+' '+energyIcon()+')'}</button>`;
  /* v129.24 — slim card (Mina: «بطاقة ملك صقيع فيها كلام كتير»):
     image, shared HP, tier, my contribution %, attack, token chip.
     Shop → Market tab, damage board → leaderboard tab, quests →
     Quests «اليوم» only. Details behind the ؟ help modal. */
  const tokenChip = `<button class="frost-token-chip" onclick="window.__goMarketTab('frost')">${ic('snowflake')} عملاتي: <b>${fmt(Math.max(0, Math.round(num(ef.tokens, 0))))}</b> · المتجر</button>`;
  return `<div class="card boss-card frost-boss-card"><div class="frost-boss-head"><p class="boss-weekly-tag frost-boss-tag">أسبوع الصقيع · الدرجة ${tier} من 3</p><button class="help-btn frost-help-btn" onclick="window.__frostBossHelp()" aria-label="مساعدة">؟</button></div><h3>${tierDef.name}</h3>${imgTag('event-frost-king','item-img','ملك الصقيع')}${banner}${shield>0?`<div class="bar-track frost-shield-track"><i class="bar-fill frost-shield-fill" style="width:${shieldPct}%"></i></div><p class="boss-hp-num">الدرع الجليدي: ${fmt(shield)}/${fmt(shieldMax)}</p>`:''}<div class="bar-track boss-hp-track"><i class="bar-fill boss-hp-fill" style="width:${pct}%"></i></div>${hpLine}<p class="frost-my-line">مساهمتك: <b>${num(c.my_pct,0)<1?num(c.my_pct,0).toFixed(2):num(c.my_pct,0)}%</b> من الصحة والدرع · ضرر ${fmt(c.my_damage||0)} · ${fmt(c.my_hits||0)} ضربة${enraged&&!finished?' · <span class="frost-enrage">غضب: الضربة 4 طاقة</span>':''}</p>${claimBtns}${attackBtn}<p class="frost-chip-row">${tokenChip}</p></div>`;
}
window.__frostBossHelp = ()=>{
  const c = frostBossCache();
  const tier = Math.max(1, Math.min(3, Math.round(num(c.tier, 1))));
  const tierDef = (EVENT_FROST.tiers||[]).find(t=>t.tier===tier) || { name:'ملك الصقيع', gold:700, shards:20, scrap:5, xp:40, tokens:40, title:'قاهر الصقيع' };
  const enraged = !!c.enraged;
  const dmgMin=Math.round(totalPower()*0.8+10), dmgMax=dmgMin+25;
  const novaN = Math.max(0, Math.round(num((state.eventFrost||{}).novaCount, 0)));
  showModal('<h3>'+tierDef.name+' — الدرجة '+tier+' من 3</h3>'
    + '<p>'+EVENT_FROST.boss.desc+'</p>'
    + '<p>زعيم مشترك — كل اللاعبين يضربون نفس الصحة. عند نصف الصحة يدخل الغضب: درع جليدي، والضربة 4 طاقة لكنها أغنى.</p>'
    + '<p>الضرر المتوقع: <b><span dir="ltr" style="white-space:nowrap">'+dmgMin+'-'+dmgMax+'</span></b> · الضربة الثالثة انفجار صقيع ×2 (أنت عند '+novaN+'/3).</p>'
    + '<p>كل ضربة: <b>+'+previewGold(enraged?25:15,'plain')+' '+goldIcon()+' +2 '+ic('snowflake')+'</b>، والنوفا والغضب عملة إضافية.</p>'
    + '<p>مكافأة سقوط الدرجة بنسبة مساهمتك — الحصة العادلة تمنح الأساسي كاملاً: <b>+'+previewGold(tierDef.gold,'plain')+' '+goldIcon()+' +'+tierDef.shards+' '+SHARD_GEM+' +'+tierDef.scrap+' '+stoneIcon()+' +'+previewXp(tierDef.xp)+' خبرة +'+tierDef.tokens+' '+ic('snowflake')+' + لقب «'+tierDef.title+'»</b> (يلزم 3 ضربات على الأقل وخُمس الحصة العادلة).</p>'
    + '<p>متجر الصقيع في السوق، وترتيب الضرر في تبويب الترتيب، والمهام في «اليوم».</p>');
};
window.__frostSeenDeath = ()=>{
  const ef = state.eventFrost;
  ef.lastSeenTierDeath = Math.max(0, Math.round(num(frostBossCache().last_death_tier, 0)));
  saveSoon(); renderArena();
};
window.__frostOfflineRetry = ()=>{
  loaderInvalidate('frostBoss');
  loadFrostBossState();
  toast('تعذر الاتصال بالخادم — حاول مجدداً');
};
window.__attackFrostBoss = async ()=>{
  /* v129.18 — shared boss: the hit is server-atomic (frost_hit v2,
     SQL 08) against ONE global pool. No local fallback: shared HP
     cannot be honestly simulated offline, so a failed RPC means no
     hit, no energy spent, retry toast (spec §7). */
  if(isFridayCairo()) return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
  if(!isFrostEventNow()) return toast('انتهى أسبوع الصقيع — عُد في الموسم القادم');
  const ef = state.eventFrost;
  if(!ef || ef.key!==EVENT_FROST.key) return toast('تعذّر تحميل الحدث');
  const c = frostBossCache();
  if(c.finished || ef.killed) return toast('سقط ملك الصقيع بدرجاته الثلاث بالفعل');
  const wasEnraged = !!c.enraged;
  const cost = wasEnraged ? 4 : 3;
  if(state.energy<cost) return toast('طاقة غير كافية (تحتاج '+cost+')');
  if(!sb) { frostBossOffline = true; renderArena(); return toast('تعذر الاتصال بالخادم — حاول مجدداً'); }
  const power = Math.max(0, Math.round(num(totalPower(), 0)));
  const baseDmg = Math.max(5, Math.round(power*0.8 + 10 + Math.random()*25));
  let data;
  try{
    const res = await sb.rpc('frost_hit', { p_damage: baseDmg, p_power: power });
    if(res.error) throw res.error;
    data = res.data;
  }catch(e){
    frostBossOffline = true; renderArena();
    return toast('تعذر الاتصال بالخادم — حاول مجدداً');
  }
  if(!data || !data.ok){
    const err = data && data.error;
    if(err==='friday') return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
    if(err==='ended' || err==='not_started') return toast('انتهى أسبوع الصقيع — عُد في الموسم القادم');
    if(err==='boss_finished'){ ef.killed = true; await saveCloud(); renderArena(); return toast('سقط ملك الصقيع بدرجاته الثلاث بالفعل'); }
    return toast('تعذّر تسجيل الضربة — حاول لاحقاً');
  }
  frostBossOffline = false;
  state.energy -= cost;
  const dmg = Math.max(1, Math.round(num(data.damage, baseDmg)));
  const applied = Math.max(0, Math.round(num(data.applied, dmg)));
  const nova = !!data.nova;
  ef.hits = Math.max(0, Math.round(num(data.hits, ef.hits)));
  ef.bossHits = Math.max(0, Math.round(num(data.boss_hits, ef.bossHits)));
  ef.novaCount = nova ? 0 : Math.max(0, Math.min(2, Math.round(num(ef.novaCount, 0))+1)); /* v129.16 (F-4) — mirror the server nova counter from the response, else it froze at 0/3 */
  ef.tokens = Math.max(0, Math.round(num(data.tokens, ef.tokens)));
  ef.tokensEarned = Math.max(0, Math.round(num(ef.tokensEarned, 0))) + Math.max(0, Math.round(num(data.tokens_gained, 0)));
  ef.totalDamage = Math.max(0, Math.round(num(ef.totalDamage, 0))) + applied;
  frostDailyCount('d1', 1);
  if(nova) frostDailyCount('d2', 1);
  frostDailyCount('d5', 1);
  if(data.shield_broken || data.killed_tier || Math.round(num(data.shield,0))>0) frostDailyCount('d10', 1); /* v129.55 any shield hit counts, not only the breaker */
  const hitGold = wasEnraged ? 25 : 15;
  state.gold += hitGold; const hitBonus = trackGold(hitGold); const hitTotal = hitGold + hitBonus;
  /* Refresh the shared cache from the hit response itself (no extra
     request); claimable tiers / last death arrive on the next state
     fetch, forced below when a tier fell. */
  ef.bossCache = Object.assign({}, c, { ok:true, spawned:true,
    tier:data.tier, hp:data.hp, max_hp:data.max_hp, shield:data.shield,
    shield_max:data.shield_max, enraged:data.enraged, finished:data.finished,
    my_damage:data.my_damage, my_hits:data.my_hits,
    my_pct: data.max_hp>0 ? Math.round(1000*num(data.my_damage,0)/(num(data.max_hp,1)*1.2))/10 : 0 });
  if(data.finished) ef.killed = true;
  logActivity('ضربت ملك الصقيع المشترك — '+applied+' ضرر'+(nova?' (انفجار صقيع!)':''));
  renderTop(); renderArena();
  if(data.killed_tier){
    const fallen = (EVENT_FROST.tiers||[])[Math.max(0, Math.round(num(data.hit_tier,1))-1)];
    toast('سقط '+(fallen?fallen.name:'ملك الصقيع')+'! الضربة الأخيرة لك — استلم حصتك من بطاقة الحدث');
    loaderInvalidate('frostBoss','frostLb'); loadFrostBossState(); loadFrostLeaderboard();
  } else if(data.shield_broken){
    toast('تحطم الدرع الجليدي! ملك الصقيع مكشوف — لكنه ما زال غاضباً');
  } else if(!wasEnraged && data.enraged){
    toast('غضب ملك الصقيع! أحاط نفسه بدرع جليدي — اكسروه معاً. الضربة الآن 4 طاقة لكنها أغنى');
  } else if(data.rescaled){
    toast('ذاب جزء من جليد ملك الصقيع — ضربتك بـ '+applied+' ضرر! +'+hitTotal+' ذهب، +'+Math.round(num(data.tokens_gained,0))+' عملات صقيع');
  } else {
    toast('ضربت ملك الصقيع بـ '+applied+' ضرر!'+(nova?' انفجار صقيع!':'')+' +'+hitTotal+' ذهب، +'+Math.round(num(data.tokens_gained,0))+' عملات صقيع — بقي '+fmt(data.hp)+' من الصحة المشتركة');
  }
  await saveCloud();
};
window.__claimFrostTier = async (tier)=>{
  /* v129.18 — contribution-split kill reward (frost_claim_tier, SQL 08):
     the server computes share/multiplier/amounts; the client grants
     exactly what it returns. Claimable until 21 Dec 00:00 Cairo. */
  if(!sb) return toast('تعذر الاتصال بالخادم — حاول مجدداً');
  const ef = state.eventFrost;
  let data;
  try{
    const res = await sb.rpc('frost_claim_tier', { p_tier: tier });
    if(res.error) throw res.error;
    data = res.data;
  }catch(e){ return toast('تعذر الاتصال بالخادم — حاول مجدداً'); }
  if(!data || !data.ok){
    const err = data && data.error;
    if(err==='already_claimed'){ ef.tierClaimed[String(tier)] = true; await saveCloud(); renderArena(); return toast('استلمت حصة هذه الدرجة من قبل'); }
    if(err==='not_qualified') return toast('لم تتأهل لمكافأة هذه الدرجة (يلزم 3 ضربات وخُمس الحصة العادلة)');
    if(err==='not_dead') return toast('هذه الدرجة لم تسقط بعد');
    if(err==='ended') return toast('انتهت فترة الاستلام');
    return toast('تعذّر استلام الحصة — حاول لاحقاً');
  }
  ef.tierClaimed[String(tier)] = true;
  ef.tierQualified = true;
  ef.tokens = Math.max(0, Math.round(num(ef.tokens, 0))) + Math.max(0, Math.round(num(data.tokens, 0)));
  ef.tokensEarned = Math.max(0, Math.round(num(ef.tokensEarned, 0))) + Math.max(0, Math.round(num(data.tokens, 0)));
  state.gold += Math.max(0, Math.round(num(data.gold, 0)));
  const gBonus = trackGold(Math.max(0, Math.round(num(data.gold, 0))));
  const gTotal = Math.max(0, Math.round(num(data.gold, 0))) + gBonus;
  state.shards += Math.max(0, Math.round(num(data.shards, 0)));
  state.scrap = (state.scrap||0) + Math.max(0, Math.round(num(data.scrap, 0)));
  const xpGot = gainXp(Math.max(0, Math.round(num(data.xp, 0))));
  awardPassXp(Math.max(0, Math.round(num(data.pass_points, 0))));
  const wpGain = Math.round(Math.max(0, Math.round(num(data.war_points, 0)))*warDeclaredMult()*sanctumWarMult()*potionWarMult());
  state.warPoints = Math.max(0, Math.round(num(state.warPoints, 0))) + wpGain; trackWarToday(wpGain);
  state.seasonPoints = Math.max(0, Math.round(num(state.seasonPoints, 0))) + Math.max(0, Math.round(num(data.season_points, 0)));
  const got = data.title ? grantTitle(data.title) : false;
  logActivity('استلمت حصتك من سقوط درجة ملك الصقيع '+tier+' +'+gTotal+' ذهب، +'+Math.round(num(data.shards,0))+' شظايا');
  renderTop(); renderArena();
  toast('حصتك من الدرجة '+tier+' ('+num(data.share_pct,0)+'% مساهمة): +'+gTotal+' ذهب، +'+Math.round(num(data.shards,0))+' شظية، +'+Math.round(num(data.scrap,0))+' أحجار، +'+xpGot+' خبرة، +'+Math.round(num(data.tokens,0))+' عملات صقيع'+(got?' — لقب جديد: '+data.title:''));
  loaderInvalidate('frostBoss'); loadFrostBossState();
  await saveCloud();
};
window.__claimFrostDaily = async (id)=>{
  const q = (EVENT_FROST.dailyQuests||[]).find(x=>x.id===id);
  if(!q) return toast('مهمة غير موجودة');
  if(isFridayCairo() && !isFrostClaimGrace()) return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
  const ef = state.eventFrost;
  const daily = frostEnsureDaily();
  if(!daily) return toast('تعذّر تحميل الحدث');
  if((daily.claimed||{})[id]) return toast('استلمت هذه المهمة من قبل');
  if(Math.max(0, Math.round(num(daily.prog[id], 0))) < q.target) return toast('لم تكمل هذه المهمة بعد');
  if(!sb) return toast('تعذر الاتصال بالخادم — حاول مجدداً');
  if(!(await saveCloud())) return toast('تعذّر الحفظ — حاول مجدداً');
  let data;
  try{
    const res = await sb.rpc('frost_claim_daily', { p_quest_id: id });
    if(res.error) throw res.error;
    data = res.data;
  }catch(e){ return toast('تعذر الاتصال بالخادم — حاول مجدداً'); }
  if(!data || !data.ok){
    const err = data && data.error;
    if(err==='already_claimed'){ daily.claimed[id] = true; await saveCloud(); refreshFrostQuestViews(); return toast('استلمت هذه المهمة من قبل'); }
    if(err==='not_done') return toast('لم تكمل هذه المهمة بعد');
    if(err==='friday') return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
    if(err==='ended') return toast('انتهى أسبوع الصقيع');
    if(err==='not_today') return toast('هذه المهمة ليست من مهام اليوم');
    if(err==='stale_day') return toast('تغيّر اليوم — حدّث الصفحة لمهام اليوم الجديد');
    return toast('تعذّر استلام المكافأة — حاول لاحقاً');
  }
  daily.claimed[id] = true;
  ef.tokens = Math.max(0, Math.round(num(ef.tokens, 0))) + 10;
  ef.tokensEarned = Math.max(0, Math.round(num(ef.tokensEarned, 0))) + 10;
  const rwGold = Math.max(0, Math.round(num(data.gold, 0)));
  state.gold += rwGold; const dBonus = trackGold(rwGold); const dTotal = rwGold + dBonus;
  state.shards += Math.max(0, Math.round(num(data.shards, 0)));
  if(data.scrap) state.scrap = (state.scrap||0) + Math.max(0, Math.round(num(data.scrap, 0)));
  logActivity('استلمت مهمة صقيع يومية «'+q.name+'» +10 عملات صقيع');
  refreshFrostQuestViews(); /* v129.22.2 — claimed from the Quests frost tab */
  toast('استلمت المكافأة! +10 عملات صقيع'+(rwGold?'، +'+dTotal+' ذهب':'')+(data.shards?'، +'+Math.round(num(data.shards,0))+' شظايا':'')+(data.scrap?'، +'+Math.round(num(data.scrap,0))+' أحجار ظل':''));
  await saveCloud();
};
window.__frostShopBuy = async (itemId)=>{
  const it = (EVENT_FROST.shop||[]).find(x=>x.id===itemId);
  if(!it) return toast('صنف غير موجود');
  if(isFridayCairo() && !isFrostClaimGrace()) return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
  const ef = state.eventFrost;
  if(Math.max(0, Math.round(num((ef.shopBought||{})[itemId], 0))) >= it.limit) return toast('وصلت لحد شراء هذا الصنف');
  if(Math.max(0, Math.round(num(ef.tokens, 0))) < it.price) return toast('عملات صقيع غير كافية (تحتاج '+it.price+')');
  if(itemId==='energy' && Math.round(num(state.energy,0))>=Math.max(1,Math.round(num(state.maxEnergy,20)))) return toast('طاقتك ممتلئة — لا تحتاجها');
  if(itemId==='title' && (state.titles||[]).includes('سيد العاصفة الثلجية')) return toast('تملك هذا اللقب بالفعل'); /* v129.49 E-M2 check granted title */
  if(!sb) return toast('تعذر الاتصال بالخادم — حاول مجدداً');
  if(!(await saveCloud())) return toast('تعذّر الحفظ — حاول مجدداً');
  let data;
  try{
    const res = await sb.rpc('frost_shop_buy', { p_item: itemId });
    if(res.error) throw res.error;
    data = res.data;
  }catch(e){ return toast('تعذر الاتصال بالخادم — حاول مجدداً'); }
  if(!data || !data.ok){
    const err = data && data.error;
    if(err==='not_enough') return toast('عملات صقيع غير كافية');
    if(err==='limit') return toast('وصلت لحد شراء هذا الصنف');
    if(err==='friday') return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
    if(err==='ended') return toast('أُغلق متجر الحدث');
    return toast('تعذّر الشراء — حاول لاحقاً');
  }
  ef.tokens = Math.max(0, Math.round(num(data.tokens, ef.tokens)));
  ef.shopBought = ef.shopBought||{};
  ef.shopBought[itemId] = Math.max(0, Math.round(num(ef.shopBought[itemId], 0))) + 1;
  let grantTxt = '';
  if(itemId==='blade'){
    if(!(state.inventory||[]).includes('w-frost-king-blade')) state.inventory.push('w-frost-king-blade');
    grantTxt = ' — تجده في معداتك، جهّزه من تبويب المعدات';
  } else if(itemId==='title'){
    grantTxt = grantTitle('سيد العاصفة الثلجية') ? ' — لقب جديد: سيد العاصفة الثلجية' : '';
  } else if(itemId==='avatar'){
    grantTxt = ' — الصورة الرمزية مفتوحة الآن في الإعدادات';
  } else if(itemId==='namecard'){
    state.nameCard = Math.max(0, Math.round(num(state.nameCard, 0))) + 1;
    grantTxt = ' — بطاقة تغيير اسم أُضيفت لحسابك';
  } else if(itemId==='shards20'){
    state.shards += 20; grantTxt = ' — +20 شظية دم';
  } else if(itemId==='stones5'){
    state.scrap = (state.scrap||0) + 5; grantTxt = ' — +5 أحجار ظل';
  } else if(itemId==='energy'){
    refreshMaxEnergy(); state.energy = Math.max(1, Math.round(num(state.maxEnergy, 20)));
    grantTxt = ' — طاقتك ممتلئة الآن';
  } else if(itemId==='gold5k'){
    state.gold += 5000; const b5 = trackGold(5000);
    grantTxt = ' — +'+fmt(5000+b5)+' ذهب';
  }
  logActivity('اشتريت «'+it.name+'» من متجر حدث الصقيع بـ '+it.price+' عملة');
  renderTop(); if(currentScreen==='market') renderMarket(); else renderArena(); /* v129.24 — shop lives in the Market tab */
  toast('اشتريت «'+it.name+'»'+grantTxt);
  await saveCloud();
};
window.__claimFrostLb = async ()=>{
  if(!sb) return toast('تعذر الاتصال بالخادم — حاول مجدداً');
  const ef = state.eventFrost;
  let data;
  try{
    const res = await sb.rpc('frost_claim_lb');
    if(res.error) throw res.error;
    data = res.data;
  }catch(e){ return toast('تعذر الاتصال بالخادم — حاول مجدداً'); }
  if(!data || !data.ok){
    const err = data && data.error;
    if(err==='already_claimed'){ ef.lbClaimed = true; await saveCloud(); if(currentScreen==='leaderboard') renderLeaderboard(); else renderArena(); return toast('استلمت جائزة الترتيب من قبل'); }
    if(err==='not_claim_time') return toast('جوائز الترتيب تُستلم في فترة السماح حتى نهاية الأحد 20 ديسمبر');
    if(err==='no_prize') return toast('ترتيبك خارج العشرة الأوائل');
    return toast('تعذّر استلام الجائزة — حاول لاحقاً');
  }
  ef.lbClaimed = true;
  state.shards += Math.max(0, Math.round(num(data.shards, 0)));
  const got = data.title ? grantTitle(data.title) : false;
  logActivity('استلمت جائزة لوحة مساهمة الصقيع (الترتيب '+Math.round(num(data.rank,0))+') +'+Math.round(num(data.shards,0))+' شظايا');
  renderTop(); if(currentScreen==='leaderboard') renderLeaderboard(); else renderArena(); /* v129.24 — damage board lives in the leaderboard tab */
  toast('جائزة الترتيب '+Math.round(num(data.rank,0))+': +'+Math.round(num(data.shards,0))+' شظية'+(got?' — لقب جديد: '+data.title:''));
  await saveCloud();
};
window.__claimFrostQuest = async (id)=>{
  /* v129.14 (M-1/M-9/L-23) — الاستلام عبر الخادم (frost_claim): التحقق من
     الهدف والاستلام المكرر خادميان، والمكافأة الممنوحة هي ما يعيده الخادم.
     فترة الاستلام (حتى 21 ديسمبر) مسموحة هنا رغم تجمد العدادات. التوست
     يخفي جزء الذهب عندما لا تمنح المهمة ذهباً أصلاً (q4 كانت تطبع «+0 ذهب»). */
  const q=(EVENT_FROST.quests||[]).find(x=>x.id===id);
  if(!q) return toast('مهمة غير موجودة');
  if(isFridayCairo()) return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة');
  if(!isFrostEventNow() && !isFrostClaimGrace()) return toast('انتهى أسبوع الصقيع');
  const ef = state.eventFrost;
  if(!ef || ef.key!==EVENT_FROST.key) return toast('تعذّر تحميل الحدث');
  if((ef.claimed||{})[id]) return toast('استلمت هذه المهمة من قبل');
  if(frostQuestProgress(id)<q.target) return toast('لم تكمل هذه المهمة بعد');
  const hasGoldPart = q.reward.gold?true:false;
  let rw={ gold:q.reward.gold, shards:q.reward.shards||0, scrap:q.reward.scrap||0 };
  if(sb){
    if(!(await saveCloud())) return toast('تعذّر الحفظ — حاول مجدداً');
    try{
      const { data, error } = await sb.rpc('frost_claim', { p_quest_id:id, p_contracts:Math.max(0, Math.round(num(ef.contracts, 0))), p_pvp_wins:Math.max(0, Math.round(num(ef.pvpWins, 0))), p_boss_hits:Math.max(0, Math.round(num(ef.bossHits, 0))), p_hits:Math.max(0, Math.round(num(ef.hits, 0))) /* v129.22.1 (SQL 09) — q1 client-counter fallback like q2/q3/q5; q4 server condition = tierQualified/claimable tiers, same as UI */ });
      if(error) throw error;
      if(data && data.ok){ rw={ gold:Math.max(0, Math.round(num(data.gold, 0))), shards:Math.max(0, Math.round(num(data.shards, 0))), scrap:Math.max(0, Math.round(num(data.scrap, 0))) }; }
      else if(data && data.error==='already_claimed'){ ef.claimed=ef.claimed||{}; ef.claimed[id]=true; await saveCloud(); refreshFrostQuestViews(); return toast('استلمت هذه المهمة من قبل'); }
      else if(data && data.error==='not_done'){ return toast('لم تكمل هذه المهمة بعد'); }
      else if(data && data.error==='friday'){ return toast('الحدث متوقف اليوم — الجمعة للبدر الكامل وحرب المدينة'); }
      else if(data && data.error==='ended'){ return toast('انتهى أسبوع الصقيع'); }
      else { return toast('تعذّر استلام المكافأة — حاول لاحقاً'); }
    }catch(e){ if(!rpcMissingErr(e)) return toast('تعذّر استلام المكافأة — حاول لاحقاً'); }
  }
  ef.claimed=ef.claimed||{}; ef.claimed[id]=true;
  state.gold+=rw.gold; const fqBonus=trackGold(rw.gold); const fqTotal=rw.gold+fqBonus;
  state.shards+=rw.shards||0;
  if(rw.scrap) state.scrap=(state.scrap||0)+rw.scrap;
  let titleTxt='';
  if(id==='q4' && grantTitle('قاهر الصقيع')) titleTxt=' — لقب جديد: قاهر الصقيع';
  logActivity('استلمت مكافأة مهمة حدث الصقيع «'+q.name+'»'+(hasGoldPart?(' +'+fqTotal+' ذهب'):'')+(rw.shards?('، +'+rw.shards+' شظايا'):'')+(rw.scrap?('، +'+rw.scrap+' أحجار ظل'):'')+titleTxt);
  refreshFrostQuestViews(); /* v129.22.2 — claimed from the Quests frost tab */
  toast('استلمت المكافأة!'+(hasGoldPart?(' +'+fqTotal+' ذهب'):'')+(rw.shards?('، +'+rw.shards+' شظايا'):'')+(rw.scrap?('، +'+rw.scrap+' أحجار ظل'):'')+titleTxt);
  saveCloud();
};
window.__toggleSkill = async ()=>{
  if(state.skillActive){ state.skillActive=false; await saveCloud(); renderArena(); return toast('ألغيت مهارة الفصيل'); }
  if(state.skillCooldownAt>Date.now()) return toast('مهارة الفصيل في فترة الانتظار');
  const sk=D.factionSkills[state.faction]||D.factionSkills.shadow;
  state.skillCooldownAt=Date.now()+60000; state.skillActive=true;
  await saveCloud(); renderArena(); toast('ستستخدم «'+sk.name+'» في قتالك القادم!');
};
function eloAfter(winnerElo, loserElo){
  /* v129.6 (#7) — Elo floor is 1000 (the starting Elo), not 800: a win can
     never drop a rating, and a loss must not push a player below where a
     brand-new player starts. The live «المنتقم» 993 with 1W/0L was a
     stale snapshot below the floor, not a real loss. */
  const exp = (a,c)=> 1/(1+Math.pow(10,(c-a)/400));
  return { w: Math.max(1000, Math.round(winnerElo + 32*(1-exp(winnerElo,loserElo)))), l: Math.max(1000, Math.round(loserElo + 32*(0-exp(loserElo,winnerElo)))) };
}
async function finishPvp(opponent){
  /* v86 — resolves a RANKED board challenge (see __challengeBoardPlayer).
     The opponent is a real player row from public.profiles; the fight is
     async vs their saved snapshot. v115 — POWER decides the odds (was
     Elo-only): same shape as the tournament rounds, power /400 + a
     small Elo term /2000, clamped 0.15–0.85. Both powers are the
     calcPower() scale (opponent.power = powerFromSnapshot). */
  /* v97 — animated combat: buffer this fight's toasts so the scene's
     result panel shows them. v129.6 (#8) — the outcome is rolled now,
     but the REWARDS are applied only at the result (applyOutcome, via
     the scene's onResult hook): before this, the header showed the
     gold/shards/XP/war points the moment «بدأ القتال!» appeared. */
  const useScene = battleAnimOn();
  if(useScene) battleToastBuffer = [];
  state.pvpSearchAt=0; // legacy queue flag: always 0 now, kept harmless
  const oppElo = opponent.elo||1000, oppId = opponent.player_id, oppName = opponent.player_name || 'لاعب حقيقي';
  /* v115 — power-first odds: the numbers the board shows decide the fight. */
  const myPow = Math.round(calcPower()*potionCombatMult()); /* v128 — dark-shadow elixir +10% PvP power (same p the toast prints, so displayed chance == rolled chance) */
  const oppPow = Math.max(0, Math.round(num(opponent.power, myPow)));
  const p = winChanceVs(myPow, oppPow, state.elo - oppElo);
  const win = Math.random() < p;
  const chanceTxt = ' · فرصة الفوز كانت '+Math.round(p*100)+'%';
  const res = eloAfter(win?state.elo:oppElo, win?oppElo:state.elo);
  let myEloAfter = win?res.w:res.l; const oppEloAfter = win?res.l:res.w;
  /* v80 — record the match in pvp_matches so the OTHER side can claim
     it. The old insert policy required auth.uid() = winner_id, so a
     match the searcher LOST was rejected by RLS and the winner never
     learned they won; the policy now allows either side to record it
     (see schema-v80-delta.sql). The side this client already applied
     is marked claimed at insert, so the claim paths can never pay twice.
     The dead server-function call is gone (404 on GitHub Pages);
     pvp_matches + the claim paths replace it. */
  /* v129.6 (#8) — the match is recorded NOW (so the other side can claim
     it even if this client closes mid-animation), but NEITHER side is
     marked claimed yet: the searcher's side is marked only when
     applyOutcome actually grants the rewards at the result. The old
     code marked the searcher's side claimed at insert while granting
     before the scene; with grants moved to the result, marking at
     insert would let a mid-animation close lose the rewards forever
     (the boot claim paths only ever pay unclaimed sides). */
  let matchId=null;
  if(sb){ const oppLevel = Math.max(1, Math.round(num(opponent.level, 1))); const myLevel = Math.max(1, Math.round(num(state.level, 1)));
    const baseRow = { winner_id: win?user.id:oppId, loser_id: win?oppId:user.id, winner_name: win?state.name:oppName, loser_name: win?oppName:state.name, winner_elo_after: win?myEloAfter:oppEloAfter, loser_elo_after: win?oppEloAfter:myEloAfter, winner_gold:160, loser_gold:30, winner_claimed:false, loser_claimed:false };
    /* v129.29 — faction/level at match time feed revenge + rivalry;
       if SQL 13 is not run yet the insert retries without them so a
       match never fails over the new columns. */
    try{ const { data:rpcData, error:rpcErr } = await sb.rpc('pvp_record_match', { p_winner_id:baseRow.winner_id, p_loser_id:baseRow.loser_id, p_winner_name:baseRow.winner_name, p_loser_name:baseRow.loser_name, p_winner_elo_after:baseRow.winner_elo_after, p_loser_elo_after:baseRow.loser_elo_after, p_winner_gold:baseRow.winner_gold, p_loser_gold:baseRow.loser_gold });
      if(rpcErr) throw rpcErr;
      if(rpcData && rpcData.ok===false && rpcData.error==='rate_limited'){ battleToastBuffer=null; toast('وصلت لحد المبارزات المؤقت — حاول لاحقاً'); return false; }
      if(rpcData && rpcData.ok===false && rpcData.error==='pair_cooldown'){ battleToastBuffer=null; toast('قاتلت هذا اللاعب مؤخراً — التحدي التالي ضده بعد 30 دقيقة من آخر مباراة بينكما'); return false; }
      if(rpcData && rpcData.ok){ matchId = rpcData.id;
        /* v129.47 SQL31 derives Elo/gold server-side: adopt its Elo so
           toast, snapshot and the other side's claim all agree. */
        const _srvElo = win ? rpcData.winner_elo_after : rpcData.loser_elo_after;
        if(_srvElo!=null && isFinite(num(_srvElo, NaN))) myEloAfter = Math.round(num(_srvElo, myEloAfter));
      }
    }catch(e){ if(e && /pair_cooldown/.test(String(e.message||e))){ battleToastBuffer=null; toast('قاتلت هذا اللاعب مؤخراً — التحدي التالي ضده بعد 30 دقيقة من آخر مباراة بينكما'); return false; } if(rpcMissingErr(e)){ try{ const { data:insRows } = await sb.from('pvp_matches').insert({ ...baseRow, winner_faction: win?state.faction:(opponent.faction||null), loser_faction: win?(opponent.faction||null):state.faction, winner_level: win?myLevel:oppLevel, loser_level: win?oppLevel:myLevel }).select('id'); matchId = insRows && insRows[0] && insRows[0].id; }catch(e2){} } } }
  /* v129.11 (L-20) — رسم الدخول 4 طاقة يُخصم هنا فقط، بعد نجاح إدخال صف
     المباراة. فشل الإدخال (بلا اتصال/RLS) يُجهض المباراة قبل المشهد
     وقبل أي خصم، فلا تُفقد طاقة على مباراة غير مسجلة. */
  if(!matchId){
    battleToastBuffer=null; toast(sb ? 'تعذّر بدء المباراة — تحقق من الاتصال وحاول مجدداً' : 'تعذّر بدء المباراة — لا يوجد اتصال بالسحابة');
    return false;
  }
  state.energy = Math.max(0, Math.round(num(state.energy, 0)) - 4);
  if(typeof opponent.onStarted==='function'){ try{ opponent.onStarted(); }catch(e){} } /* v129.56.12 daily challenge counter lands when the match starts, not when the result modal closes */
  /* v129.6 (#8) — all grants live here and run exactly once, at the
     result (scene onResult) or immediately when there is no scene. */
  let rewardsApplied=false;
  const applyOutcome = async ()=>{
    if(rewardsApplied) return; rewardsApplied=true;
  if(win){ state.wins++; state.streak++; state.pqPvpWins=Math.max(0, Math.round(num(state.pqPvpWins, 0)))+1; state.realPvpWins=Math.max(0, Math.round(num(state.realPvpWins, 0)))+1; frostCount('pvpWins'); /* v129.10 — event quest q3 counts real PvP wins during the event only */ const pvpGold=Math.round(160*(typeof factionBuffMult==='function'?factionBuffMult('pvp'):1)); state.gold+=pvpGold; const winBonus=trackGold(pvpGold); state.shards+=2; /* v129.7 — council buff: leader's blessing +5% PvP win gold (on the 160 base only, not the faction-skill +50; the toast prints pvpGold so displayed == granted) */ /* v121 (Batch 3, M-09) — ranked PvP paid 0 XP: the flagship real combat was the only fight that granted no XP. Win +50 / loss +10 now (v129.14 L-16 — كان +30، أقل من العقود), like the other fights (base, through gainXp like Nemesis 50/10). */ const pvpXpGot=gainXp(50); state.elo=myEloAfter; const pvpWpGain=Math.round(15*warPointsMult(opponent.faction,(typeof pvpWinDistrict==='function'?pvpWinDistrict():'downtown'))); /* v129.44 target ×2 */ /* v129.29 — عدو الأسبوع +25% لا تتراكم مع إعلان الحرب */ /* v128 — blood-banner potion +10% war points */ state.warPoints+=pvpWpGain; /* v119 (H-03) — declared-war ×1.5 (clan-war points stay unboosted: different counter) · v125 — sanctum +2%/level, cap +20% */ addFactionContrib(15); /* v87 — war day ×2 · fix pass 2: +2 activity keys off the server-confirmed war, not the cache */ addFactionQuestProgress('q2', 1); trackWarToday(pvpWpGain); addDistrictPoints((typeof pvpWinDistrict==='function'?pvpWinDistrict():'downtown'), state.faction, 15); if(typeof markWarAction==='function') markWarAction(); /* v129.7 — war commander target district, default downtown */ state.seasonPoints+=10; state.tournamentPoints+=10; if(state.skillActive){ const _sk={shadow:80,tech:50,blood:50,void:50}[state.faction]||50; state.gold+=_sk; if(state.faction==='tech') state.shards+=1; if(state.faction==='blood') state.health=Math.min(state.maxHealth,Math.round(num(state.health,100))+30); if(state.faction==='void') state.energy=Math.min(state.maxEnergy,Math.round(num(state.energy,0))+5); const skBonus=trackGold(_sk); state.skillActive=false; toast('فزت على لاعب حقيقي! +'+(pvpGold+50+winBonus+skBonus)+' ذهب (مهارة الفصيل +'+_sk+(state.faction==='void'?'، +5 طاقة':'')+'' /* v129.56.4 playtest: 48-4+5=49 energy unexplained */+((winBonus+skBonus)>0?'، مكافأة المرافق +'+(winBonus+skBonus):'')+')، +2 شظايا، +'+pvpXpGot+' خبرة، التصنيف '+myEloAfter+chanceTxt); } else toast('فزت على لاعب حقيقي! +'+(pvpGold+winBonus)+' ذهب'+(winBonus>0?' (شامل مكافأة المرافق +'+winBonus+')':'')+'، +2 شظايا، +'+pvpXpGot+' خبرة، التصنيف '+myEloAfter+chanceTxt); logActivity('فزت في مبارزة حقيقية ضد '+(oppName||'لاعب')+' — التصنيف '+myEloAfter+'، +'+pvpXpGot+' خبرة'); checkVoidPath(); }
  if(win){ const revBonus = grantRevengeBonus(oppId, opponent.level); if(revBonus>0) toast('ثأر محقق ضد '+oppName+'! +'+revBonus+' نقطة حرب'); /* v129.29 */
    if(Math.max(1, Math.round(num(opponent.level,1))) >= Math.max(1, Math.round(num(state.level,1))) + 5){ postWarEvent('upset', { targetFaction:opponent.faction||null, detail:oppName+' (مستوى '+Math.max(1, Math.round(num(opponent.level,1)))+')' }); deedBump('upsetWins', 1); } /* v129.30 — لقب صياد العمالقة */
    if(typeof leaderCache!=='undefined' && leaderCache.leaderId && String(leaderCache.leaderId)===String(oppId)) deedBump('leaderWins', 1); /* v129.30 — لقب قاتل الملوك */
    if(typeof tryBladeCapture==='function') tryBladeCapture(oppId, matchId); /* v129.30 — الاستيلاء على نصل الملك بمبارزة موثقة */
    if(typeof checkLivingTitles==='function') checkLivingTitles(); }
  if(win){ await claimBountyFor(oppName); }
  else { state.losses++; state.streak=0; state.realPvpLosses=Math.max(0, Math.round(num(state.realPvpLosses, 0)))+1; state.gold+=30; const loseBonus=trackGold(30); const pvpXpGot=gainXp(10); /* v121 (M-09) — loss +10 XP. */ state.elo=myEloAfter; toast('خسرت أمام لاعب حقيقي — +'+(30+loseBonus)+' ذهب تعزية، +'+pvpXpGot+' خبرة، التصنيف '+myEloAfter+chanceTxt); logActivity('خسرت في مبارزة حقيقية — التصنيف '+myEloAfter+'، +'+pvpXpGot+' خبرة'); }
  /* v42 — this is a real match already resolved: if a tournament
     real-round was pending (legacy v85 flag, cleared at boot in v86),
     advance the tournament or knock the player out. */
  if(state.pendingBet) await settleSelfBet(win);
  if(state.tournament && state.tournament.realRoundPending){
    state.tournament.realRoundPending = false;
    if(win){
      state.tournament.wins = Math.max(0, Math.round(num(state.tournament.wins, 0)))+1;
      const tr = Math.max(0, Math.min(2, Math.round(num(state.tournament.round, 0))));
      if(tr>=2){ state.tournament.champion=true; grantTournamentChampion(); toast('بطل البطولة! فزت بالنهائي ضد لاعب حقيقي — اللقب وسيف بطل الدوري لك!'); }
      else { state.tournament.round = tr+1; toast('فزت بجولة البطولة ضد لاعب حقيقي! تقدّمت للجولة التالية'); }
    } else {
      state.tournament.lost = true;
      toast('خرجت من بطولة خروج المغلوب بعد الخسارة أمام لاعب حقيقي');
    }
  }
    /* v129.6 (#8) — my side is marked claimed only now that the rewards
       actually landed; if this client closed mid-animation, the boot
       claim paths pay this side instead, so the rewards are never lost. */
    if(matchId && sb){ const _rc = await nfRpcCall('pvp_claim_result', { p_match_id:matchId });
      /* RPC credits the base gold to the server snapshot; the local
         grant above already mirrors it (+buff/bonus), and saveCloud
         below overwrites with that same total — never added twice.
         Direct mark only while the RPC is missing (pre-SQL30). */
      if(_rc.missing){ try{ await sb.from('pvp_matches').update(win?{winner_claimed:true}:{loser_claimed:true}).eq('id', matchId).eq(win?'winner_claimed':'loser_claimed', false); }catch(e){} } }
    saveCloud(); renderTop(); renderArena();
  };
  if(useScene){
    /* v115 — scene shows the same calcPower() numbers that decided the fight. */
    const mp = myPow; /* v129.56.10 scene power = card power (potion included), was calcPower() without it */
    const op = Math.max(0, Math.round(num(opponent.power, mp)));
    try{
      await playBattleScene({ title:'تحدٍّ في الساحة', meFaction:state.faction, oppFaction:opponent.faction, meName:state.name, meAvatar:avatarImg(D.avatars.find(a=>a.id===(state.avatar||'av1'))), mePower:mp, oppName:oppName, oppAvatar:battleAvatarFor(opponent), oppPower:op, win, plan:battlePlan(mp, op, win, state.maxHealth), lines:[], onResult: async ()=>{ await applyOutcome(); } });
    }catch(e){ if(!rewardsApplied) await applyOutcome(); }
    /* Safety net: if the scene resolved without ever showing the result,
       the rewards still land. Any toasts left in the buffer after the
       panel flushed it are shown as normal toasts. */
    if(!rewardsApplied) await applyOutcome();
    const rest = battleToastBuffer || []; battleToastBuffer = null; rest.forEach(l=>toast(l));
  } else {
    await applyOutcome();
  }
  return true;
}
/* ================= v111 — Nemesis, restored PROPERLY =================
   Mina (2026-12-06 22:37 «رجّع النمسيس صح»): the old Nemesis was one
   static bot + one fight — weak, and it clashed with the real-PvP-only
   Arena, so v86 cut it. What returns is a REAL evolving personal
   rival — one per faction (v112 NEMESIS_RIVALS: سيف الظل shadow,
   داريو فولت tech, فاليريا blood, ظل العدم void) — whose level scales
   with the player (level+2, +1 per fight, capped at level+12), who
   every fight (nemesisMemory: he boasts when ahead, grudges when
   behind, and «learns» from the last fight), and who can be fought
   once a day for 5 energy in a dedicated Arena card — CLEARLY labeled
   a story rival, never a real player (the real-players board stays
   real-only). A win also completes legendary chain 1 stage 1
   (defeats>=1), which was UNCOMPLETABLE since v86 — w13 is obtainable
   again. Rewards mirror the legend challenge (+300 gold / +10 shards
   on a win); the fight gives NO Elo, war points or real-PvP stats. */
/* v112 — PER-FACTION rivals: ONE shared nemesis record (level/defeats/
   beats/memory) — the rival's NAME + ART + FACTION switch with the
   player's current faction, so every faction's rival expresses that
   faction. The record carries over on a faction switch (chain-1 progress
   is preserved); only the displayed rival changes. Mechanics, scaling,
   cooldown, rewards and taunts are unchanged from v111. */
const NEMESIS_RIVALS = {
  shadow: { name:'سيف الظل', img:'nemesis-shadow-rival', faction:'صيادو الظل', icon:FACTION_ICONS.shadow },
  tech: { name:'داريو فولت', img:'nemesis-dario-volt', faction:'حرّاس التقنية', icon:FACTION_ICONS.tech },
  blood: { name:'فاليريا', img:'nemesis-blood-rival', faction:'سحرة الدم', icon:FACTION_ICONS.blood },
  void: { name:'ظل العدم', img:'nemesis-void-rival', faction:'أسياد العدم', icon:FACTION_ICONS.void },
};
function nemesisRival(){ return NEMESIS_RIVALS[state && state.faction] || NEMESIS_RIVALS.shadow; }
const NEMESIS_TAUNT_HIGH = [
  'ما زلتَ أضعف من أن تهزمني مرتين.',
  'أنا من صنعك مقاتلاً… ولا تنسَ ذلك.',
  'المدينة كلها تعرف من هو الأقوى بيننا.',
];
const NEMESIS_TAUNT_LOW = [
  'لن أنسى هذه الهزيمة… سأعود أقوى.',
  'فزت هذه المرة — لكنني أتعلّم من كل ضربة.',
  'استمتع بانتصارك… فالمرة القادمة لي.',
];
/* v112 — {R} is the current faction rival's name, filled in by
   updateNemesisMemory so the learned line names the right rival. */
const NEMESIS_LEARNED_WIN = [
  'تعلّم {R} أن ضربتك الأولى هي الأخطر — سيحرس يساره المرة القادمة.',
  'تعلّم {R} أنك لا تتراجع أبداً — سيجهّز نفسه لقتال أطول.',
];
const NEMESIS_LEARNED_LOSE = [
  'تعلّم {R} أن دفاعك ينهار تحت الضغط — سيهاجم بلا توقف.',
  'تعلّم {R} إيقاع هجومك — لن تنفع معه نفس الخدعة مرتين.',
];
function nemesisStats(level){ const l=Math.max(1, Math.round(num(level,1))); const v=5+l; return { attack:v, speed:v, defense:v, stamina:v, crit:v }; }
/* v121 (Batch 3, M-10) — the rival tracks the PLAYER now: his stats are
   the player's own stat totals +2 each, at his escalating level. The old
   level-only stats (5+level on all five) punished levelling without
   gearing — fresh L10: 224 vs 484 → 37% (21% at the +12 cap) — while a
   geared L10 got 66%. Now the fight is ~47% at base escalation (player
   power +64) and ~41% at the +12 cap, for every build: the rival stays
   a fair fight instead of a level tax. Gearing no longer changes the
   Nemesis odds (he matches you) — that is the audit's suggested design
   ("nemesis power ≈ player power + a small margin"). */
function nemesisPower(){ const n=(state && state.nemesis && typeof state.nemesis==='object') ? state.nemesis : { level: Math.max(1, Math.round(num(state?state.level:1,1)))+2 }; if(state){ const st=statTotals(state); const ns={ attack:st.attack+2, defense:st.defense+2, speed:st.speed+2, stamina:st.stamina+2, crit:st.crit+2 }; return calcPowerFromStats(ns, n.level); } return calcPowerFromStats(nemesisStats(n.level), n.level); }
/* v121 (M-10) — the deciding chance, shared by the card and the fight
   (same shape as the legend challenge: power-based, clamped 0.2–0.8). */
function nemesisWinChance(){ const myPow = Math.round(calcPower()*potionNemesisMult()); /* v128 — void-blood potion +15% power vs Nemesis (inside the one shared helper, so the card % and the fight roll can never drift) */ return Math.max(0.2, Math.min(0.8, 0.5 + (myPow - nemesisPower())/2000)); }
function ensureNemesis(){ if(!state) return null; if(!state.nemesis || typeof state.nemesis!=='object') state.nemesis = { name:nemesisRival().name, level:Math.max(1, Math.round(num(state.level,1))+2), defeats:0, beats:0 }; else state.nemesis.name = nemesisRival().name; return state.nemesis; }
/* The line the rival says on his card: boast when ahead, grudge when
   behind, a neutral watch-line while tied. */
function nemesisTaunt(){
  const n = ensureNemesis(); if(!n) return '';
  const d = Math.max(0, Math.round(num(n.defeats, 0))), b = Math.max(0, Math.round(num(n.beats, 0)));
  if(b>d) return (state.nemesisMemory && state.nemesisMemory.high) || NEMESIS_TAUNT_HIGH[0];
  if(d>b) return (state.nemesisMemory && state.nemesisMemory.low) || NEMESIS_TAUNT_LOW[0];
  return nemesisRival().name + ' يراقبك من بعيد… ينتظر أن تتحداه.';
}
function updateNemesisMemory(win){
  const n = ensureNemesis(); if(!n) return;
  state.nemesisMemory = (state.nemesisMemory && typeof state.nemesisMemory==='object') ? state.nemesisMemory : {};
  const d = Math.max(0, Math.round(num(n.defeats, 0))), b = Math.max(0, Math.round(num(n.beats, 0)));
  const rn = nemesisRival().name;
  if(win){ state.nemesisMemory.low = NEMESIS_TAUNT_LOW[d % NEMESIS_TAUNT_LOW.length]; state.nemesisMemory.learned = NEMESIS_LEARNED_WIN[d % NEMESIS_LEARNED_WIN.length].replace('{R}', rn); }
  else { state.nemesisMemory.high = NEMESIS_TAUNT_HIGH[b % NEMESIS_TAUNT_HIGH.length]; state.nemesisMemory.learned = NEMESIS_LEARNED_LOSE[b % NEMESIS_LEARNED_LOSE.length].replace('{R}', rn); }
}
function nemesisFoughtToday(){ return !!(state && (state.nemesisFightDate===todayStr() || (state.nemesisPending && state.nemesisPending.date===todayStr()))); } /* v129.56.10 playtest: pending fight today also locks the button */
let __nemBusy=false;
function nemesisCardHtml(){
  const n = ensureNemesis(); if(!n) return '';
  const lvl = Math.max(1, Math.round(num(n.level, 1)));
  const d = Math.max(0, Math.round(num(n.defeats, 0))), b = Math.max(0, Math.round(num(n.beats, 0)));
  const foughtToday = nemesisFoughtToday();
  const _nemPow = (foughtToday && state.nemesisLastPowerDate===todayStr() && num(state.nemesisLastPower,0)>0) ? Math.round(num(state.nemesisLastPower,0)) : nemesisPower(); /* v129.56.12 card keeps today's fight power after escalation +12 */
  window.__nemPreview={ power:_nemPow, chance:Math.round(nemesisWinChance()*100), xp:previewXp(50), gold:previewGold(Math.round(300*nemesisRewardMult()),'plain') }; /* v129.56.10 preview snapshot the fight must match */
  const learned = (state.nemesisMemory && state.nemesisMemory.learned) || '';
  const r = nemesisRival();
  return `<div class="card nemesis-card"><h3>خصمك الشخصي — ${r.name}</h3><p class="muted">خصم قصصي من اللعبة — تدريبي.</p><div class="legend-top"><div class="legend-avatar">${imgTag(r.img,'avatar-img',r.name)}</div><div><p>${r.icon} ${r.faction} · مستوى ${lvl}</p><p>${ic('swords')} قوة ${_nemPow}</p><p>فرصة الفوز: <b>${Math.round(nemesisWinChance()*100)}%</b></p><p>سجلّك ضده: <b>${d} فوز لك</b>/<b>${b} فوز له</b></p></div></div>${learned?`<p class="muted">آخر ما تعلّمه: ${learned}</p>`:''}<p class="muted">الفوز: +${previewGold(Math.round(300*nemesisRewardMult()),'plain')} ${goldIcon()} +${Math.round(10*nemesisRewardMult())} ${SHARD_GEM} +${previewXp(50)} خبرة · مرة واحدة في اليوم · 5 ${energyIcon()}</p>${foughtToday?'<p><b>قاتلت خصمك اليوم — عُد غداً.</b></p>':''}<button class="btn primary" ${(foughtToday||Math.round(num(state.energy,0))<5)?'disabled':''} onclick="window.__fightNemesis()">${foughtToday?'قاتلت اليوم — عُد غداً':(Math.round(num(state.energy,0))<5?'تحتاج 5 طاقة':'قاتل خصمك (5 '+energyIcon()+')')}</button></div>`;
}
window.__fightNemesis = async ()=>{
  const n = ensureNemesis(); if(!n) return toast('تعذّر تحميل خصمك الشخصي');
  if(__nemBusy) return toast('القتال جارٍ بالفعل');
  if(nemesisFoughtToday()){ renderArena(); return toast('قاتلت خصمك اليوم بالفعل — عُد غداً'); }
  if(state.energy<5) return toast('طاقة غير كافية (تحتاج 5)');
  const _pv=window.__nemPreview;
  if(_pv && (_pv.power!==nemesisPower() || _pv.chance!==Math.round(nemesisWinChance()*100) || _pv.xp!==previewXp(50))){ renderArena(); return toast('تحدّثت أرقام الخصم (قوة/فرصة/خبرة) — راجع البطاقة الجديدة ثم قاتل'); } /* v129.56.10 preview=result */
  __nemBusy=true;
  const _lvlBefore=Math.max(1,Math.round(num(state.level,1)));
  state.energy -= 5;
  state.nemesisFightDate = todayStr();
  renderTop(); renderArena(); /* v129.56.10 energy -5 and locked button visible immediately */
  /* v121 (Batch 3, M-10) — one shared chance helper (card + fight). */
  const myPower = Math.round(calcPower()*potionNemesisMult());
  const oppPower = nemesisPower(); state.nemesisLastPower=oppPower; state.nemesisLastPowerDate=todayStr(); /* v129.56.12 */
  const chance = nemesisWinChance();
  const chanceTxt = ' · فرصة الفوز كانت '+Math.round(chance*100)+'%';
  const win = Math.random() < chance;
  const useScene = battleAnimOn();
  if(useScene) battleToastBuffer = [];
  /* v129.6 (#8) — the fight record (defeats/beats, escalation, memory)
     is written now; the REWARDS are computed now but granted only at the
     result (applyNemOutcome). The pending record is saved before the
     scene, so a tab closed mid-animation still pays on the next boot
     (applyPendingFight). */
  const nemRw = win ? nemesisRewardMult() : 1; /* v125 — nemesis chamber + moon altar (Full Moon Friday) boost the win rewards, combined cap x2 */
  const nemGold = win ? Math.round(300*nemRw) : 30;
  const nemShards = win ? Math.round(10*nemRw) : 0;
  const nemXp = win ? 50 : 10;
  if(win){ n.defeats = Math.max(0, Math.round(num(n.defeats, 0))) + 1; }
  else { n.beats = Math.max(0, Math.round(num(n.beats, 0))) + 1; }
  state.nemesisPending = { date: todayStr(), win, gold: nemGold, shards: nemShards, xp: nemXp };
  let nemRewardsApplied=false;
  const applyNemOutcome = async ()=>{
    if(nemRewardsApplied) return; nemRewardsApplied=true;
    const pend = state.nemesisPending;
    if(pend){
      state.nemesisPending = null;
      state.gold += pend.gold; const winBonus = trackGold(pend.gold); const winTotal = pend.gold + winBonus;
      if(pend.shards>0) state.shards += pend.shards;
      const xpGot = gainXp(pend.xp); /* v129.14 (playtest 2026-12-10 #3) — التنبيه كان يخفي الخبرة (+50 فوز / +10 خسارة)؛ اعرض الممنوح الفعلي (بعد المضاعفات). */
      const _enTxt = Math.max(1,Math.round(num(state.level,1)))>_lvlBefore ? ' · الطاقة امتلأت بصعود المستوى (خصم القتال 5)' : ' · −5 طاقة (بقي '+Math.round(num(state.energy,0))+')';
      if(win){ logActivity('هزمت خصمك الشخصي '+n.name+' +'+winTotal+' ذهب، +'+pend.shards+' '+SHARD_TXT+''); toast('هزمت خصمك الشخصي '+n.name+'! +'+winTotal+' ذهب، +'+pend.shards+' شظايا، +'+xpGot+' خبرة'+_enTxt+chanceTxt); }
      else { logActivity('خسرت أمام خصمك الشخصي '+n.name+' +'+winTotal+' ذهب تعزية'); toast('خسرت أمام خصمك الشخصي '+n.name+' — +'+winTotal+' ذهب تعزية، +'+xpGot+' خبرة'+_enTxt+'، جرّب غداً!'+chanceTxt); }
    }
    saveCloud(); renderTop(); renderArena();
  };
  /* Escalation: he trains after every fight (win or loss — he learns),
     capped so he never runs away from the player entirely. */
  n.level = Math.min(Math.max(1, Math.round(num(state.level,1)))+12, Math.max(1, Math.round(num(n.level,1)))+1);
  updateNemesisMemory(win);
  await saveCloud(); renderTop(); renderArena();
  if(useScene){
    try{
      await playBattleScene({ title:'خصمك الشخصي — '+n.name, meName:state.name, meAvatar:avatarImg(D.avatars.find(a=>a.id===(state.avatar||'av1'))), mePower:myPower, oppName:n.name, oppAvatar:imgTag(nemesisRival().img,'avatar-img',n.name), oppPower, win, plan:battlePlan(myPower, oppPower, win, state.maxHealth), lines:[], onResult: async ()=>{ await applyNemOutcome(); } });
    }catch(e){ if(!nemRewardsApplied) await applyNemOutcome(); }
    if(!nemRewardsApplied) await applyNemOutcome();
    const rest = battleToastBuffer || []; battleToastBuffer = null; rest.forEach(l=>toast(l));
  } else {
    await applyNemOutcome();
  }
  __nemBusy=false;
};
/* ================= v112 — طريق العدم (the secret-faction trial chain) ==
   Mina approved 2026-12-06 22:45 «اعتمد الخطة دي». The void faction
   (أسياد العدم) never had an unlock: character creation filters out
   secret factions and the faction-change card excludes it — only a
   teaser card («فصيل سري — يُفتح بشروط خفية») existed. Now it opens
   through FOUR hidden trials. The game NEVER lists the full conditions
   up front: each completed stage reveals its own name in the panel and
   toasts one cryptic hint; future stages stay unnamed.
   Stages: 1) «النداء» reach level 10 · 2) «النصل» complete legendary
   chain 1 and own w13 (Nemesis win + 3 raids + level 8, claimed) ·
   3) «الدم» win 10 REAL PvP matches (not friendly duels, not Nemesis) ·
   4) «الفراغ» defeat «سيد العدم» — the final dungeon room («غرفة العدم»)
   or the Friday daily boss of the same name.
   The join is FREE (the trials are the price), once per season, locked
   during the city-war window, and it keeps EVERYTHING: only the faction
   war points reset (like the normal faction-change card); companions
   TRANSFORM to the void role-equivalents (same role/level, new art);
   old-faction skins unequip but stay owned; the player gains the title
   «سيد العدم». The faction-change card NEVER offers void as a target. */
const VOID_PATH_STAGES = [
  { key:'level10', name:'النداء', hint:'سمعت همساً من الفراغ… شيء ما يناديك من الظلام.' },
  { key:'blade', name:'النصل', hint:'النصل يهتز في يدك… الفراغ يعرف اسمك الآن.' },
  { key:'pvp10', name:'الدم', hint:'دماء خصومك فتحت عيناً في الظلام… إنها تراك.' },
  { key:'voidLord', name:'الفراغ', hint:'سيد العدم، زعيم غرفة العدم، سقط أمامك… والبوابة مفتوحة.' },
];
/* v112 — the city-war window: Friday 20:00–22:00 Cairo (18:00–20:00 UTC),
   the same night the countdown targets. Faction changes (card + void
   join) are locked inside it. */
function isWarOngoing(){ const n=new Date(); return n.getUTCDay()===5 && n.getUTCHours()>=18 && n.getUTCHours()<20; }
/* v112 — companions TRANSFORM with you when you change faction (same
   role, same level, new art). Used by the faction card, the void join,
   and the sanitizeState self-heal. Idempotent. */
function convertCompanionsToFaction(s, fid){
  if(!s || !fid) return;
  s.companionLevels = (s.companionLevels && typeof s.companionLevels==='object') ? s.companionLevels : {};
  const mapId = id => { const m = String(id||'').match(/^cp-(shadow|tech|blood|void)-(\d)$/); return m ? ('cp-'+fid+'-'+m[2]) : id; };
  const newLevels = {};
  (s.companions||[]).forEach(id=>{ const nid=mapId(id); const lvl=Math.max(1, Math.round(num(s.companionLevels[id], 1))); newLevels[nid]=Math.max(newLevels[nid]||0, lvl); });
  s.companions = Object.keys(newLevels);
  s.companionLevels = newLevels;
  if(s.activeCompanion) s.activeCompanion = mapId(s.activeCompanion);
}
function voidPathDoneCount(s){ s=s||state; if(!s || !s.voidPath) return 0; return VOID_PATH_STAGES.filter(st=>!!s.voidPath[st.key]).length; }
function checkVoidPath(s){
  s = s || state; if(!s) return;
  if(!s.voidPath || typeof s.voidPath!=='object') s.voidPath = {level10:false,blade:false,pvp10:false,voidLord:false};
  const vp = s.voidPath;
  const done = {
    level10: Math.max(1, Math.round(num(s.level, 1)))>=10,
    blade: legendDoneCount('void-blade', s)>=3 && (s.inventory||[]).includes('w13'),
    pvp10: Math.max(0, Math.round(num(s.realPvpWins, 0)))>=10,
    voidLord: !!vp.voidLord,
  };
  VOID_PATH_STAGES.forEach(st=>{
    if(done[st.key] && !vp[st.key]){ vp[st.key]=true; toast(''+st.hint); }
  });
}
/* v112 — the 4th stage can only be recorded by the two defeat sites
   (dungeon room 5 / the Friday daily boss), and checkVoidPath() only
   toasts on a transition — but the flag is set BEFORE it runs, so the
   hint would never fire. This helper sets the flag AND toasts the hint
   on the transition; a later checkVoidPath() sees it already done and
   stays silent (no double toast). */
function markVoidLordDone(){ if(!state) return; state.voidPath=state.voidPath||{level10:false,blade:false,pvp10:false,voidLord:false}; if(state.voidPath.voidLord) return; state.voidPath.voidLord=true; toast(''+VOID_PATH_STAGES[3].hint); }
/* v112 — the panel on the Character screen (hero tab): shows COMPLETED
   stages only — never a future stage by name — and, once all four are
   done, the secret join button. Hidden entirely before the first stage
   completes (the faction-select teaser stays the only trace) and for
   players who already are void. */
function voidPathPanelHtml(){
  if(!state || state.faction==='void') return '';
  const vp = state.voidPath || {};
  const done = VOID_PATH_STAGES.filter(st=>vp[st.key]);
  if(!done.length) return '';
  const all = done.length===4;
  const joined = (state.voidJoinedSeason||0)===state.season;
  return `<div class="card void-path-card"><h3>طريق العدم ${done.length}/4</h3>${all ? (joined ? '<p><b>أسياد العدم ✓</b></p>' : `<button class="btn primary" onclick="window.__joinVoid()">${ic('moonnew')} انضم</button>`) : ''}</div>`; /* v129.46 */
}
window.__joinVoid = async ()=>{
  if(!state) return;
  if(state.faction==='void') return toast('أنت بالفعل من أسياد العدم');
  if(voidPathDoneCount(state)<4) return toast('طريق العدم لم يكتمل بعد');
  if((state.voidJoinedSeason||0)===state.season) return toast('انضممت إلى أسياد العدم هذا الموسم بالفعل');
  if(isWarOngoing()) return toast('لا يمكن الانضمام أثناء حرب جارية — عُد بعد انتهائها');
  if(!confirm('انضم إلى أسياد العدم؟ ستنتقل إلى الفصيل السري — تُصفَّر نقاط حرب فصيلك القديم فقط، وتبقى كل أسلحتك ومرافقيك (يتحولون معك) وذهبك وشظاياك كما هي.')) return;
  /* v58 — unequip a faction skin that belongs to the old faction
     (ownership stays; it can be re-equipped if the player returns). */
  const hadFactionSkin = state.cosmetics && state.cosmetics.skin && state.cosmetics.skin.indexOf('faction-')===0 && state.cosmetics.skin.slice(8).split('-')[0]!=='void';
  const _idRes = await nfChangeIdentity(null, 'void');
  if(_idRes==='fail') return;
  if(_idRes==='ok') state.factionChangesThisSeason=(state.factionChangesThisSeason||0)+1; /* mirror server snapshot */
  state.faction='void'; state.warPoints=0; /* v121 (Batch 3, M-13) — ONLY the war points reset: the old code also zeroed seasonPoints (season-long score) and tournamentPoints (weekly-league score) while the confirm promised «نقاط حرب فصيلك القديم فقط» — a weekly-league contender could silently lose a top-3 prize. Season + tournament points are personal scores and survive the join. */
  state.voidJoinedSeason=state.season;
  convertCompanionsToFaction(state, 'void');
  if(hadFactionSkin) state.cosmetics.skin='';
  grantTitle('سيد العدم'); state.activeTitle='سيد العدم';
  await saveCloud(); renderTop(); renderCharacter();
  toast('أصبحت من أسياد العدم! مرافقوك تحوّلوا معك، ولقبك الجديد: سيد العدم.');
};
/* ================= v97 — Animated combat =================
   A fight's outcome is computed EXACTLY as before (same roll, same
   rewards, same energy, same Elo); the scene only PRESENTS it. The
   caller buffers its toasts (battleToastBuffer) and hands the lines to
   playBattleScene, which shows the two fighters, HP bars draining over
   5 dramatized exchanges, floating damage numbers, then the result
   panel with the very same lines. Damage numbers / HP are presentation
   only — they are NOT game math (PvP has no per-hit damage formula;
   the single win roll decides). Skipping jumps straight to the result;
   the result was already applied + saved before the scene, so it is
   never lost. The scene is off when state.battleAnim === false
   (Settings toggle); then the old instant toast path runs unchanged. */
function battleAnimOn(){ if(state && state.battleAnim===false) return false; try{ if(typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return false; }catch(e){} return true; } /* v129.39 — reduced-motion: instant result, no scene */
const BATTLE_EXCHANGES = 5;
const BATTLE_STEP_MS = 900; /* v129.39 — scene 400+5×900+900 ≈ 5.8s (Mina approved 5–8s) */
const BATTLE_FLAVOR = ['ضربة قوية!','هجمة مباغتة!','طعنة سريعة!','لكمة مباشرة!','ضربة ثقيلة!'];
function battlePlan(mePower, oppPower, win, meMaxHp){
  /* Display-only HP + damage. The OPPONENT's HP still grows with combat
     power so a strong fighter visibly has a longer bar; the PLAYER's HP
     is the real maxHealth (passed by the call sites) — v129.17 (playtest
     minor #1): the old 100+power/5 formula showed 126 in the fight
     window while the header showed the real 125/125 (100+stamina×5), and
     the two drift further apart as power grows. Without meMaxHp the old
     formula stands (harness / fallback). The winner's 3 hits sum exactly
     to the loser's HP (final blow = the kill), the loser's 2 hits leave
     the winner with ~22–40% HP. */
  const meHp = Math.max(1, Math.round(num(meMaxHp, 100 + Math.round(Math.max(0, num(mePower, 0))/5))));
  const oppHp = Math.min(300, 100 + Math.round(Math.max(0, num(oppPower, 0))/5));
  const winnerIsMe = !!win;
  const winnerHp = winnerIsMe ? meHp : oppHp;
  const loserHp = winnerIsMe ? oppHp : meHp;
  const winnerLeft = Math.max(8, Math.round(winnerHp*(0.22 + Math.random()*0.18)));
  const splitTotal = (total, n)=>{
    const ws = []; let wSum = 0;
    for(let i=0;i<n;i++){ const w = 0.7 + Math.random()*0.6; ws.push(w); wSum += w; }
    const out = []; let acc = 0;
    for(let i=0;i<n;i++){
      if(i===n-1){ out.push(Math.max(1, total-acc)); }
      else { const d = Math.max(1, Math.min(total-acc-(n-1-i), Math.round(total*ws[i]/wSum))); out.push(d); acc += d; }
    }
    return out;
  };
  const winnerHits = splitTotal(loserHp, 3);
  const loserHits = splitTotal(winnerHp - winnerLeft, 2);
  const exchanges = [];
  let curMe = meHp, curOpp = oppHp, wi = 0, li = 0;
  for(let i=0;i<BATTLE_EXCHANGES;i++){
    const winnerTurn = (i%2===0); // exchanges 0,2,4 = winner hits; 1,3 = loser hits; final blow by the winner
    const attacker = winnerTurn ? (winnerIsMe?'me':'opp') : (winnerIsMe?'opp':'me');
    const dmg = winnerTurn ? winnerHits[wi++] : loserHits[li++];
    if(attacker==='me') curOpp = Math.max(0, curOpp-dmg); else curMe = Math.max(0, curMe-dmg);
    exchanges.push({ attacker, dmg, meHp:curMe, oppHp:curOpp, final:i===BATTLE_EXCHANGES-1 });
  }
  return { meHp, oppHp, exchanges, durationMs: 400 + BATTLE_EXCHANGES*BATTLE_STEP_MS };
}
function battleAvatarFor(opp){
  const av = D.avatars.find(a=>a.id===(opp && opp.avatar)) || D.avatars[0];
  return avatarImg(av);
}
function battleSeedAvatar(name){
  /* Seeded city names have no avatar: pick one deterministically from
     the name, so the same rival always shows the same face. */
  let h = 0; const s = String(name||'');
  for(let i=0;i<s.length;i++) h = (h*31 + s.charCodeAt(i)) >>> 0;
  return avatarImg(D.avatars[h % D.avatars.length] || D.avatars[0]);
}
function battleSceneHtml(o){
  /* v123 — the title is rendered UNESCAPED on purpose: all 4 call sites
     build it only from ic() + Arabic literals + internal rival/round names
     (2846 arena, 2974 Nemesis, 3343 tournament, 6449 friendly). esc() here
     used to print the swords SVG as raw source text (Mina 2026-12-07).
     Fighter NAMES stay esc()'d (user-controlled). */
  const esc = s=> String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const fighter = (side, name, avHtml, power, hp, factionId)=>`<div class="battle-fighter battle-${side}"><div class="battle-avatar">${avHtml}</div><h3>${esc(name)}</h3>${factionId && FACTION_ICONS[factionId] ? `<p class="battle-faction">${FACTION_ICONS[factionId]} ${esc(factionNameById(factionId))}</p>` : ''}<p class="muted">${ic('swords')} قوة ${Math.max(0, Math.round(num(power, 0)))}</p><div class="bar-track battle-hp"><i id="battle-hp-${side}" class="bar-fill battle-hp-${side}" style="width:100%"></i></div><p class="battle-hpnum"><b id="battle-hpnum-${side}">${hp}</b>/${hp}</p></div>`;
  return `<div class="battle-stage"><div class="battle-head"><h3>${o.title||'قتال'}</h3><button class="btn small ghost" onclick="window.__battleSkip()">تخطَّ</button></div><div class="battle-fighters">${fighter('me', o.meName, o.meAvatar, o.mePower, o.plan.meHp, o.meFaction)}<div class="battle-vs">${ic('swords')}</div>${fighter('opp', o.oppName, o.oppAvatar, o.oppPower, o.plan.oppHp, o.oppFaction)}</div><p class="battle-log" id="battle-log">بدأ القتال!</p><div class="battle-result hidden" id="battle-result"></div></div>`;
}
function battleResultHtml(st){
  const esc = s=> String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return `<h3>${st.win?'فزت!':'خسرت…'}</h3>${(st.lines||[]).map(l=>`<p>${esc(l)}</p>`).join('')}<p class="muted">صحة هذا القتال للعرض فقط — صحتك الحقيقية لا تنقص من هذه المعركة.</p><div class="battle-result-btns"><button class="btn primary" onclick="window.__battleClose()">متابعة</button><button class="btn" onclick="window.__shareCard()">شارك</button></div>`; /* v129.38 — fight HP is presentation; header HP never drops, say so */
}
let battleState = null;
function playBattleScene(o){
  if(battleState) return battleState.done.then(()=>playBattleScene(o));
  if(!document || !document.body || typeof document.createElement!=='function') return Promise.reject(new Error('no DOM for battle scene'));
  let resolveDone;
  const done = new Promise(r=>{ resolveDone = r; });
  const overlay = document.createElement('div');
  overlay.className = 'battle-overlay';
  overlay.innerHTML = battleSceneHtml(o);
  document.body.appendChild(overlay);
  const q = s=> (overlay.querySelector ? overlay.querySelector(s) : null);
  battleState = { overlay, plan:o.plan, lines:o.lines||[], win:!!o.win, idx:0, timer:0, done, resolveDone, phase:'intro',
    onResult:(typeof o.onResult==='function') ? o.onResult : null, resultApplied:false,
    hpMeEl:q('#battle-hp-me'), hpOppEl:q('#battle-hp-opp'), hpMeNum:q('#battle-hpnum-me'), hpOppNum:q('#battle-hpnum-opp'),
    logEl:q('#battle-log'), resultEl:q('#battle-result'), meBox:q('.battle-me'), oppBox:q('.battle-opp') };
  battleState.timer = setTimeout(battleStep, 400);
  return done;
}
function battleStep(){
  const st = battleState; if(!st || st.phase==='result') return;
  const ex = st.plan.exchanges[st.idx];
  if(!ex){ battleShowResult(); return; }
  const attackerIsMe = ex.attacker==='me';
  const atkBox = attackerIsMe ? st.meBox : st.oppBox;
  const defBox = attackerIsMe ? st.oppBox : st.meBox;
  if(atkBox) atkBox.classList.add(attackerIsMe?'battle-lunge-me':'battle-lunge-opp');
  if(defBox){ defBox.classList.add('battle-shake'); defBox.classList.add('battle-flash'); }
  setTimeout(()=>{ if(atkBox) atkBox.classList.remove('battle-lunge-me','battle-lunge-opp'); if(defBox) defBox.classList.remove('battle-shake','battle-flash'); }, 380);
  if(defBox && typeof document!=='undefined' && typeof document.createElement==='function'){
    const dmgEl = document.createElement('span');
    dmgEl.className = 'battle-dmg';
    dmgEl.textContent = '-'+ex.dmg;
    defBox.appendChild(dmgEl);
    setTimeout(()=>{ if(dmgEl.remove) dmgEl.remove(); }, 950);
  }
  const setBar = (el, numEl, cur, max)=>{ if(el) el.style.width = Math.max(0, Math.round(cur/max*100))+'%'; if(numEl) numEl.textContent = String(cur); };
  setBar(st.hpMeEl, st.hpMeNum, ex.meHp, st.plan.meHp);
  setBar(st.hpOppEl, st.hpOppNum, ex.oppHp, st.plan.oppHp);
  if(st.logEl) st.logEl.textContent = (ex.final ? 'ضربة قاضية! ' : BATTLE_FLAVOR[Math.floor(Math.random()*BATTLE_FLAVOR.length)]+' ') + (attackerIsMe?'أنت تضرب':'الخصم يضرب') + ' بـ '+ex.dmg;
  st.idx++;
  if(st.idx>=st.plan.exchanges.length){ st.timer = setTimeout(battleShowResult, BATTLE_STEP_MS); }
  else { st.timer = setTimeout(battleStep, BATTLE_STEP_MS); }
}
async function battleShowResult(){
  const st = battleState; if(!st || st.phase==='result') return;
  st.phase = 'result';
  if(st.timer) clearTimeout(st.timer);
  /* v129.53 skip froze mid-scene HP (loser 47 vs winner 30) — snap to final exchange */
  try{ const ex=st.plan.exchanges[st.plan.exchanges.length-1]; if(ex){ const sb2=(el,n,cur,max)=>{ if(el) el.style.width=Math.max(0,Math.round(cur/max*100))+'%'; if(n) n.textContent=String(cur); }; sb2(st.hpMeEl,st.hpMeNum,ex.meHp,st.plan.meHp); sb2(st.hpOppEl,st.hpOppNum,ex.oppHp,st.plan.oppHp); } }catch(e){}
  /* v129.6 (#8) — the fight's rewards are applied at the RESULT, not at
     fight start: the resolver passes onResult, which runs here (once)
     before the panel renders, so the header and the result panel show
     the rewards together. Any toasts the grant buffered are appended
     to the panel lines; the buffer is then cleared so the resolver's
     post-scene flush cannot show them twice as DOM toasts. */
  if(typeof st.onResult==='function' && !st.resultApplied){ st.resultApplied=true; try{ await st.onResult(st); }catch(e){} }
  if(battleToastBuffer && battleToastBuffer.length){ st.lines=(st.lines||[]).concat(battleToastBuffer); battleToastBuffer.length=0; }
  if(st.resultEl){ st.resultEl.innerHTML = battleResultHtml(st); st.resultEl.classList.remove('hidden'); }
  if(st.logEl) st.logEl.textContent = 'انتهى القتال.'; try{ const sk=document.querySelector('.battle-head .btn'); if(sk) sk.style.display='none'; }catch(e){}
}
window.__battleSkip = ()=>{ if(battleState) battleShowResult(); };
window.__battleClose = ()=>{
  const st = battleState; if(!st) return;
  battleState = null;
  if(st.timer) clearTimeout(st.timer);
  if(st.overlay && st.overlay.remove) st.overlay.remove();
  if(st.resolveDone) st.resolveDone();
};
window.__battleStep = ()=>{ battleStep(); };

/* ================= v129.39 — Share card (Mina approved 2026-12-13) =================
   One «شارك» door: character hero + battle result. Draws a 1080×1920
   Arabic story card on canvas from REAL state (name, faction emblem,
   title, level/power, King's Blade badge only when actually held),
   shares via Web Share API when available, else downloads the PNG. */
const SHARE_GAME_URL = 'menomenoo.github.io/Shadow-factions-nightfall';
function shareCardData(){
  const f = D.factions.find(x=>x.id===(state&&state.faction)) || D.factions[0];
  const av = D.avatars.find(a=>a.id===((state&&state.avatar)||'av1')) || D.avatars[0];
  return { name:cleanStr(state&&state.name, 'لاعب'), factionId:f.id, factionName:f.name,
    title:cleanStr(state&&state.activeTitle, ''), level:Math.max(1, Math.round(num(state&&state.level, 1))),
    power:Math.max(0, Math.round(calcPower())), blade:!!(state&&state.kingsBlade),
    avatarStem:av?av.img:'', emblemStem:'faction-icon-'+f.id, url:SHARE_GAME_URL };
}
function shareLoadImg(stem){
  return new Promise(resolve=>{
    if(!stem || typeof Image==='undefined'){ resolve(null); return; }
    const im = new Image();
    im.onload = ()=>resolve(im); im.onerror = ()=>resolve(null);
    im.src = 'assets/'+stem+'.webp';
  });
}
function drawShareCard(ctx, d, emblem, avatar){
  const W=1080, H=1920;
  const bg = ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#FFFDF6'); bg.addColorStop(0.55,'#16233F'); bg.addColorStop(1,'#F7F1E3');
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#D4AF37'; ctx.lineWidth=10; ctx.strokeRect(36,36,W-72,H-72);
  ctx.strokeStyle='rgba(212,175,55,.45)'; ctx.lineWidth=3; ctx.strokeRect(58,58,W-116,H-116);
  ctx.textAlign='center'; ctx.direction='rtl';
  ctx.fillStyle='#D4AF37'; ctx.font='900 64px system-ui, sans-serif';
  ctx.fillText('فصائل الظل: هبوط الليل', W/2, 190);
  ctx.fillStyle='#5B6478'; ctx.font='700 40px system-ui, sans-serif';
  ctx.fillText('حرب الفصائل على المدينة', W/2, 255);
  const circle=(img,cx,cy,r)=>{ if(!img) return; ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.closePath(); ctx.clip(); ctx.drawImage(img,cx-r,cy-r,r*2,r*2); ctx.restore(); ctx.strokeStyle='#D4AF37'; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke(); };
  circle(avatar, W/2, 620, 250);
  circle(emblem, W/2, 1010, 95);
  ctx.fillStyle='#F5EDD8'; ctx.font='900 92px system-ui, sans-serif';
  ctx.fillText(d.name, W/2, 1250);
  ctx.fillStyle='#D4AF37'; ctx.font='800 56px system-ui, sans-serif';
  ctx.fillText(d.factionName, W/2, 1345);
  let y=1445;
  if(d.title){ ctx.fillStyle='#F5EDD8'; ctx.font='700 52px system-ui, sans-serif'; ctx.fillText('«'+d.title+'»', W/2, y); y+=95; }
  ctx.fillStyle='#5B6478'; ctx.font='700 50px system-ui, sans-serif';
  ctx.fillText('المستوى '+d.level+' · القوة '+d.power.toLocaleString('en-US'), W/2, y); y+=100;
  if(d.blade){
    ctx.fillStyle='#713F12'; const bw=560, bh=92;
    ctx.beginPath(); ctx.roundRect(W/2-bw/2, y-68, bw, bh, 46); ctx.fill();
    ctx.strokeStyle='#D4AF37'; ctx.lineWidth=4; ctx.stroke();
    ctx.fillStyle='#F5C542'; ctx.font='900 52px system-ui, sans-serif';
    ctx.fillText('حامل نصل الملك', W/2, y); y+=110;
  }
  ctx.fillStyle='#D4AF37'; ctx.font='800 46px system-ui, sans-serif';
  ctx.fillText('العب معي', W/2, H-190);
  ctx.direction='ltr'; ctx.fillStyle='#5B6478'; ctx.font='600 38px system-ui, sans-serif';
  ctx.fillText(d.url, W/2, H-120);
}
window.__shareCard = async ()=>{
  try{
    const d = shareCardData();
    const canvas = document.createElement('canvas'); canvas.width=1080; canvas.height=1920;
    const ctx = canvas.getContext('2d'); if(!ctx) return toast('تعذّرت المشاركة على هذا الجهاز');
    const [emblem, avatar] = await Promise.all([shareLoadImg(d.emblemStem), shareLoadImg(d.avatarStem)]);
    drawShareCard(ctx, d, emblem, avatar);
    const blob = await new Promise(r=>canvas.toBlob(r, 'image/png'));
    if(!blob) return toast('تعذّرت المشاركة على هذا الجهاز');
    const file = (typeof File!=='undefined') ? new File([blob], 'nightfall-share.png', { type:'image/png' }) : null;
    if(file && navigator.share && navigator.canShare && navigator.canShare({ files:[file] })){
      await navigator.share({ files:[file], title:'فصائل الظل: هبوط الليل', text:'أنا '+d.name+' من '+d.factionName+' — العب معي: https://'+d.url });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'nightfall-share.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
    toast('حُفظت بطاقة المشاركة — شاركها من صورك');
  }catch(e){ if(e && e.name!=='AbortError') toast('تعذّرت المشاركة — حاول مجدداً'); }
};

/* --- v86 — Arena board of REAL players (replaces the matchmaking queue).
   Reads public.profiles (same table the leaderboard reads): every profile
   except self and the test accounts (usernames starting with موس_تجربة).
   A challenge is an async RANKED fight vs the opponent's saved snapshot:
   finishPvp's exact reward math + pvp_matches insert, so the opponent
   claims their side at boot via the v80 path. Max 3 challenges per
   opponent per day (state.boardChallenges). --- */
function winChanceVs(myPow, oppPow, eloDiff){ const a=Math.max(1,Math.round(num(myPow,1))), b=Math.max(1,Math.round(num(oppPow,1))); return Math.max(0.05, Math.min(0.95, 0.5 + ((a-b)/(a+b))*0.75 + Math.max(-0.05, Math.min(0.05, num(eloDiff,0)/4000)))); } /* v129.36 relative power */
let boardPlayersCache = [];
const BOARD_TEST_PREFIX = 'موس_تجربة';
/* v129.53 arena scaling (Mina: 10k players): never download the player
   base. Every fetch is profiles_public (light view, no snapshot) with
   .limit(20) max; top-10 is .limit(10); rank is a head count. */
const arenaFilter = { faction:'', online:false, near:true, query:'', mode:'find' };
let arenaSeenIds = [];
function arenaSuitScore(p, myLevel, myElo, myPow){
  return Math.abs(p._level-myLevel)*30 + Math.abs(p._elo-myElo)/10 + Math.abs(p._power-myPow)/Math.max(1,myPow)*100;
}
function arenaPickThree(rows, myLevel, myElo, myPow){
  const sorted = rows.slice().sort((a,b)=>arenaSuitScore(a,myLevel,myElo,myPow)-arenaSuitScore(b,myLevel,myElo,myPow));
  let fresh = sorted.filter(p=>arenaSeenIds.indexOf(String(p.id))<0);
  if(fresh.length<3){ arenaSeenIds=[]; fresh=sorted; }
  const pick = fresh.slice(0,3);
  pick.forEach(p=>arenaSeenIds.push(String(p.id)));
  return pick;
}
function arenaNormalize(rows, exactQuery){
  return (rows||[]).filter(p=>p && user && p.id!==user.id && (cleanStr(p.username,'').indexOf(BOARD_TEST_PREFIX)!==0 || (exactQuery && cleanStr(p.username,'')===exactQuery))).map(p=>({ /* v129.56 playtest: exact-name search finds even a test account; lists stay clean */
    id:p.id, username:cleanStr(p.username,'لاعب'), faction:p.faction,
    _level:Math.max(1,Math.round(num(p.level,1))),
    _elo:Math.max(1000,Math.round(num(p.elo,1000))),
    _power:Math.max(100+12*Math.max(1,Math.round(num(p.level,1))), Math.round(num(p.power_cache,0))), /* v129.56 honest floor: base stats 5x5 + 12/level — never power 1 at L10 */
    _wins:Math.max(0,Math.round(num(p.pvp_wins,0))),
    _losses:Math.max(0,Math.round(num(p.pvp_losses,0))),
    avatar:cleanStr(p.avatar||'av1','av1'), updated_at:p.updated_at
  }));
}
function arenaQuery(forSearch){
  let q = sb.from('profiles_public').select('id, username, faction, level, elo, power_cache, pvp_wins, pvp_losses, avatar, updated_at').neq('id', user.id);
  if(!forSearch && arenaFilter.faction) q=q.eq('faction', arenaFilter.faction);
  if(!forSearch && arenaFilter.online) q=q.gte('updated_at', new Date(Date.now()-15*60*1000).toISOString());
  if(!forSearch && arenaFilter.near){ const lv=Math.max(1,Math.round(num(state.level,1))); q=q.gte('level', Math.max(1,lv-3)).lte('level', lv+3); }
  return q;
}
window.__arenaFind = ()=>{ arenaFilter.mode='find'; arenaFilter.query=''; arenaSeenIds=[]; const el=$('#board-players'); if(el) el.innerHTML='<p class="muted">جارٍ البحث عن خصوم مناسبين…</p>'; loadBoardPlayers(); }; /* v129.55 visible feedback */
window.__arenaSearch = ()=>{ const inp=document.getElementById('arena-search-input'); arenaFilter.query=inp?cleanStr(inp.value,'').trim():''; arenaFilter.mode=arenaFilter.query?'search':'find'; const el=$('#board-players'); if(el) el.innerHTML='<p class="muted">جارٍ البحث عن «'+escHtml(arenaFilter.query)+'»…</p>'; loadBoardPlayers(); }; /* v129.56.10 immediate search feedback */
window.__arenaFilter = (k,v)=>{ arenaFilter[k]=v; arenaSeenIds=[]; renderArena(); const el=$('#board-players'); if(el) el.innerHTML='<p class="muted">جارٍ تطبيق الفلتر…</p>'; loadBoardPlayers(); }; /* v129.55 filter visibly reloads list */
function arenaPlayerCard(p, myPow, today){
  const f = D.factions.find(x=>x.id===p.faction) || D.factions[0];
  const online = p.updated_at && (Date.now() - new Date(p.updated_at).getTime() < 15*60*1000);
  const rec = (state.boardChallenges||{})[p.id] || {};
  const used = (rec.date===today) ? Math.max(0, Math.round(num(rec.count, 0))) : 0;
  const left = Math.max(0, 3-used);
  const winP = winChanceVs(myPow, p._power, state.elo - p._elo);
  const tooStrong = p._power > myPow*1.6; const noEnergy = Math.round(num(state.energy,0))<4;
  return `<div class="card board-player-card compact"><div class="rival-top"><div class="rival-info"><h3>${escHtml(p.username)} <span class="muted">· مستوى ${p._level}</span></h3><p class="rival-faction">${FACTION_ICONS[f.id]||''} ${f.name} · قوة ${p._power.toLocaleString('en-US')} · فرصة الفوز: <b>${Math.round(winP*100)}%</b>${tooStrong?' <span class="req-lock">أقوى منك بكثير</span>':''}</p><p class="muted">${p._wins} فوز/${p._losses} خسارة · ${online?'متصل الآن':'غير متصل'} · تحدياتك اليوم: ${used}/3</p></div></div><button class="btn primary" ${(left<=0||noEnergy)?'disabled':''} onclick="window.__challengeBoardPlayer('${p.id}')">${left<=0?'انتهت تحديات اليوم':(noEnergy?'تحتاج 4 طاقة (لديك '+Math.round(num(state.energy,0))+')':'تحدَّ · 4 '+energyIcon())}</button></div>`;
}
let __arenaLoadSeq=0;
async function loadBoardPlayers(){
  const _seq=++__arenaLoadSeq; /* v129.56.10 only the latest load may write (stale load overwrote search results) */
  const el = $('#board-players'); if(!el) return;
  if(!sb || !user){ el.innerHTML = '<p class="muted">سجّل دخولك لترى اللاعبين الحقيقيين.</p>'; return; }
  try{
    const myLevel=Math.max(1,Math.round(num(state.level,1)));
    const myElo=Math.max(1000,Math.round(num(state.elo,1000)));
    const myPow=Math.round(calcPower()*potionCombatMult());
    const today=todayStr();
    let myRank=1;
    try{ const rc=await sb.from('profiles_public').select('id',{count:'exact',head:true}).gt('elo',myElo).neq('id',user.id).not('username','like',BOARD_TEST_PREFIX+'%'); /* v129.55 same population as general leaderboard */ if(rc && typeof rc.count==='number') myRank=rc.count+1; }catch(e){}
    const myWins=Math.max(0,Math.round(num(state.realPvpWins,0))), myLosses=Math.max(0,Math.round(num(state.realPvpLosses,0)));
    const myRow = `<div class="card board-player-card lb-me"><div class="rival-top"><div class="rival-info"><h3>${escHtml(cleanStr(state.name,'لاعب'))} (أنت)</h3><p class="rival-faction">ترتيبك #${myRank} · تقييم القتال ${myElo}</p><p>${ic('swords')} قوتك ${calcPower()}${potionCombatMult()>1?' (في القتال مع الجرعة '+myPow+')':''}</p><p class="muted">${myWins} فوز/${myLosses} خسارة</p></div></div></div>`;
    let mainRows=[];
    if(arenaFilter.mode==='search' && arenaFilter.query){
      const safe=arenaFilter.query.replace(/\\/g,'\\\\').replace(/%/g,'\\%').replace(/_/g,'\\_'); /* v129.56.4 playtest: stripping _ turned موس_تجربة into موستجربة (0 rows); escape LIKE wildcards instead */
      const r=await arenaQuery(true).ilike('username' /* v129.55 name search ignores near/online/faction filters */,'%'+safe+'%').order('elo',{ascending:false}).limit(20);
      mainRows=arenaNormalize(r&&r.data, arenaFilter.query).slice(0,10);
    } else {
      const r=await arenaQuery().order('updated_at',{ascending:false}).limit(20);
      mainRows=arenaPickThree(arenaNormalize(r&&r.data), myLevel, myElo, myPow);
    }
    const tr=await sb.from('profiles_public').select('id, username, faction, level, elo, power_cache, pvp_wins, pvp_losses, avatar, updated_at').neq('id',user.id).not('username','like',BOARD_TEST_PREFIX+'%').order('elo',{ascending:false}).limit(10); /* v129.55 top10 not silently top9 */
    const topRows=arenaNormalize(tr&&tr.data);
    const seen={}; boardPlayersCache=[];
    mainRows.concat(topRows).forEach(p=>{ if(!seen[p.id]){ seen[p.id]=1; boardPlayersCache.push({id:p.id,username:p.username,elo:p._elo,power:p._power,faction:p.faction,level:p._level,avatar:p.avatar,_myPow:myPow,_xpPreview:previewXp(50),_winP:Math.round(winChanceVs(myPow,p._power,state.elo-p._elo)*100)}); /* v129.56.10 preview snapshot */ } });
    const head = arenaFilter.mode==='search'
      ? '<h4 class="arena-sec">نتائج البحث عن «'+escHtml(arenaFilter.query)+'»</h4>'
      : '<h4 class="arena-sec">خصوم مناسبون لك</h4>';
    const mainHtml = mainRows.length ? mainRows.map(p=>arenaPlayerCard(p,myPow,today)).join('')
      : '<p class="muted">'+(arenaFilter.mode==='search'?'لا لاعب بهذا الاسم — جرّب اسماً آخر.':'لا خصوم مطابقون للفلاتر الآن — وسّع الفلاتر أو جرّب لاحقاً.')+'</p>';
    /* v129.56.12 playtest: top list excluded self, so «ترتيبك #8» never appeared in it and a tied player owned #8 alone. Merge self in, competition ranking (equal elo = equal rank), keep ranks <=10. */
    const _selfTop={ id:user.id, username:cleanStr(state.name,'لاعب')+' (أنت)', _level:myLevel, _elo:myElo, _power:calcPower(), _isMe:true }; /* v129.56.15 base power = character screen; potion only affects fight chance */
    const _merged=topRows.concat([_selfTop]).sort((a,b)=>b._elo-a._elo);
    let _rank=0,_prevElo=null; const _ranked=[];
    _merged.forEach((p,i)=>{ if(p._elo!==_prevElo){ _rank=i+1; _prevElo=p._elo; } if(_rank<=10) _ranked.push({p:p,rank:_rank}); });
    const topHtml = _ranked.length ? '<h4 class="arena-sec">أقوى 10</h4>' + _ranked.map(({p,rank})=>{
      const rec=(state.boardChallenges||{})[p.id]||{}; const used=(rec.date===today)?Math.max(0,Math.round(num(rec.count,0))):0;
      const dis=(used>=3||Math.round(num(state.energy,0))<4)?'disabled':'';
      return `<div class="arena-top-row${p._isMe?' lb-me':''}"><span class="arena-top-rank">#${rank}</span><span class="arena-top-name"><b>${escHtml(p.username)}</b> <small class="muted">مستوى ${p._level} · تقييم ${p._elo} · قوة ${p._power.toLocaleString('en-US')}${p._isMe?'':' · تحدياتك اليوم: '+used+'/3'}</small></span>${p._isMe?'<button class="btn arena-top-btn" disabled>أنت</button>':`<button class="btn arena-top-btn" ${dis} onclick="window.__challengeBoardPlayer('${p.id}')">تحدَّ</button>`}</div>`;
    }).join('') : '';
    if(_seq!==__arenaLoadSeq) return;
    el.innerHTML = arenaFilter.mode==='search' ? head + mainHtml : myRow + head + mainHtml + topHtml; /* v129.56.10 search shows results only, not your own card/top10 */
  }catch(e){ if(_seq===__arenaLoadSeq) el.innerHTML = '<p class="muted">تعذّر تحميل اللاعبين — حاول لاحقاً.</p>'; }
}
window.__challengeBoardPlayer = async (oppId)=>{
  const opp = (boardPlayersCache||[]).find(p=>p.id===oppId);
  if(!opp) return toast('تعذّر تحميل بيانات اللاعب — افتح الساحة من جديد');
  if(user && opp.id===user.id) return toast('لا يمكنك تحدي نفسك');
  if(state.energy<4) return toast('طاقة غير كافية (تحتاج 4)');
  const _curPow=Math.round(calcPower()*potionCombatMult());
  if(opp._myPow!=null && (opp._myPow!==_curPow || opp._xpPreview!==previewXp(50) || opp._winP!==Math.round(winChanceVs(_curPow,opp.power,state.elo-opp.elo)*100))){ renderArena(); return toast('تحدّثت أرقام الساحة (قوة/فرصة/خبرة) — راجع البطاقة الجديدة ثم تحدَّ'); } /* v129.56.10 preview=result */
  const today = todayStr();
  state.boardChallenges
  state.boardChallenges = (state.boardChallenges && typeof state.boardChallenges==='object') ? state.boardChallenges : {};
  const rec = state.boardChallenges[oppId] || { date:'', count:0 };
  if(rec.date!==today){ rec.date=today; rec.count=0; }
  if(rec.count>=3) return toast('وصلت للحد اليومي ضد '+opp.username+' (3 تحديات) — جرّب غداً');
  /* v129.11 (L-20) — لا خصم طاقة هنا: الطاقة تُخصم داخل finishPvp بعد
     نجاح إدخال صف المباراة فقط. العدّاد اليومي يُستهلك بعد بدء مباراة
     مسجلة فقط. */
  const started = await finishPvp({ player_id:opp.id, player_name:opp.username, elo:opp.elo, power:opp.power, faction:opp.faction, level:opp.level, avatar:opp.avatar, onStarted:()=>{ if(typeof frostDailyCount==='function') frostDailyCount('d8', 1); rec.count++; state.boardChallenges[oppId] = rec; renderArena(); } }); /* v129.56.12 counter updates at fight start, behind the result modal */
  if(!started) return;
  await saveCloud();
};

/* --- v42 — بطولة خروج المغلوب (8 مقاتلين). كل الخصوم
   المزروعين أسماء من المدينة وموسومون "تصفيات تدريبية" — لا يُقدَّم
   أي منهم كلاعب حقيقي أبداً. الجولة الحقيقية اختيارية عبر طابور
   PvP (انظر hook في finishPvp). v96 — اسمها الآن «بطولة خروج
   المغلوب» تمييزاً لها عن «دوري النقاط الأسبوعي» في الترتيب. --- */
/* v101 — PAUSE the knockout tournament (Mina, 2026-12-06: «أوقفها
   مؤقتاً لحد ما ييجي لاعبين»). Presentation-only: the tournament card
   and the self-bet card simply do not render while paused. NOTHING is
   deleted — the state, round-fight, settlement, champion reward and bet
   logic all stay in place. To bring the tournament back: set
   TOURNAMENT_PAUSED = false (one line) and bump the version. */
const TOURNAMENT_PAUSED = true;
const TOURNAMENT_ROUNDS = ['ربع النهائي','نصف النهائي','النهائي'];
function tournamentSeeds(){
  const list = WEEKLY_SEEDS.map(s=>({ name:s.name, pts:Math.max(0, Math.round(num(s.pts, 0))), power:calcPowerFromStats(s.stats, s.level) }));
  ARENA_RIVALS.forEach(r=>{ list.push({ name:r.name, pts:Math.max(0, Math.round(num(r.war, 0))), power:calcPowerFromStats(r.stats, r.level) }); });
  return list.slice(0,7);
}
function tournamentOpponent(round){
  const seeds = tournamentSeeds();
  const pick = arr=> arr.slice().sort((a,b)=>b.pts-a.pts)[0];
  if(round===0) return seeds[0];
  if(round===1) return pick(seeds.slice(1,3));
  return pick(seeds.slice(3,7));
}
function tournamentCardHtml(){
  /* v101 — tournament paused: the card does not render. The state and
     round logic below stay intact for re-activation. */
  if(TOURNAMENT_PAUSED) return '';
  const wk = weekKey();
  const t = state.tournament||{};
  /* v96 — the knockout and the points league are two different
     tournaments with different rewards: say so on the card itself,
     so nobody confuses «بطولة خروج المغلوب» with «دوري النقاط
     الأسبوعي» in the Leaderboard. */
  const distinct = '<p class="muted">بطولة مستقلة عن «دوري النقاط الأسبوعي» في الترتيب — جوائز مختلفة.</p>';
  if(t.week!==wk){
    return `<div class="card tournament-card"><h3>بطولة خروج المغلوب</h3><p>الفائز: لقب «بطل البطولة» + سيف (قوة 37).</p><p class="muted">تصفيات تدريبية — الخصوم أسماء من المدينة.</p>${distinct}<button class="btn primary" onclick="window.__signupTournament()">سجّل في بطولة خروج المغلوب (مجاني)</button></div>`;
  }
  if(t.champion) return `<div class="card tournament-card"><h3>بطولة خروج المغلوب — بطل البطولة!</h3><p>فزت بالبطولة هذا الأسبوع! لقب «بطل البطولة» وسيف بطل الدوري في حوزتك.</p>${distinct}</div>`;
  if(t.lost) return `<div class="card tournament-card"><h3>بطولة خروج المغلوب</h3><p>خرجت من البطولة هذا الأسبوع — سجّل من جديد الأسبوع القادم.</p>${distinct}</div>`;
  const round = Math.max(0, Math.min(2, Math.round(num(t.round, 0))));
  const opp = tournamentOpponent(round);
  return `<div class="card tournament-card"><h3>بطولة خروج المغلوب — ${TOURNAMENT_ROUNDS[round]}</h3><p>انتصاراتك: ${Math.max(0, Math.round(num(t.wins, 0)))}/3 — خصمك القادم: <b>${opp.name}</b> (قوة ${opp.power})</p><p class="muted">تصفيات تدريبية — الخصوم أسماء من المدينة.</p>${distinct}<div class="equip-actions"><button class="btn primary" onclick="window.__fightTournamentRound()">${ic('swords')} قاتل الجولة (3 ${energyIcon()})</button></div></div>`;
}
function grantTournamentChampion(){
  if(!(state.inventory||[]).includes('w20-tournament')) state.inventory.push('w20-tournament');
  const got = grantTitle('بطل الدوري');
  if(got) state.activeTitle='بطل الدوري';
  logActivity('توِّج بطلاً لبطولة خروج المغلوب — سيف بطل الدوري + لقب «بطل البطولة»');
}
window.__signupTournament = async ()=>{
  const wk = weekKey();
  if(state.tournament && state.tournament.week===wk) return toast('سجّلت في بطولة هذا الأسبوع بالفعل');
  state.tournament = { week:wk, round:0, wins:0, lost:false, champion:false, realRoundPending:false };
  logActivity('سجّل في بطولة خروج المغلوب');
  await saveCloud(); renderTop(); renderArena();
  toast('سجّلت في بطولة خروج المغلوب! 8 مقاتلين — فُز بثلاث جولات لتتوَّج بطلاً');
};
window.__fightTournamentRound = async ()=>{
  const wk = weekKey();
  const t = state.tournament||{};
  if(t.week!==wk) return toast('سجّل في بطولة هذا الأسبوع أولاً');
  if(t.lost) return toast('خرجت من البطولة هذا الأسبوع');
  if(t.champion) return toast('أنت بطل البطولة هذا الأسبوع بالفعل!');
  if(t.realRoundPending) return toast('لديك جولة حقيقية جارية — انتظر نتيجتها');
  if(state.energy<3) return toast('طاقة غير كافية (تحتاج 3)');
  state.energy-=3;
  /* v97 — animated combat (same toast-buffer pattern as finishPvp). */
  const useScene = battleAnimOn();
  if(useScene) battleToastBuffer = [];
  const round = Math.max(0, Math.min(2, Math.round(num(t.round, 0))));
  const opp = tournamentOpponent(round);
  const myPow = calcPower(); /* v119 (Batch 2, H-05) — was totalPower() on the old scale: every round was a 0.15 floor. */
  const p = winChanceVs(myPow, opp.power, 0);
  const win = Math.random() < p;
  if(win){
    state.tournament.wins = Math.max(0, Math.round(num(t.wins, 0)))+1;
    if(round>=2){ state.tournament.champion=true; state.tournament.round=2; grantTournamentChampion(); }
    else state.tournament.round = round+1;
    state.gold+=50; const roundBonus=trackGold(50); const roundTotal=50+roundBonus;
    logActivity('فزت في جولة بطولة خروج المغلوب ('+TOURNAMENT_ROUNDS[round]+')');
    await saveCloud(); renderTop(); renderArena();
    toast(state.tournament.champion?'بطل البطولة! فزت بالنهائي — اللقب وسيف بطل الدوري لك!':'فزت في جولة البطولة! تقدّمت للجولة التالية (+'+roundTotal+' ذهب)');
  } else {
    state.tournament.lost = true;
    await saveCloud(); renderTop(); renderArena();
    toast('خرجت من بطولة خروج المغلوب أمام '+opp.name+' — حاول الأسبوع القادم');
  }
  if(useScene){
    const lines = battleToastBuffer || []; battleToastBuffer = null;
    try{
      await playBattleScene({ title:'بطولة خروج المغلوب — '+TOURNAMENT_ROUNDS[round], meName:state.name, meAvatar:avatarImg(D.avatars.find(a=>a.id===(state.avatar||'av1'))), mePower:myPow, oppName:opp.name, oppAvatar:battleSeedAvatar(opp.name), oppPower:opp.power, win, plan:battlePlan(myPow, opp.power, win, state.maxHealth), lines });
    }catch(e){ lines.forEach(l=>toast(l)); }
  }
};

async function settleSelfBet(won){
  const bet = state.pendingBet;
  if(!bet) return;
  const amt = Math.max(0, Math.round(num(bet.amount, 0)));
  if(!amt){ state.pendingBet=null; return; }
  /* v129.47 SQL30: server settles from the first recorded match after
     placement and credits 2x stake; mirror that base locally. If the
     server has no match row yet, keep the bet open (do not settle). */
  let _betRpc = null;
  if(sb && user && bet.betId){
    _betRpc = await nfRpcCall('match_bet_settle', { p_bet_id:bet.betId });
    if(_betRpc && !_betRpc.missing && !_betRpc.ok && _betRpc.error==='no_match_yet') return;
    if(_betRpc && _betRpc.ok) won = !!_betRpc.won;
  }
  /* v96 — record the outcome so the Arena bet card can show it (the
     v95 playtest found the bet section was text-only with no outcome
     anywhere); the win log now shows the TRUE total incl. companion
     bonus, like the toast (v92 rule). */
  if(won){ state.gold+=amt*2; const betBonus=trackGold(amt*2); const payout=(amt*2)+betBonus; state.lastBetResult={ amount:amt, won:true, payout, at:Date.now() }; toast('رهانك على نفسك ربح! +'+payout+' ذهب (ضعف الرهان'+(betBonus>0?'، شامل مكافأة المرافق +'+betBonus:'')+')'); logActivity('ربحت رهاناً على نفسك في مبارزة حقيقية +'+payout+' ذهب'); }
  else { state.lastBetResult={ amount:amt, won:false, payout:0, at:Date.now() }; toast('خسرت رهانك على نفسك — خسرت '+amt+' ذهب'); logActivity('خسرت رهاناً على نفسك في مبارزة حقيقية −'+amt+' ذهب'); }
  if(sb && bet.betId && (!_betRpc || _betRpc.missing)){ try{ await sb.from('match_bets').update({ status: won?'won':'lost' }).eq('id', bet.betId); }catch(e){} }
  if(Array.isArray(state.betsLocal)){ state.betsLocal.forEach(b=>{ if(b && Math.max(0, Math.round(num(b.at, 0)))===Math.max(0, Math.round(num(bet.at, 0)))) b.settled=true; }); }
  state.pendingBet = null;
}
/* v96 — working self-bet card (the v86 live-battles card took the
   placement button with it, leaving only the settlement logic; the
   v95 playtest found the Arena section was text-only with no usable
   UI). Bet gold on your own next REAL PvP board fight: win = double
   the stake, lose = lose the stake. Placement is open only while
   you are alive in «بطولة خروج المغلوب» (registered this week, not
   eliminated, not champion); settlement still runs on the next real
   PvP fight via the v86 hook in finishPvp + claimMatchBets. */
function selfBetCardHtml(){
  /* v101 — the bet depends on knockout registration, so it is hidden
     with the paused tournament. settleSelfBet / claimMatchBets stay
     alive: a bet placed before the pause still settles on the next
     real PvP fight. */
  if(TOURNAMENT_PAUSED) return '';
  const bet = state.pendingBet;
  const last = state.lastBetResult;
  const t = state.tournament||{};
  const alive = t.week===weekKey() && !t.lost && !t.champion;
  const lastLine = (last && last.at) ? `<p class="muted">${last.won ? 'آخر رهان: ربحت +'+Math.max(0, Math.round(num(last.payout, 0)))+' '+goldIcon()+' (رهان '+Math.max(0, Math.round(num(last.amount, 0)))+' '+goldIcon()+')' : 'آخر رهان: خسرت '+Math.max(0, Math.round(num(last.amount, 0)))+' '+goldIcon()}</p>` : '';
  if(bet){
    const amt = Math.max(0, Math.round(num(bet.amount, 0)));
    return `<div class="card bet-card"><h3>رهانك على نفسك</h3><p>راهنت <b>${amt} ${goldIcon()}</b> على فوزك في قتالك القادم ضد لاعب حقيقي — الفوز = <b>+${amt*2} ${goldIcon()}</b>، الخسارة = تخسر الرهان.</p><p class="muted">يُسوَّى تلقائياً بعد أول مبارزة حقيقية بعد الرهان.</p>${lastLine}</div>`;
  }
  if(!alive){
    const why = (t.week===weekKey() && t.lost) ? 'خرجت من بطولة خروج المغلوب هذا الأسبوع — الرهان يعود الأسبوع القادم.' : (t.week===weekKey() && t.champion) ? 'أنت بطل بطولة خروج المغلوب هذا الأسبوع — الرهان يعود الأسبوع القادم.' : 'سجّل في «بطولة خروج المغلوب» أولاً لتفتح الرهان على نفسك.';
    return `<div class="card bet-card"><h3>رهانات الساحة</h3><p class="muted">${why}</p>${lastLine}</div>`;
  }
  return `<div class="card bet-card"><h3>رهانات الساحة</h3><p>راهن على نفسك في قتالك القادم ضد لاعب حقيقي — الفوز يضاعف رهانك.</p><p class="muted">الرهان متاح وأنت مشارك في بطولة خروج المغلوب.</p><div class="equip-actions">${[50,100,200,500].map(a=>`<button class="btn primary" ${state.gold<a?'disabled':''} onclick="window.__placeBet(${a})">راهن ${a} ${goldIcon()}</button>`).join('')}</div>${lastLine}</div>`;
}
window.__placeBet = async amt=>{
  amt = Math.max(0, Math.round(num(amt, 0)));
  if(!amt) return;
  const t = state.tournament||{};
  if(!(t.week===weekKey() && !t.lost && !t.champion)) return toast('الرهان متاح وأنت مشارك في بطولة خروج المغلوب');
  if(state.pendingBet) return toast('لديك رهان مفتوح بالفعل — انتظر تسويته بعد قتالك القادم');
  if(state.gold<amt) return toast('ذهب غير كافٍ للرهان');
  const bet = { amount:amt, at:Date.now(), betId:'' };
  if(sb && user){
    await saveCloud(); /* server debit reads the snapshot balance */
    const _bp = await nfRpcCall('match_bet_place', { p_amount:amt });
    if(_bp.missing){
      try{ const { data } = await sb.from('match_bets').insert({ bettor_id:user.id, target_elo:Math.max(1000, Math.round(num(state.elo, 1000))), target_level:Math.max(1, Math.round(num(state.level, 1))), amount:amt, status:'open' }).select('id').single(); if(data && data.id) bet.betId=String(data.id); }catch(e){}
    } else if(!_bp.ok) return toast(_bp.error==='insufficient' ? 'ذهب غير كافٍ للرهان' : 'تعذّر وضع الرهان — حاول لاحقاً');
    else bet.betId = String(_bp.bet_id||'');
  }
  state.gold-=amt;
  state.pendingBet = bet;
  state.betsLocal = Array.isArray(state.betsLocal) ? state.betsLocal : [];
  state.betsLocal.push({ amount:amt, at:bet.at, settled:false });
  logActivity('راهن على نفسه '+amt+' ذهب في مبارزة حقيقية');
  await saveCloud(); renderTop(); renderArena();
  toast('راهنت '+amt+' ذهب على نفسك — يُسوَّى بنتيجة قتالك القادم ضد لاعب حقيقي');
};
async function claimMatchBets(){
  /* v42 — تسوية رهانات مفتوحة من جلسة سابقة (نمط claim-on-login):
     الرهان يُسوَّى فقط بنتيجة مباراة حقيقية لاحقة لعبها المراهن
     نفسه (صفوف pvp_matches الخاصة به). لا يُسوَّى أبداً بمباراة غيره. */
  if(!state || !state.pendingBet || !user) return;
  const bet = state.pendingBet;
  const amt = Math.max(0, Math.round(num(bet.amount, 0)));
  if(!amt || !sb) return;
  try{
    const w = await sb.from('pvp_matches').select('winner_id, created_at').eq('winner_id', user.id).order('created_at',{ascending:false}).limit(1);
    const l = await sb.from('pvp_matches').select('winner_id, created_at').eq('loser_id', user.id).order('created_at',{ascending:false}).limit(1);
    const rows = (w.data||[]).concat(l.data||[]);
    if(!rows.length) return;
    rows.sort((a,b)=> new Date(b.created_at)-new Date(a.created_at));
    const m = rows[0];
    if(new Date(m.created_at).getTime() <= Math.max(0, Math.round(num(bet.at, 0)))) return;
    await settleSelfBet(m.winner_id===user.id);
    await saveCloud(); renderTop();
  }catch(e){}
}

/* Faction standings: seeded base (the city lives even while you are away)
   + your own war points added to your faction. */
function factionPoints(){ /* v129.36 tester MED: city standings = sum of district control, same source as maps (no seeded contradiction) */
  const pts = {}; D.factions.forEach(f=>{ pts[f.id]=0; });
  (D.districts||[]).forEach(d=>{ const dp=districtPointsFor(d); D.factions.forEach(f=>{ pts[f.id]+=Math.max(0,Math.round(num(dp[f.id],0))); }); });
  return pts;
}
/* v82 — War screen text cleanup: districts are compact rows. The open
   district id is view-only state (like v81's marketTab): it survives
   re-renders (e.g. after a loader refresh) and resets on reload. */
let warDistrictOpen = null;
window.__toggleWarDistrict = async (id, fromMap) => { const opening = warDistrictOpen!==id; warDistrictOpen = opening ? id : null; if(opening) await refreshDistrictOwnerPower(id); renderCityWar(); if(opening && fromMap){ const el=document.getElementById('district-panel-'+id); if(el && el.scrollIntoView) el.scrollIntoView({behavior:'smooth', block:'center'}); } }; /* v129.33 — living-city tap opens the district panel inside the map card */
/* v125-fix — MEDIUM-2: the watchtower must show the LIVE owner power, not
   the stored district_owners value (which only updates on buy/challenge).
   Same fetch the challenge itself uses, so the displayed chance matches
   the challenge formula exactly. Failures fall back to the stored value. */
async function refreshDistrictOwnerPower(districtId){
  if(hideoutRoomLvl('watch')<1) return;
  const o = (typeof districtOwnersCache!=='undefined' && districtOwnersCache) ? districtOwnersCache[districtId] : null;
  if(!o || !o.owner_id || !sb) return;
  try{
    const { data } = await timedQuery(sb.from('profiles').select('snapshot').eq('id', o.owner_id).maybeSingle(), NET_TIMEOUT_MS, 'district-owner');
    const s = (data && data.snapshot && typeof data.snapshot==='object') ? data.snapshot : null;
    if(s && s.stats){ const p = calcPowerFor(s); if(p>0) districtOwnersCache[districtId].owner_power = p; }
  }catch(e){}
}
/* v129.15 — void glow: the void faction renders with a violet glow on text
   and badges so the secret faction reads as luminous, not flat gray. */
function fGlow(fid, prop){ return fid==='void' ? prop+':0 0 10px #7C6FF0,0 0 26px #7C6FF088;' : ''; }
/* v129.17 (playtest 2026-12-10 #1) — largest-remainder shares: the old
   code floored every faction and handed the WHOLE residual (0-3 points) to
   the LARGEST faction, so tech showed 37% on 1258/3521 = 35.7% (floors
   31/35/32/0 sum 98, residual 2, tech 35+2 = 37, +1.3pp over truth, and the
   bars followed the wrong number). Now the residual is handed out one point
   at a time to the largest fractional remainders (ties: more points first):
   1113/1258/1150/0 -> 31/36/33/0, summing to exactly 100, each within 1pp
   of its true share. No points at all -> all 0. */
function warSharePcts(pts){
  const pp = (pts && typeof pts==='object') ? pts : {};
  const sum = Object.values(pp).reduce((a,b)=>a+Math.max(0, Math.round(num(b,0))),0);
  const rows = D.factions.map(f=>{ const p=Math.max(0, Math.round(num(pp[f.id],0))); return { f, p, raw: sum>0 ? (p/sum)*100 : 0, pct:0 }; });
  if(sum<=0) return rows;
  let used = 0;
  rows.forEach(r=>{ r.pct = Math.floor(r.raw); used += r.pct; });
  const order = rows.map((r,i)=>i).sort((a,b)=>{ const da=rows[a].raw-Math.floor(rows[a].raw), db=rows[b].raw-Math.floor(rows[b].raw); if(db!==da) return db-da; return rows[b].p-rows[a].p; });
  for(let k=0, resid=100-used; k<resid && k<order.length; k++) rows[order[k]].pct += 1;
  return rows;
}
/* v129.31 — «المدينة الحية» (Mina 2026-12-12: exactly like the preview):
   drawn night-city map card, 5 districts as map areas coloured + flagged
   by the controlling faction, Arabic label chips, gold-framed dark navy
   card. Base artwork living-city-map + SVG zone overlays + HTML chips so
   control changes recolour live. Tap a district -> existing district
   actions (expand row below: buy/collect/challenge/owner). */
const LIVING_CITY_ZONES = {
  docks:    { x:25, y:16, poly:'2,4 44,2 40,26 18,34 3,30' },
  plaza:    { x:75, y:19, poly:'56,3 98,3 98,34 70,38 54,24' },
  downtown: { x:50, y:46, poly:'24,36 70,40 78,56 58,66 30,62 18,48' },
  cathedral:{ x:25, y:74, poly:'3,52 30,64 44,78 34,97 4,97' },
  subway:   { x:73, y:81, poly:'58,68 84,58 98,66 98,97 48,97 44,80' },
};
/* v129.33 — Mina: districts live INSIDE the living city map. Tapping a
   district chip/zone opens this panel under the map (controller, owner,
   tax, buy/collect/challenge — all existing logic unchanged); the
   standalone الأحياء card is gone. */
function districtControllerId(d){ const dp=districtPointsFor(d); let best='',bestPts=0; D.factions.forEach(f=>{ if(dp[f.id]>bestPts){bestPts=dp[f.id];best=f.id;} }); return best; } /* v129.53 zero points = no controller */
function districtPanelHtml(d, idx){
  const fColor = { shadow:'#8B5CF6', tech:'#22D3EE', blood:'#E63956', void:'#A5B4FC' };
  const dp = districtPointsFor(d);
  const ctrlId = districtControllerId(d);
  const ctrl = D.factions.find(x=>x.id===ctrlId) || { id:'', name:'لا مسيطر بعد' };
  const mine = !!ctrlId && ctrlId===state.faction;
  /* v129.35 — one language: percentages only (Mina: raw points everywhere confused players) */
  const pctOf = {}; warSharePcts(dp).forEach(r=>{ pctOf[r.f.id]=r.pct; });
  const bars = ['shadow','blood','void','tech'].map(fid=>{ const f=D.factions.find(x=>x.id===fid); return `<div class="district-bar-row"><span class="db-name" style="color:${fColor[f.id]};${fGlow(f.id,'text-shadow')}">${f.name}</span><div class="bar-track district-bar"><i class="bar-fill" style="width:${pctOf[f.id]}%;background:${fColor[f.id]}"></i></div><b class="db-num">${pctOf[f.id]}%</b></div>`; }).join('');
  const sortedPts = Object.entries(dp).sort((a,b)=>b[1]-a[1]);
  const ctrlMargin = sortedPts.length>1 ? sortedPts[0][1]-sortedPts[1][1] : 999;
  const statusPill = !ctrlId ? '<span class="district-pill status">بلا نقاط سيطرة بعد</span>' : ctrlMargin<=50 ? '<span class="district-pill status">مدمرة / متنازع عليها</span>' : (mine ? '<span class="district-pill" style="background:#D4AF3722;color:#D4AF37;border:1px solid #D4AF37">آمنة — فصيلك يسيطر</span>' : '<span class="district-pill" style="background:#6b728022;color:#6b7280;border:1px solid #6b7280">مسيطر عليها</span>');
  const bonusLine = d.bonus ? `<p class="gold">${d.bonus}</p>` : '<p class="muted">لا يوجد تعزيز لهذا الحي بعد.</p>';
  const controlLine = !ctrlId ? 'لا مسيطر على هذا الحي بعد — نقاط الحرب تصنع السيطرة.' : (typeof districtControls==='function' && districtControls(d.id)===state.faction ? 'فصيلك يسيطر على هذه المنطقة — التعزيز مفعّل لك.' : (mine ? 'فصيلك متقدم هنا — التعزيز يُفعَّل عند تأكيد السيطرة من الخادم.' : 'فصيلك لا يسيطر على هذه المنطقة بعد.')); /* v129.53 */
  const targetBanner = isTargetDistrict(d.id) ? '<p class="district-target-banner">الحي المستهدف لفصيلك — نقاط الحرب ×2</p>' : '';
  return `<div class="district-panel" id="district-panel-${d.id}"><div class="district-panel-head"><h4>${d.name}</h4><button type="button" class="btn small" onclick="window.__toggleWarDistrict('${d.id}',true)">إغلاق</button></div><div class="district-pills"><span class="district-pill" style="background:${(fColor[ctrl.id]||'#6b7280')}22;color:${fColor[ctrl.id]||'#6b7280'};border:1px solid ${fColor[ctrl.id]||'#6b7280'};${ctrl.id?fGlow(ctrl.id,'box-shadow'):''}">سيطرة الفصائل: ${!ctrlId?'لا فصيل مسيطر بعد':(mine?'فصيلك':FACTION_ICONS[ctrl.id]+' '+ctrl.name)}</span>${statusPill}</div>${targetBanner}${bonusLine}<p class="muted">الملكية شخصية (المالك يجمع الضريبة) والسيطرة للفصائل بنقاط الحرب — قد يوجد مالك بلا فصيل مسيطر.</p><p class="muted district-share-label">سيطرة الحي${(typeof districtCacheLive!=='undefined'&&districtCacheLive)?'':' — تُحمَّل من الخادم…'}</p>${bars}<p class="${mine?'green':'muted'}">${controlLine}</p>${districtOwnerHtml(d, idx)}</div>`;
}
function livingCityHtml(){
  const fColor = { shadow:'#8B5CF6', tech:'#22D3EE', blood:'#E63956', void:'#A5B4FC' };
  const ready = (!sb || districtCacheReady);
  const zones = D.districts.map(d=>{
    const z = LIVING_CITY_ZONES[d.id]; if(!z) return '';
    const dp = districtPointsFor(d);
    const ctrlId = districtControllerId(d);
    const ctrl = D.factions.find(x=>x.id===ctrlId) || { id:'', name:'لا مسيطر بعد' };
    const c = fColor[ctrl.id]||'#6b7280';
    return `<polygon class="living-zone" data-district="${d.id}" data-faction="${ctrl.id}" points="${z.poly}" fill="${c}" fill-opacity="0.30" stroke="${c}" stroke-opacity="0.9" stroke-width="0.5" onclick="window.__toggleWarDistrict('${d.id}',true)"></polygon>`;
  }).join('');
  const chips = D.districts.map(d=>{
    const z = LIVING_CITY_ZONES[d.id]; if(!z) return '';
    const dp = districtPointsFor(d);
    const ctrlId = districtControllerId(d);
    const ctrl = D.factions.find(x=>x.id===ctrlId) || { id:'', name:'لا مسيطر بعد' };
    const c = fColor[ctrl.id]||'#6b7280';
    const open = warDistrictOpen===d.id;
    /* v129.34 — هالة نصل الملك: نصل نائم في الحي أو نصل الفصيل
       المسيطر محمول — علامة ⚔ متوهجة على شريحة الحي. */
    const bladeRows = ((typeof kingsBladeCache!=='undefined' && kingsBladeCache.rows)||[]);
    const bladeDormant = bladeRows.some(r=> !r.holder_id && r.dormant_district===d.id);
    const bladeHeld = bladeRows.some(r=> r.holder_id && r.faction_id===ctrl.id);
    const bladeHere = bladeDormant; /* v129.49 E-M4 ⚔ only where blade sleeps */
    const ctrlPct = (warSharePcts(dp).find(r=>r.f.id===ctrl.id)||{pct:0}).pct; /* v129.35 */
    const isTarget = isTargetDistrict(d.id); /* v129.44 */
    return `<button type="button" class="living-chip${open?' open':''}${bladeDormant?' blade-aura':''}${isTarget?' target-chip':''}" data-district="${d.id}" data-faction="${ctrl.id}" style="left:${z.x}%;top:${z.y}%;--fc:${c}" onclick="window.__toggleWarDistrict('${d.id}',true)"><span class="living-chip-name">${ctrl.id?FACTION_ICONS[ctrl.id]+' ':''}${d.name}${bladeHere?' <span class="blade-aura-mark">'+ic('swords')+'</span>':''}</span><span class="living-chip-faction">${ctrl.id?(ctrl.name+' · '+ctrlPct+'%'+(ctrl.id===state.faction?' · فصيلك':'')):'لا مسيطر بعد'}${isTarget?' · المستهدف ×2':''}${bladeDormant?' · نصل نائم':''}</span></button>`;
  }).join('');
  const legend = D.factions.map(f=>`<span class="living-legend-item"><i style="background:${fColor[f.id]}"></i>${f.name}</span>`).join('');
  const openIdx = D.districts.findIndex(d=>d.id===warDistrictOpen);
  const panel = (ready && openIdx>=0) ? districtPanelHtml(D.districts[openIdx], openIdx) : '';
  return `<div class="card city-card living-city-card" data-city-part="living"><h3 class="living-city-title">المدينة الحية</h3><p class="living-city-sub">خريطة المدينة • تحكم الفصائل • 5 مناطق</p><div class="living-city-map">${imgTag('living-city-map','living-city-img','المدينة الحية')}<svg class="living-city-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${zones}</svg>${ready?chips:'<p class="living-city-loading muted">جارٍ تحميل السيطرة…</p>'}</div><div class="living-legend">${legend}</div><p class="muted living-city-hint">اضغط حياً على الخريطة لعرض مالكه وأفعاله.</p>${panel}</div>`;
}
function renderWarCity(){ /* v129.25.1 — THREE separate cards (Mina 2026-12-12 screenshot: «كله بطاقة واحدة شكلها وحش… نفصل بطاقات»): السيطرة على المدينة → خريطة الحرب المباشرة → الأحياء, same order/data/actions, no logic change */

  const pts = factionPoints();
  const leader = D.factions.reduce((a,b)=> pts[b.id]>pts[a.id]?b:a, D.factions[0]);
  const fColor = { shadow:'#8B5CF6', tech:'#22D3EE', blood:'#E63956', void:'#A5B4FC' }; /* v129.15 — faction colors remapped (Mina 2026-12-10 19:38): blood was purple #A855F7, shadow was red-pink #E63956, void was flat gray #6b7280; tech stays cyan. Shadow uses the brighter #8B5CF6 (not #C0392B) so bold faction names stay legible on navy. */
  const fIcon = FACTION_ICONS; /* v129.31 — Mina's emblems everywhere */
  const rawPcts = warSharePcts(pts); /* v129.17 — largest-remainder shares (playtest #1) */
  const standings = rawPcts.map(({f, pct})=>{ return `<div class="faction-row"><div class="faction-row-top"><span style="color:${fColor[f.id]};font-weight:900;${fGlow(f.id,'text-shadow')}">${fIcon[f.id]} ${f.name}${f.id===state.faction?' (أنت)':''}</span><span>${pct}%</span></div><div class="bar-track"><i class="bar-fill" style="width:${pct}%;background:${fColor[f.id]}"></i></div></div>`; }).join('');
  /* v32 — district bars exactly like the original (seen in Mina's
     2026-12-01 screenshot): one row per faction — name right, bar middle,
     number left — in the order shadow/blood/void/tech, scaled to 600.
     وسط المدينة values are the original's own (358/240/0/291 — they
     already include her war points, so no +warPoints/10 there); the other
     districts keep deterministic seeded values. */
  /* v54 — war loaders were dead code after the return below (never ran,
     so the live map / leaders / owners stayed in local mode even
     though schema.sql was run and the tables exist). Call them here, on
     every render, as intended — each re-renders only when its data changed. */
  bgLoad(loadDistrictControl, 'districts');
  bgLoad(loadDistrictOwners, 'district-owners');
  bgLoad(loadFactionLeaders, 'leaders');
  bgLoad(loadCouncil, 'council'); /* v129.7 — faction council */
  bgLoad(loadWarTicker, 'war-ticker'); /* v129.29 شريط أخبار الحرب */
  bgLoad(loadRivalry, 'rivalry'); /* v129.29 لوحة العداوة */
  bgLoad(loadKingsBlade, 'kings-blade'); /* v129.30 نصل الملك */
  bgLoad(loadElectionReal, 'election'); /* v89 — real faction-mates as election candidates */
  return `
  ${typeof fridayWarCardHtml==='function'?fridayWarCardHtml():''}
  ${warTickerHtml()}
  <div class="card city-card" data-city-part="control"><h3 class="city-part-title">سيطرة المدينة — ${leader.name} في المقدمة</h3>${(()=>{ /* v54 — the fighting factions, as characters: only factions with real war points, plus your own faction always (so a void player still sees theirs). Void has 0 base points and no war presence for anyone else, so it stays hidden here. */
  const warFactions = D.factions.filter(f=> (pts[f.id]||0)>0 || f.id===state.faction);
  return `<div class="war-factions-row">${warFactions.map(f=>`<div class="war-faction${f.id===state.faction?' mine':''}">${imgTag(f.img,'war-faction-img',f.name)}<span>${f.name}</span>${f.id===state.faction?'<b class="war-faction-you">فصيلك</b>':''}</div>`).join('')}</div>`; })()}${standings}${Math.max(1,Math.round(num(state.level,1)))<5?'<p class="muted">سيطرة المدينة تتغير بنقاط حرب الأحياء: العب عقوداً ومبارزات لترفع فصيلك.</p>':''}</div>
  ${livingCityHtml()}
  ${kingsBladeCardHtml()}
  ${rivalryCardHtml()}
  <div class="card war-declare-card"><p>حربك الشخصية · ساعتان +50% نقاطك · ${targetStackNote()}${warDeclaredActive()?' — معلنة! '+Math.max(1, Math.ceil((state.warDeclaredUntil-Date.now())/60000))+' دقيقة':''}${state.king?' · أنت الملك':' · يعلنها ملك المدينة'}</p>${state.king?`<button class="btn primary" ${warDeclaredActive()?'disabled':''} onclick="window.__declareWar()">${warDeclaredActive()?'الحرب معلنة':'أعلن الحرب'}</button>`:''}</div>
`;
}
/* --- v47 — تبويبات شاشة الحرب: حرب المدينة / حروب العشائر / التحالفات.
   renderWarCity() أعلاه هو جسم حرب المدينة القديم كما هو (يُرجع HTML بدل
   ضبط innerHTML مباشرة)، وrenderCityWar() هي نقطة الدخول التي ترسم شريط
   التبويبات ثم تبويب state.warTab النشط. اللوادر الفرعية (loadDistrictControl
   وغيرها) تستدعي renderCityWar() عند تغيّر بياناتها، فتُعاد رسمة التبويب
   النشط كما هي. --- */
function renderCouncilTab(){ /* v129.34.1 — ONE compact council card (Mina: leader was repeated, positions took huge space): leader row once, blessing chips, 3 compact seat rows, treasury/target/champion/announcements compact below */
  bgLoad(loadCouncil, 'council');
  bgLoad(loadFactionLeaders, 'leaders');
  bgLoad(loadElectionReal, 'election');
  return '<div class="card council-card council-compact"><h3 class="council-card-title">الزعيم والانتخابات</h3>' + electionCardHtml() + '</div>' + councilCardHtml(); /* v129.41 Mina: separate cards */
}
function renderCityWar(){
  /* v129.32 — Mina: two tabs under the الحرب icon: «المدينة» (ticker,
     living city, control, war map, districts, rivalry, blade) and
     «مجلس الفصيل» (leader, positions, treasury, announcements,
     elections). Legacy warTab values migrate to city. */
  if(state) state.warTab = warTabMigrate(state.warTab);
  const tab = state ? state.warTab : 'city';
  const callBanner = (typeof leaderCallBannerHtml==='function') ? leaderCallBannerHtml('city') : '';
  $('#screen-citywar').innerHTML = screenHead('citywar') + hubTabsHtml('citywar', tab) + callBanner + (tab==='council' ? renderCouncilTab() : renderWarCity());
}
window.__setWarTab = t => { state.warTab = warTabMigrate(t); saveSoon(); renderCityWar(); window.scrollTo(0,0); };
window.__declareWar = async ()=>{ if(!state.king) return toast('ملك المدينة فقط يعلن الحرب'); await declareWarCommon(); };
/* --- v42 — انتخابات زعيم الفصيل (أسبوعية). المرشحون: اللاعب نفسه
   (بنقاط حربه الحقيقية) + اللاعبون الحقيقيون من فصيله (v89 — من
   profiles، بنقاط حربهم الحقيقية، بلا حسابات اختبار) + أسماء المدينة
   الأسبوعية ومنافسو الساحة كملء فقط عندما يكون اللاعبون الحقيقيون
   أقل من 4. WEEKLY_SEEDS لا تحمل فصيلاً، فتدخل القرعة كمرشحي مدينة
   وتُرتَّب مع الباقي بنقاط الحرب — أما ARENA_RIVALS فتُصفّى فعلاً
   بفصيل اللاعب. البذور ملء فقط ولا تطرد لاعباً حقيقياً أبداً. --- */
let leaderCache = { week:'', faction:'', leaderName:'', leaderId:null, votes:0, counts:{}, threshold:3, live:false, loaded:false, tableMissing:false }; /* v129.44 election window */
/* v129 (audit C-04) — true once the election RPCs are proven missing (the
   v129 SQL file was not run yet): the election UI and the leader bonus
   stay disabled instead of pretending the rigged vote works. */
let electionRpcMissing = false;
let electionRpcProbed = false;
/* v129 — shared "the RPC does not exist yet" detector for the v129 SQL
   files (Supabase/PostgREST reports a missing function as 42883/PGRST202
   or a 'does not exist' message). Network errors are NOT missing. */
function rpcMissingErr(e){ const m=String((e && e.message)||e||''); const code=String((e&&e.code)||''); return code==='42883'||code==='PGRST202'||/function .* does not exist/i.test(m); } /* v129.49 C-M2 narrow: internal table errors never latch */
/* v129.47 phase-2 RPC migration: narrow RPCs (SQL 30-32) are the ONLY
   write path once they exist; direct table writes remain ONLY as a
   pre-SQL fallback while the RPC is missing (parent runs 29-32, then
   pushes). Returns the RPC jsonb, {missing:true} pre-SQL, or
   {ok:false,error:'rpc_error'} on transport failure. Server RPCs
   credit/debit the snapshot themselves; callers mirror the identical
   base amount locally and saveCloud() overwrites with the same total
   (companion/VIP bonus is local-only, added on top). */
/* v129.47 SQL31 identity: username/faction change ONLY via
   profile_change_identity once it exists (clamp reverts direct saves).
   Flush first so the server snapshot holds the card/free-change the
   RPC consumes. Returns 'ok' | 'missing' (caller applies locally,
   pre-SQL) | 'fail' (toast already shown, apply nothing). */
async function nfChangeIdentity(newName, newFaction){
  if(!sb || !user) return 'missing';
  await saveCloud();
  const r = await nfRpcCall('profile_change_identity', { p_username:newName||null, p_faction:newFaction||null });
  if(r.missing) return 'missing';
  if(r.ok) return 'ok';
  const errs = { name_taken:'هذا الاسم مستخدم — اختر اسماً آخر', cooldown:'غيّرت مؤخراً — انتظر انتهاء فترة الانتظار', no_name_card:'تحتاج بطاقة تغيير اسم من متجر الشحن', no_faction_card:'لا تملك حجر التحول', bad_name:'هذا الاسم غير مقبول', bad_faction:'فصيل غير متاح' };
  toast(errs[r.error] || 'تعذّر التغيير — حاول لاحقاً');
  return 'fail';
}
async function nfRpcCall(name, args){
  if(!sb || !user) return { ok:false, error:'not_signed_in' };
  try{
    const { data, error } = await withTimeout(sb.rpc(name, args||{}), NET_TIMEOUT_MS, 'rpc:'+name);
    if(error) throw error;
    return (data && typeof data==='object') ? data : { ok:false, error:'bad_reply' };
  }catch(e){
    if(rpcMissingErr(e)) return { missing:true };
    console.error('[rpc] '+name+' failed:', e && e.message ? e.message : e);
    return { ok:false, error:'rpc_error' };
  }
}
/* v129.43 — server-authoritative credits (SQL 22-24). nfClaim asks the
   server BEFORE the local grant: nf_credit validates source caps, daily
   caps and claim-key uniqueness and increments the server snapshot; the
   caller then mirrors the identical amounts locally (preview=grant).
   Fallback to local grant ONLY while the RPC is missing (pre-SQL parent
   run); removed next version. Rejection = no grant. */
let nfRpcMissing = false;
async function nfClaim(source, claimKey, gold, shards, scrap, onAlready){
  gold=Math.max(0,Math.round(num(gold,0))); shards=Math.max(0,Math.round(num(shards,0))); scrap=Math.max(0,Math.round(num(scrap,0)));
  /* v129.56.3 (SQL53): a wheel xp/energy prize is 0/0/0 but must still
     hit nf_credit so nf_claims records today's spin server-side;
     skipping it let a direct gold wheel claim land afterwards.
     Other sources keep the zero shortcut (all their prizes are >0). */
  if(gold===0 && shards===0 && scrap===0 && source!=='wheel') return true;
  if(!sb || !user || nfRpcMissing) return true;
  try{
    const { data, error } = await withTimeout(sb.rpc('nf_credit', { p_source:source, p_claim_key:claimKey||null, p_gold:gold, p_shards:shards, p_scrap:scrap }), NET_TIMEOUT_MS, 'nf_credit'); /* v129.49 F-M7 timeout */
    if(error) throw error;
    if(data && data.ok) return true;
    if(data && data.error==='already_claimed'){ if(onAlready){ try{ onAlready(); }catch(e){} } toast('استلمتها من قبل'); }
    else if(data && data.error==='daily_cap') toast('وصلت لحد مكافآت اليوم من هذا المصدر');
    else if(data && data.error==='no_proof') toast(source==='friday_war' ? 'لا إثبات مشاركة هذا الأسبوع — شارك أولاً بمبارزة حقيقية أو نقاط حي هذا الأسبوع ثم استلم' : 'تعذّر التحقق من المكافأة — حاول لاحقاً'); /* v129.56.7 — رسالة واضحة بدل العامة */
    else toast('تعذّر التحقق من المكافأة — حاول لاحقاً');
    return false;
  }catch(e){
    if(rpcMissingErr(e)){ nfRpcMissing = true; return true; }
    toast('تعذّر التحقق من المكافأة — تحقق من الاتصال وحاول لاحقاً');
    return false;
  }
}
/* Fire-and-reconcile variant for synchronous auto-grants (milestones):
   local grant already landed; server rejection rolls it back. */
function nfClaimRollback(source, claimKey, gold, shards, scrap){
  if(!sb || !user || nfRpcMissing) return;
  nfClaim(source, claimKey, gold, shards, scrap).then(ok=>{
    if(ok || !state) return;
    state.gold=Math.max(0,Math.round(num(state.gold,0))-Math.max(0,Math.round(num(gold,0))));
    state.shards=Math.max(0,Math.round(num(state.shards,0))-Math.max(0,Math.round(num(shards,0))));
    state.scrap=Math.max(0,Math.round(num(state.scrap,0))-Math.max(0,Math.round(num(scrap,0))));
    renderTop(); saveCloud();
  }).catch(()=>{});
}
/* v129.43 — buy/sell/enhance validated by nf_item_txn (SQL 23 catalog).
   Returns server data on ok, {fallback:true} pre-SQL, null when blocked. */
async function nfItemTxn(action, itemId){
  if(!sb || !user || nfRpcMissing) return { fallback:true };
  try{
    const { data, error } = await sb.rpc('nf_item_txn', { p_action:action, p_item_id:itemId });
    if(error) throw error;
    if(data && data.ok) return data;
    const errs={ not_owned:'لا تملك هذا العنصر', already_owned:'تملكه بالفعل ✓', insufficient:'رصيد غير كافٍ', level_gate:(action==='enhance'?'وصلت هذه القطعة لحد تطويرها الحالي — ارفع مستواك لفتح الدرجة التالية':'مستواك أقل من المطلوب'), unsellable:'لا يمكن بيعه', not_buyable:'غير موجود', max_enhance:'وصل للحد الأقصى', enhance_rung_cap:'وصلت هذه القطعة لحد تطويرها في سلمها', enhance_level_cap:'ارفع مستواك لفتح درجة التطوير التالية', forge_gate:'رقِّ مصنع الأسلحة لفتح درجة التطوير التالية' };
    toast(errs[data && data.error] || 'تعذّر إتمام العملية — حاول لاحقاً');
    return null;
  }catch(e){
    if(rpcMissingErr(e)){ nfRpcMissing = true; return { fallback:true }; }
    toast('تعذّر إتمام العملية — تحقق من الاتصال وحاول لاحقاً');
    return null;
  }
}
/* v89 — real faction-mates as election candidates, loaded async from
   profiles (same table/pattern as the v86 Arena board). Re-fetched on
   every City War render; re-render only when the candidate set changes
   (same change-guard style as loadFactionLeaders). */
let electionRealCache = [];
let electionRealLoaded = false;
let electionRealLoading = false;
async function loadElectionReal(){ const _done=loaderGate('election'); if(!_done) return; try{ await _loadElectionRealBody(); } finally{ _done(); } }
async function _loadElectionRealBody(){
  if(electionRealLoading) return;
  electionRealLoading = true;
  const before = JSON.stringify(electionRealCache);
  try{
    if(!sb || !user){ electionRealCache = []; electionRealLoaded = true; }
    else {
      const { data } = await timedQuery(sb.from('profiles').select('id, username, faction, level, snapshot').eq('faction',state.faction).limit(500), NET_TIMEOUT_MS, 'election:real'); /* v129.51.1 faction-filtered, no first-100 cutoff */
      const rows = (data||[]).filter(p=> p && p.id!==user.id && p.faction===state.faction && !(cleanStr(p.username,'').indexOf(BOARD_TEST_PREFIX)===0));
      electionRealCache = rows.map(p=>{
        const s=(p.snapshot&&typeof p.snapshot==='object')?p.snapshot:{};
        return { id:p.id, name:cleanStr(p.username,'لاعب'), war:Math.max(0, Math.round(num(s.warPoints, 0))), level:Math.max(1, Math.round(num(p.level, num(s.level, 1)))), avatar:cleanStr(s.avatar, '') }; /* v129.23.2 — leader card avatar */
      }).sort((a,b)=> (b.war - a.war) || String(a.id).localeCompare(String(b.id)));
      electionRealLoaded = true;
    }
  }catch(e){ electionRealCache = []; electionRealLoaded = true; }
  finally{ electionRealLoading = false; }
  if(currentScreen==='citywar' && JSON.stringify(electionRealCache)!==before) scheduleWarRerender();
}
function electionCandidates(){
  const f = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  /* Real players first (v89): me + real faction-mates — seeds can never
     push a real player out of the top 4. */
  const real = [{ name:cleanStr(state.name, 'لاعب'), war:Math.max(0, Math.round(num(state.warPoints, 0))), me:true, id:(user&&user.id)||null, real:true }];
  (electionRealCache||[]).forEach(p=>{ real.push({ name:p.name, war:p.war, me:false, id:p.id||null, real:true, avatar:p.avatar||'' }); });
  const byId = {};
  real.forEach(c=>{ const k=String(c.id||c.name); if(!byId[k] || byId[k].war < c.war) byId[k]=c; });
  const list = Object.values(byId).sort((a,b)=>b.war-a.war); /* v129.47 all faction members votable */
  if(false && list.length < 4){ /* v129.36 tester HIGH: seeds never candidates/leader */
    const seeds = [];
    ARENA_RIVALS.forEach(r=>{ if(r.faction===f.name) seeds.push({ name:r.name, war:Math.max(0, Math.round(num(r.war, 0))), me:false }); });
    WEEKLY_SEEDS.forEach(s=>{ seeds.push({ name:s.name, war:Math.max(0, Math.round(num(s.pts, 0))), me:false }); });
    seeds.sort((a,b)=>b.war-a.war);
    const taken = new Set(list.map(c=>c.name));
    for(const s of seeds){
      if(list.length>=4) break;
      if(taken.has(s.name)) continue;
      taken.add(s.name);
      list.push(s);
    }
  }
  /* v129.56.16 incumbent leader always appears as candidate even if profile query missed him (different faction field / load race) */
  if(typeof leaderCache!=='undefined' && leaderCache.live && leaderCache.leaderName && !list.some(c=>(leaderCache.leaderId && String(c.id)===String(leaderCache.leaderId)) || c.name===leaderCache.leaderName)) list.push({ name:leaderCache.leaderName, war:null, me:false, id:leaderCache.leaderId||null, real:true, incumbent:true });
  return list.sort((a,b)=>(b.war||0)-(a.war||0));
}
function electionLeader(){
  const cands = electionCandidates();
  if(leaderCache.live && leaderCache.leaderName) return { name:leaderCache.leaderName, votes:leaderCache.votes, live:true };
  return { name:'', votes:0, live:false }; /* v129.36 leaderless, never seed */
}
function isPlayerLeader(){
  if(leaderCache && leaderCache.leaderId && user) return String(leaderCache.leaderId)===String(user.id); /* v129.51.1 by id */
  const l = electionLeader();
  return !!l.name && l.name===cleanStr(state.name, 'لاعب');
}
function electionCardHtml(){
  /* v129.23.2 (Mina) — compact leader card: avatar + name + title up
     front, war points + next-election countdown in one line,
     candidates behind «المرشحون» (top candidate visible), actions as
     a compact row, distribute hidden entirely once distributed,
     weekly reward as one small chip. Voting/declare/distribute
     unchanged. */
  const wk = weekKey();
  const cands = electionCandidates();
  const leader = electionLeader();
  const voted = (state.electionVote && state.electionVote.week===wk) ? state.electionVote.candidate : '';
  const amLeader = (typeof isActingLeader==='function'?isActingLeader():isPlayerLeader());
  const bonusDone = state.leaderBonusWeek===wk;
  const f = D.factions.find(x=>x.id===state.faction) || D.factions[0];
  const leaderCand = cands.find(c=>c.name===leader.name) || null;
  const leaderAvatar = (leaderCand && leaderCand.me)
    ? avatarImg((D.avatars||[]).find(a=>a.id===(state.avatar||'av1')))
    : (leaderCand && leaderCand.avatar)
      ? avatarImg((D.avatars||[]).find(a=>a.id===leaderCand.avatar))
      : imgTag(f.img,'leader-card-emblem',f.name);
  const nextMon = (()=>{ const mon=cairoWeekKey(); return Date.parse(mon+'T00:00:00+02:00')+7*864e5; })(); /* v129.49 Cairo Monday */
  const leftMs = Math.max(0, nextMon - Date.now());
  const leftTxt = leftMs>=864e5 ? Math.ceil(leftMs/864e5)+' يوم' : Math.max(1, Math.ceil(leftMs/3600e3))+' ساعة';
  const metaLine = `${leaderCand?'نقاط حرب: '+fmt(leaderCand.war)+' · ':''}النتيجة الاثنين بعد ${leftTxt} · الفائز يحتاج ${Math.max(1,Math.round(num(leaderCache.threshold,1)))} أصوات على الأقل (حسب حجم الفصيل)`; /* v129.44 */
  const candRow = c=>{
    const isLeader = leader.name===c.name;
    const cv = c.id ? Math.max(0, Math.round(num((leaderCache.counts||{})[String(c.id)], 0))) : 0;
    const votesTxt = ' · '+cv+' صوت'; /* v129.47 counts always */ /* v129.44 counts for every candidate */
    const votedMark = voted===c.name ? ' · صوتك' : '';
    const _ageMs=Date.now()-(typeof state.createdAt==='number'?state.createdAt:Date.parse(state.createdAt||'')||0);
    const _tooNew=_ageMs<48*3600e3;
    const btn = (voted && !electionRpcMissing) ? `<button class="btn small" disabled>${voted===c.name?'صوتك لهذا المرشح':'صوّتَّ هذا الأسبوع'}</button>` : (!voted && !electionRpcMissing) ? /* v129.56.4 playtest: rows went inert after voting with no explanation */ (_tooNew?`<button class="btn small" disabled title="التصويت يفتح بعد 48 ساعة من إنشاء الحساب">صوّت (بعد ${Math.max(1,Math.ceil((48*3600e3-_ageMs)/3600e3))} ساعة)</button>`:`<button class="btn small" onclick="window.__voteLeader('${c.id||''}')">صوّت</button>`) : ''; /* v129.52 48h gate visible, button disabled with reason */
    return `<div class="election-row"><span><b>${c.name}</b>${c.me?' (أنت)':''}${(!c.me && c.real)?' · لاعب حقيقي':''}${isLeader?' · الزعيم الحالي':''} — ${c.war==null?'الزعيم الحالي':fmt(c.war)+' نقطة حرب'}${votesTxt}${votedMark}</span>${btn}</div>`;
  };
  const candsHtml = cands.length
    ? candRow(cands[0]) + (cands.length>1 ? `<details class="notices-old"><summary>المرشحون (${cands.length})</summary>${cands.slice(1).map(candRow).join('')}</details>` : '')
    : '';
  const actionsHtml = (amLeader && !electionRpcMissing)
    ? `${(!isPlayerLeader())?'<p class="muted council-note">النائب يتصرّف الآن.</p>':''}<div class="equip-actions leader-actions"><button class="btn small primary" onclick="window.__leaderDeclareWar()">${ic('swords')} أعلن حربك (+50% نقاطك)</button>${bonusDone?'':`<button class="btn small primary" onclick="window.__leaderBonus()">وزّع مكافآت الأسبوع</button>`}<span class="leader-reward-chip">+${previewGold(300,'plain')} ${goldIcon()} و+10 ${SHARD_GEM}/أسبوع${bonusDone?' · تم':''}</span></div>`
    : '';
  return `<div class="council-leader">
  <div class="leader-card-head">
    <div class="leader-card-avatar">${leaderAvatar}</div>
    <div class="leader-card-id">
      <p class="leader-card-name">${leader.name?'<b>'+leader.name+'</b> <span class="title-badge">زعيم فصيلك</span>':'<b>لم يُنتخب زعيم بعد</b>'}</p>
      <p class="muted leader-card-faction">${f.name}${leaderCache.live?' · تصويت مشترك':''}</p>
      <p class="leader-card-meta">${metaLine}</p>
    </div>
  </div>
  ${electionRpcMissing?'<p class="muted">الانتخابات متوقفة مؤقتاً — نظام التصويت الجديد يُفعَّل قريباً.</p>':''}
  ${candsHtml}
  ${voted?'<p class="muted">صوّتَّ هذا الأسبوع — لا يمكن تغيير الصوت، والنتيجة يوم الاثنين.</p>':''}
  ${(!electionRealLoaded && sb && user)?'<p class="muted">جارٍ تحميل المرشحين الحقيقيين…</p>':''}
  ${leaderCache.tableMissing?'<p class="muted">الانتخابات المشتركة غير متاحة حالياً.</p>':''}
  ${actionsHtml}</div>`;
}
async function loadFactionLeaders(){ const _done=loaderGate('leaders'); if(!_done) return; try{ await _loadFactionLeadersBody(); } finally{ _done(); } }
async function _loadFactionLeadersBody(){
  const wk = weekKey();
  leaderCache.week = wk; leaderCache.faction = state.faction;
  /* v42 integrator fix — the patch re-rendered City War unconditionally
     after every load, and renderCityWar() calls this loader on every
     render: with no cloud that recursed synchronously (stack overflow),
     with a live cloud it re-rendered forever. Re-render only when the
     displayed leader state actually changed (same guard style as
     loadDistrictOwners / loadFactionLeaders). */
  const sig = ()=> [leaderCache.week, leaderCache.faction, leaderCache.leaderName||'', leaderCache.votes||0, leaderCache.live, leaderCache.tableMissing, electionRpcMissing, JSON.stringify(leaderCache.counts||{}), leaderCache.threshold||0].join('|');
  const before = sig();
  if(!sb){ leaderCache.live=false; leaderCache.loaded=true; }
  else {
    try{
      /* v129.44 — election_state closes last week's window server-side
         and returns incumbent + running counts; fallback to table read
         until SQL27 runs. */
      let data = null;
      try{
        const { data:es, error:esErr } = await timedQuery(sb.rpc('election_state', { p_faction:state.faction }), NET_TIMEOUT_MS, 'election-state');
        if(!esErr && es && es.ok){ data = { leader_name:es.leader_name, leader_id:es.leader_id, votes:es.leader_votes };
          leaderCache.counts = es.counts || {}; leaderCache.threshold = Math.max(1, Math.round(num(es.threshold, 3))); }
      }catch(e){}
      if(!data){
        const r = await timedQuery(sb.from('faction_leaders').select('*').eq('week_key', wk).eq('faction_id', state.faction).maybeSingle(), NET_TIMEOUT_MS, 'leaders');
        data = r.data;
      }
      if(data && (data.leader_name || data.leader_id)){ leaderCache.leaderName=cleanStr(data.leader_name, ''); leaderCache.leaderId=data.leader_id||null; leaderCache.votes=Math.max(0, Math.round(num(data.votes, 0))); leaderCache.live=true; }
      else { leaderCache.leaderName=''; leaderCache.leaderId=null; leaderCache.votes=0; leaderCache.live=false; }
      /* v129.7 — council deputy takeover needs the leader's last activity:
         profiles.updated_at is written on every saveCloud (line 1321).
         Refreshed at most once per 10 min per leader (loadFactionLeaders
         runs on every City War render); the server RPC faction_can_act
         re-checks live, so a stale read can only show a button the server
         then refuses — never a wrongful grant. */
      if(leaderCache.live && leaderCache.leaderId){
        const luKey = String(leaderCache.leaderId);
        if(leaderCache.leaderUpdatedAtFor!==luKey || Date.now()-(leaderCache.leaderUpdatedAtAt||0) > 10*60*1000){
          try{ const { data:lp } = await timedQuery(sb.from('profiles').select('updated_at').eq('id', leaderCache.leaderId).maybeSingle(), NET_TIMEOUT_MS, 'leader-seen'); if(lp && lp.updated_at){ leaderCache.leaderUpdatedAt = lp.updated_at; leaderCache.leaderUpdatedAtFor = luKey; leaderCache.leaderUpdatedAtAt = Date.now(); } }catch(e2){}
        }
      } else { leaderCache.leaderUpdatedAt = null; }
      leaderCache.loaded=true;
    }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); leaderCache.live=false; leaderCache.loaded=true; leaderCache.tableMissing=true; }
    /* v129 (audit C-04) — probe the election RPCs: if the v129 SQL file
       was not run yet, disable the election UI + leader bonus (see
       electionCardHtml / __leaderBonus) instead of running the rigged
       vote. Probed once per session when live; re-probed while missing
       so the UI re-enables itself once Mina runs the SQL. */
    if(!electionRpcProbed || electionRpcMissing){
      try{ const { error:rpcErr } = await withTimeout(sb.rpc('election_status'), NET_TIMEOUT_MS, 'election:probe'); if(rpcErr && rpcMissingErr(rpcErr)){ electionRpcMissing = true; } else { electionRpcMissing = false; electionRpcProbed = true; } }
      catch(e){ if(rpcMissingErr(e)) electionRpcMissing = true; }
    }
  }
  if(currentScreen==='citywar' && sig()!==before) scheduleWarRerender();
}
window.__voteLeader = async (candId)=>{
  const wk = weekKey();
  if(electionRpcMissing) return toast('الانتخابات متوقفة مؤقتاً — نظام التصويت الجديد يُفعَّل قريباً');
  if(state.electionVote && state.electionVote.week===wk) return toast('صوّت بالفعل هذا الأسبوع — لا يمكن تغيير الصوت');
  const cands = electionCandidates();
  const cand = cands.find(c=>String(c.id||'')===String(candId)) || cands.find(c=>c.name===candId);
  if(!cand) return toast('مرشح غير موجود في هذه الانتخابات');
  const name = cand.name;
  const isMe = !!cand.me;
  /* v89 — voting for a real player stores their profile id as leader_id
     (before: leader_id was set only when voting for yourself). */
  const votedId = isMe ? ((user&&user.id)||null) : (cand.id || null);
  if(!sb) return toast('الانتخابات تحتاج السحابة — تحقق من الاتصال وحاول لاحقاً');
  /* v129 (audit C-04) — the vote is counted server-side (faction_votes +
     cast_faction_vote): one vote per player per week, winner = most votes,
     ties broken by earliest vote. The local vote is recorded ONLY after
     the RPC confirms it — no more last-vote-wins, no fake success. */
  let res;
  try{
    const { data, error } = await sb.rpc('cast_faction_vote', { p_week:wk, p_faction:state.faction, p_candidate:name, p_candidate_id:votedId });
    if(error) throw error;
    res = data;
  }catch(e){
    if(rpcMissingErr(e)){ electionRpcMissing = true; renderCityWar(); return toast('الانتخابات متوقفة مؤقتاً — نظام التصويت الجديد يُفعَّل قريباً'); }
    return toast('تعذّر تسجيل صوتك — حاول لاحقاً');
  }
  if(!res || res.ok!==true){
    if(res && res.error==='already_voted'){
      if(res.voted_for) state.electionVote = { week:wk, candidate:res.voted_for };
      await saveCloud(); renderTop(); renderCityWar();
      return toast('صوّت بالفعل هذا الأسبوع — لا يمكن تغيير الصوت');
    }
    if(res && res.error==='account_too_new') return toast('التصويت يفتح بعد 48 ساعة من إنشاء حسابك — حماية من الحسابات الوهمية');
    if(res && res.error==='level_low') return toast('التصويت يحتاج المستوى 3 على الأقل');
    if(res && res.error==='bad_candidate') return toast('هذا المرشح غير مؤهل بعد (يحتاج مستوى 3 وحساباً عمره 48 ساعة)');
    return toast('تعذّر تسجيل صوتك — حاول لاحقاً');
  }
  state.electionVote = { week:wk, candidate:name };
  if(res.counts) leaderCache.counts = res.counts; /* v129.44 — incumbent unchanged until window closes */
  logActivity('صوّت في انتخابات زعيم الفصيل لـ '+name);
  await saveCloud(); renderTop(); renderCityWar();
  toast('سُجل صوتك لـ '+name+' — النتيجة الاثنين عند إغلاق التصويت');
};
window.__leaderDeclareWar = async ()=>{
  if(electionRpcMissing) return toast('إعلان الحرب متوقف مؤقتاً — نظام التصويت الجديد يُفعَّل قريباً');
  if(!isActingLeader()) return toast('زعيم الفصيل المنتخب (أو النائب المتصرّف) فقط يعلن الحرب');
  await declareWarCommon();
};
window.__leaderBonus = async ()=>{
  const wk = weekKey();
  if(electionRpcMissing) return toast('مكافأة الزعيم متوقفة مؤقتاً — نظام التصويت الجديد يُفعَّل قريباً');
  if(!isActingLeader()) return toast('زعيم الفصيل المنتخب (أو النائب المتصرّف) فقط يوزّع المكافآت');
  if(state.leaderBonusWeek===wk) return toast('وزّعت مكافآت الأسبوع بالفعل');
  /* v129.11 (M-6) — المنح من الخادم فقط: claim_leader_bonus يمنح مرة واحدة
     لكل فصيل في الأسبوع (سجل leader_bonus_claims، الأسبوع من week_key_cairo
     داخل الدالة) ويعيد المبلغ؛ العميل يمنح فقط ما يعيده الـ RPC ولا يمنح
     محلياً أبداً. العلم المحلي تلميح واجهة فقط، يُضبط بعد النجاح. */
  const res = await councilRpc('claim_leader_bonus', { p_faction:state.faction });
  if(!res || res.ok!==true){
    const errs = { already_claimed:'وزّعت مكافآت الأسبوع بالفعل', not_leader:'زعيم الفصيل المنتخب (أو النائب المتصرّف) فقط يوزّع المكافآت', bad_faction:'فصيلك غير مطابق' };
    if(res && res.error==='already_claimed') state.leaderBonusWeek = wk;
    return toast(errs[res && res.error] || 'تعذّر توزيع المكافآت — حاول لاحقاً');
  }
  const gold = Math.max(0, Math.round(num(res.gold, 0)));
  const shards = Math.max(0, Math.round(num(res.shards, 0)));
  state.leaderBonusWeek = wk;
  state.gold+=gold; const leaderBonusAmt=trackGold(gold); const leaderTotal=gold+leaderBonusAmt; state.shards+=shards;
  logActivity('وزّع زعيم الفصيل مكافآت الأسبوع +'+leaderTotal+' ذهب، +'+shards+' '+SHARD_TXT+'');
  await saveCloud(); renderTop(); renderCityWar();
  toast('وزّعت مكافآت الأسبوع: +'+leaderTotal+' ذهب و+'+shards+' شظايا (مكافأة الزعيم)');
};
/* ================= v129.7 — Faction Council (مجلس الفصيل) =================
   Mina APPROVED 2026-12-06 (faction-council-brief.md). The leader gains
   three powers (weekly blessing for the WHOLE faction, a public faction
   treasury, one call per day) and appoints a 4-role council that resets
   every week with the election. NO fake members: seats may stay empty,
   appointees come only from real faction-mates (electionRealCache — the
   same source as election candidates, no test accounts, no seeds).
   All writes go through SECURITY DEFINER RPCs (hidden_files/v129.7-sql/);
   without those 4 SQL files the card degrades honestly (same pattern as
   electionRpcMissing). The King of the City war button (__declareWar)
   is separate and untouched. */
const COUNCIL_BUFF_DEFS = {
  gold: { name:'ذهب العقود +10%', desc:'+10% ذهب كل عقد لكل أعضاء الفصيل هذا الأسبوع' },
  xp: { name:'خبرة +10%', desc:'+10% خبرة لكل أعضاء الفصيل هذا الأسبوع' },
  train: { name:'تدريب −10%', desc:'−10% تكلفة التدريب لكل أعضاء الفصيل هذا الأسبوع' },
  pvp: { name:'ذهب الساحة +5%', desc:'+5% ذهب فوز الساحة لكل أعضاء الفصيل هذا الأسبوع' }
};
const COUNCIL_ROLE_SEATS = [ { role:'نائب', label:'نائب الزعيم', max:1 }, { role:'وزير الحرب', label:'وزير الحرب', max:1 }, { role:'أمين الخزينة', label:'أمين الخزينة', max:1 } ]; /* v129.28 — three appointed seats, مستشار cancelled */
let councilCache = { week:'', faction:'', roles:[], buff:null, buffProposals:[], treasury:{ balance:0 }, log:[], grantProposals:[], myGrants:[], notices:[], warTarget:'', rolesAll:[], rolesAllWeek:'', quests:[], questClaims:[], migrationGold:0, loaded:false, tableMissing:false };
let councilRpcMissing = false;
let councilRpcProbed = false;
let councilLoading = false;
let councilPendingDonations = []; /* v129.56.17 — confirmed donations kept until server log shows them */
function mergePendingDonations(){
  if(!councilPendingDonations.length) return;
  const server = councilCache.log||[];
  councilPendingDonations = councilPendingDonations.filter(pd=>{
    const matches = server.filter(l=>l.kind==='donate' && String(l.actor_id||'')===String(pd.actor_id||'') && Math.round(num(l.amount,0))===pd.amount).length;
    return matches < pd.seq; /* seq = total count incl. this donation */
  });
  councilCache.log = councilPendingDonations.map(pd=>({kind:'donate',amount:pd.amount,actor_id:pd.actor_id,actor_name:pd.actor_name,created_at:new Date(pd.at).toISOString()})).concat(server);
}
let councilTargetLocalAt = 0; /* v129.45.1 — local set time: stale in-flight loadCouncil must not overwrite a just-set target */
let councilTargetPick = ''; /* v129.45.1 — pending select value survives background re-renders */
function councilMissingErr(e){ const m=String((e && e.message)||e||''); return rpcMissingErr(e) || m.indexOf('PGRST205')>=0 || m.indexOf('42P01')>=0; }
function councilSig(){ const c=councilCache; const l0=(c.log||[])[0]||{}; const n0=(c.notices||[])[0]||{}; return [c.week, c.faction, stableSig((c.roles||[]).slice().sort((a,b)=>String(a.role).localeCompare(String(b.role))||String(a.player_id).localeCompare(String(b.player_id)))), c.buff||'', JSON.stringify(c.buffProposals), (c.treasury&&c.treasury.balance)||0, c.log.length, l0.id||l0.created_at||'', c.grantProposals.length, c.myGrants.length, c.notices.length, n0.id||n0.created_at||'', c.warTarget||'', JSON.stringify(c.quests||[]), (c.questClaims||[]).join(','), c.migrationGold||0, c.loaded, c.tableMissing, councilRpcMissing].join('|'); } /* v129.23.2 — newest log/notice identity in the sig: a fresh donation or leader call re-renders even at the fetch cap */
let councilLastFetchAt = 0;   // v129.11 — TTL: لا إعادة جلب في كل رسمة
async function loadCouncil(force){
  if(councilLoading) return;
  const wk = weekKey();
  if(!sb || !user){ councilCache.week=wk; councilCache.faction=state?state.faction:''; councilCache.loaded=true; return; }
  if(!force && councilCache.loaded && Date.now()-councilLastFetchAt < 30000) return; // TTL 30s
  councilLoading = true;
  const fetchStartedAt = Date.now(); /* v129.45.1 */
  const before = councilSig();
  try{
    const f = state.faction;
    /* v129.11 — التسعة متوازية لا متتالية (رحلة واحدة بدل 9)، كل واحد
       بمهلة 8s. allSettled-النمط: فشل استعلام واحد لا يُسقط الثمانية
       الآخرين. */
    const q = (label, builder)=> timedQuery(builder, NET_TIMEOUT_MS, label)
      .then(r=>({ ok:true, data:(r&&r.data!==undefined)?r.data:null, error:(r&&r.error)||null }))
      .catch(e=>({ ok:false, data:null, error:e }));
    const [rolesRes, buffRes, bpRes, trRes, logRes, gpRes, myRes, ntRes, wtRes, fqRes, fcRes, migRes] = await Promise.all([
      q('council:roles',   sb.from('faction_roles').select('*').eq('week_key', wk).eq('faction_id', f)),
      q('council:buff',    sb.from('faction_buffs').select('*').eq('week_key', wk).eq('faction_id', f).maybeSingle()),
      q('council:buffProp',sb.from('faction_buff_proposals').select('*').eq('week_key', wk).eq('faction_id', f)),
      q('council:treasury',sb.from('faction_treasury').select('*').eq('faction_id', f).maybeSingle()),
      q('council:log',     sb.from('faction_treasury_log').select('*').eq('faction_id', f).order('created_at', {ascending:false}).limit(60)), /* v129.23.2 — wider window so top-donor totals mean something; rendering aggregates + caps */
      q('council:grants',  sb.from('faction_grant_proposals').select('*').eq('week_key', wk).eq('faction_id', f).eq('status', 'pending')),
      q('council:myGrants',sb.from('faction_grants').select('*').eq('recipient_id', user.id).eq('claimed', false)),
      q('council:notices', sb.from('faction_notices').select('*').eq('faction_id', f).order('created_at', {ascending:false}).limit(5)),
      q('council:target',  sb.from('faction_war_target').select('*').eq('week_key', wk).eq('faction_id', f).maybeSingle()),
      q('council:fquests', sb.from('faction_quests').select('*').eq('week_key', wk).eq('faction_id', f)),
      q('council:fclaims', sb.from('faction_quest_claims').select('quest_id').eq('week_key', wk).eq('player_id', user.id)),
      q('council:migration', sb.from('faction_migration_log').select('gold_moved').eq('faction_id', f)),
    ]);
    const missing = [rolesRes, buffRes, bpRes, trRes, logRes, gpRes, myRes, ntRes, wtRes].find(r=> r.error && councilMissingErr(r.error));
    if(missing){ councilCache.tableMissing = true; }
    councilCache.week = wk; councilCache.faction = f;
    councilCache.roles = rolesRes.data || [];
    councilCache.buff = (buffRes.data && buffRes.data.buff_key) || null;
    councilCache.buffProposals = bpRes.data || [];
    councilCache.treasury = { balance: Math.max(0, Math.round(num(trRes.data && trRes.data.balance, 0))) };
    councilCache.log = logRes.data || []; mergePendingDonations(); /* v129.56.17 */
    councilCache.grantProposals = gpRes.data || [];
    councilCache.myGrants = myRes.data || [];
    councilCache.notices = ntRes.data || [];
    /* v129.45.1 — a load that started BEFORE a local set carries the old
       row; never let it revert the just-confirmed target (Mina bug:
       success toast, nothing changed). */
    if(councilTargetLocalAt <= fetchStartedAt){
      councilCache.warTarget = (wtRes.data && wtRes.data.district_id) || '';
      councilCache.warTargetChosenAt = (wtRes.data && wtRes.data.chosen_at) || '';
    }
    councilCache.quests = fqRes.data || [];
    councilCache.questClaims = (fcRes.data || []).map(r=>r.quest_id);
    councilCache.migrationGold = (migRes.data || []).reduce((a,r)=>a+Math.max(0, Math.round(num(r.gold_moved, 0))), 0);
    councilCache.loaded = true;
    councilLastFetchAt = Date.now();
  }catch(e){
    if(councilMissingErr(e)){ councilCache.tableMissing = true; }
    councilCache.loaded = true;   // حتى عند الفشل: لا هيكل أبدي — البطاقة تعرض حالتها
  }finally{
    councilLoading = false;       // v129.11 — finally لا after-await: العلم لا يعلق أبداً
  }
  /* v129 pattern — probe the council RPCs: if the v129.7 SQL files were
     not run yet, the card shows an honest note instead of pretending the
     council works. Probed once per session when live; re-probed while
     missing so the UI re-enables itself once Mina runs the SQL. */
  if(!councilRpcProbed || councilRpcMissing){
    try{ const { error:rpcErr } = await withTimeout(sb.rpc('week_key_cairo'), NET_TIMEOUT_MS, 'council:probe'); if(rpcErr && rpcMissingErr(rpcErr)){ councilRpcMissing = true; } else { councilRpcMissing = false; councilRpcProbed = true; } }
    catch(e){ if(rpcMissingErr(e)) councilRpcMissing = true; /* مهلة الشبكة: لا تغيّر شيئاً، يُعاد الفحص لاحقاً */ }
  }
  if(councilSig()!==before){
    if(currentScreen==='citywar') scheduleWarRerender();
    else if(currentScreen==='character' && typeof renderCharacter==='function') renderCharacter(); /* v129.23.2 — leader-call line inside «يومك» */
  }
  /* v129.23.2 — if council data landed after showGame (boot race
     timeout), the unseen-call splash still fires right after open. */
  if(typeof maybeShowLeaderCallSplash==='function') maybeShowLeaderCallSplash();
}
/* v129.7 — this week's roles across ALL factions, for the council badges
   in the leaderboard rows (one small query per week, cached). */
let councilRolesAllLoading = false;
async function loadCouncilRolesAll(){
  if(councilRolesAllLoading) return;
  const wk = weekKey();
  if(!sb || councilCache.rolesAllWeek===wk) return;
  if(councilCache.tableMissing || councilRpcMissing) return;
  councilRolesAllLoading = true;
  try{
    const { data, error } = await timedQuery(sb.from('faction_roles').select('player_id, role, faction_id').eq('week_key', wk), NET_TIMEOUT_MS, 'council:rolesAll');
    if(!error && Array.isArray(data)){ councilCache.rolesAll = data; councilCache.rolesAllWeek = wk; }
  }catch(e){}
  finally{ councilRolesAllLoading = false; }
}
/* v129.7 — the blessing multiplier: one helper, read by the four grant
   chains (contractGoldBase / xpGainFor / trainCost / finishPvp win gold),
   so the card preview and the grant can never disagree. No buff = 1. */
function factionBuffMult(kind){
  try{
    if(typeof councilCache==='undefined' || !councilCache || !councilCache.buff) return 1;
    const b = councilCache.buff;
    if(kind==='gold' && b==='gold') return 1.10;
    if(kind==='xp' && b==='xp') return 1.10;
    if(kind==='train' && b==='train') return 0.90;
    if(kind==='pvp' && b==='pvp') return 1.05;
    return 1;
  }catch(e){ return 1; }
}
function myCouncilRole(){
  try{
    if(typeof user==='undefined' || !user) return '';
    if(typeof councilCache==='undefined' || !councilCache || !Array.isArray(councilCache.roles)) return '';
    const r = councilCache.roles.find(x=> String(x.player_id)===String(user.id));
    return r ? String(r.role||'') : '';
  }catch(e){ return ''; }
}
function councilRoleOf(pid){
  try{
    if(!pid || typeof councilCache==='undefined' || !councilCache || !Array.isArray(councilCache.rolesAll)) return '';
    const r = councilCache.rolesAll.find(x=> String(x.player_id)===String(pid));
    return r ? String(r.role||'') : '';
  }catch(e){ return ''; }
}
function councilRoleBadge(role){
  if(!role) return '';
  return '<span class="title-badge">'+(role==='نائب'?'نائب الزعيم':role)+'</span>';
}
/* v129.7 — the leader is inactive after 3 FULL days without a cloud save
   (profiles.updated_at, written on every saveCloud). NULL / no leader /
   unparseable timestamp = NOT proven inactive (safe: no takeover). The
   takeover grants powers only — it never changes faction_leaders or the
   crown; the server RPC faction_can_act re-checks live. */
function leaderInactive(){
  try{
    if(typeof leaderCache==='undefined' || !leaderCache || !leaderCache.live || !leaderCache.leaderUpdatedAt) return false;
    const t = new Date(leaderCache.leaderUpdatedAt).getTime();
    if(!t || isNaN(t)) return false;
    return Date.now() - t >= 3*864e5;
  }catch(e){ return false; }
}
function isActingLeader(){
  try{
    if(typeof isPlayerLeader==='function' && isPlayerLeader()) return true;
    return myCouncilRole()==='نائب' && leaderInactive();
  }catch(e){ return false; }
}
/* v129.7 — where a PvP win's 15 district points go: the war commander's
   weekly target, or downtown when none was chosen. Contracts (plaza)
   and raids (docks) keep their own districts by design. */
function pvpWinDistrict(){
  try{
    if(typeof councilCache!=='undefined' && councilCache && councilCache.warTarget) return councilCache.warTarget;
    return 'downtown';
  }catch(e){ return 'downtown'; }
}
function warCommanderPowerMult(){
  try{ return myCouncilRole()==='وزير الحرب' ? 1.10 : 1; }catch(e){ return 1; }
}
/* v129.23.2 — faction colors (same v129.15 remap as renderWarCity) for
   the leader-call banner. */
const FACTION_COLORS = { shadow:'#8B5CF6', tech:'#22D3EE', blood:'#E63956', void:'#A5B4FC' };
/* v129.23.2 (Mina) — treasury aggregation: «Meno تبرع بـ 500» repeated
   9+ times made an endless list. Donations group by player (total +
   count) for a top-donors list; latest movements cap at a few lines
   with consecutive repeats merged. Pure helpers — harness-tested. */
function aggregateDonations(log){
  const by = new Map();
  (Array.isArray(log)?log:[]).forEach(l=>{
    if(!l || l.kind!=='donate') return;
    const amt = Math.max(0, Math.round(num(l.amount,0))); if(!amt) return;
    const key = String(l.actor_id || cleanStr(l.actor_name,'لاعب'));
    const cur = by.get(key) || { name:cleanStr(l.actor_name,'لاعب'), actorId:l.actor_id||null, total:0, count:0 }; /* v129.38 keep id for name resolution */
    cur.total += amt; cur.count += 1; by.set(key, cur);
  });
  return Array.from(by.values()).sort((a,b)=> b.total-a.total || b.count-a.count);
}
function latestMovements(log, cap){
  const out = [];
  const rows = Array.isArray(log)?log:[];
  const max = Math.max(1, Math.round(num(cap,3))||3);
  for(const l of rows){
    if(!l) continue;
    const amt = Math.max(0, Math.round(num(l.amount,0))); if(!amt) continue;
    const kind = l.kind==='donate' ? 'donate' : 'grant';
    const name = cleanStr(l.actor_name,'لاعب');
    const last = out[out.length-1];
    if(last && last.kind===kind && last.name===name && String(last.actorId||'')===String(l.actor_id||'')){
      last.total += amt; last.count += 1;
    } else {
      if(out.length >= max) break;
      out.push({ kind, name, actorId:l.actor_id||null, total:amt, count:1, note:cleanStr(l.note,'') });
    }
  }
  return out;
}
/* v129.23.2 (Mina) — leader call as a faction banner, not chat: the
   newest notice of MY faction, younger than 24h, not dismissed by me.
   A new call has a new key, so it reappears after a dismissal. */
function leaderCallKey(n){ return n ? String(n.id || ((n.created_at||'')+'|'+(n.author_id||'')+'|'+(n.text||''))) : ''; }
function activeLeaderCall(now){
  try{
    if(!state || !state.faction || typeof councilCache==='undefined' || !councilCache) return null;
    const t = typeof now==='number' ? now : Date.now();
    const rows = (councilCache.notices||[]).filter(n=> n && (!n.faction_id || n.faction_id===state.faction));
    if(!rows.length) return null;
    const n = rows[0]; /* newest first — server orders created_at desc */
    const created = n.created_at ? new Date(n.created_at).getTime() : NaN;
    if(!created || isNaN(created)) return null; /* no timestamp = freshness unprovable */
    if(t - created >= 24*3600*1000 || created - t > 3600*1000) return null; /* expired (or clock-skewed future) */
    if(state.leaderCallDismissed && state.leaderCallDismissed===leaderCallKey(n)) return null;
    return n;
  }catch(e){ return null; }
}
function leaderCallBannerHtml(place){
  const n = activeLeaderCall(); if(!n) return '';
  const war = n.kind==='war';
  const color = war ? '#E63956' : (FACTION_COLORS[state.faction] || '#D4AF37');
  const created = new Date(n.created_at).getTime();
  const leftH = Math.max(1, Math.ceil((created + 24*3600*1000 - Date.now())/3600000));
  const f = (D.factions||[]).find(x=>x.id===state.faction);
  const mine = !!(typeof user!=='undefined' && user && n.author_id && String(n.author_id)===String(user.id));
  const emblem = mine ? avatarImg((D.avatars||[]).find(a=>a.id===(state.avatar||'av1'))) : (f ? imgTag(f.img,'leader-call-emblem',f.name) : ic('crown'));
  const key = leaderCallKey(n).replace(/'/g,'');
  return `<div class="leader-call-banner${war?' war':''}${place==='day'?' mini':''}" style="border-color:${color};background:linear-gradient(135deg,#3A1020,#16233F)">
    <div class="leader-call-emblem-wrap">${emblem}</div>
    <div class="leader-call-body"><p class="leader-call-head">${war?ic('swords')+' نداء حرب':'نداء الزعيم'} — <b>${cleanStr(n.author_name,'لاعب')}</b> <small class="muted">متبقي ${leftH} ساعة</small></p>
    <p class="leader-call-text">${cleanStr(n.text,'')}</p></div>
    <button class="leader-call-dismiss" aria-label="إخفاء النداء" onclick="window.__dismissLeaderCall('${key}')">×</button>
  </div>`;
}
window.__dismissLeaderCall = (key)=>{
  if(!state) return;
  state.leaderCallDismissed = String(key||'');
  saveSoon();
  if(currentScreen==='citywar') renderCityWar();
  else if(currentScreen==='character') renderCharacter();
};
/* v129.23.2 (Mina 15:34) — «شعار يظهر للاعب أول ما يفتح ويشوفها
   ويختفي أو هو يقفلها»: an unseen leader call splashes as a prominent
   faction card the moment the game opens. Manual close only (he must
   definitely read it); closing marks it seen so it never re-splashes,
   a NEW call splashes again. The المدينة/يومك strip stays as the
   secondary reminder until dismissed/expired. */
let leaderCallSplashArmed = false;
let leaderCallSplashKey = '';
function leaderCallSplashHtml(n){
  const war = n.kind==='war';
  const color = war ? '#E63956' : (FACTION_COLORS[state.faction] || '#D4AF37');
  const created = new Date(n.created_at).getTime();
  const leftH = Math.max(1, Math.ceil((created + 24*3600*1000 - Date.now())/3600000));
  const f = (D.factions||[]).find(x=>x.id===state.faction);
  const emblem = f ? imgTag(f.img,'leader-call-splash-emblem',f.name) : ic('crown');
  const key = leaderCallKey(n).replace(/'/g,'');
  return `<div class="leader-call-splash${war?' war':''}" style="border-color:${color};background:linear-gradient(160deg,${color}40,${color}14)">
    <div class="leader-call-splash-emblem-wrap">${emblem}</div>
    <h3 class="leader-call-splash-title">${war?ic('swords')+' نداء حرب':'نداء الزعيم'}</h3>
    <p class="leader-call-splash-author"><b>${cleanStr(n.author_name,'لاعب')}</b>${f?' · '+f.name:''} <small class="muted">متبقي ${leftH} ساعة</small></p>
    <p class="leader-call-splash-text">${cleanStr(n.text,'')}</p>
    <button class="btn primary leader-call-splash-close" onclick="window.__closeLeaderCallSplash('${key}')">حسناً، فهمت</button>
  </div>`;
}
function maybeShowLeaderCallSplash(){
  try{
    if(!leaderCallSplashArmed) return false;
    const n = activeLeaderCall(); if(!n) return false;
    const key = leaderCallKey(n);
    if(state.leaderCallSeen===key || leaderCallSplashKey===key) return false;
    if(typeof user!=='undefined' && user && n.author_id && String(n.author_id)===String(user.id)) return false; /* my own call never splashes me */
    const m = byId('modal');
    if(m && !m.classList.contains('hidden')) return false; /* never stomp an open modal */
    leaderCallSplashKey = key;
    showModal(leaderCallSplashHtml(n));
    const mc = byId('modal-close');
    if(mc){ mc.onclick = ()=>window.__closeLeaderCallSplash(key); if(mc.style) mc.style.display='none'; } /* splash has its own clear close button — no double buttons */
    return true;
  }catch(e){ return false; }
}
window.__closeLeaderCallSplash = (key)=>{
  if(state){ state.leaderCallSeen = String(key||''); saveSoon(); }
  const m = byId('modal'); if(m) m.classList.add('hidden');
  const mc = byId('modal-close');
  if(mc){ mc.onclick = ()=>{ const mm = byId('modal'); if(mm) mm.classList.add('hidden'); }; if(mc.style) mc.style.display=''; }
  if(currentScreen==='character') renderCharacter();
  else if(currentScreen==='citywar') renderCityWar();
  /* v129.24.1 — modal queue: frost splash takes its turn after the call. */
  if(typeof maybeShowFrostSplash==='function') maybeShowFrostSplash();
};
function councilCardHtml(){
  const leader = electionLeader();
  /* v129.34.1 — sections inside the ONE council card; no repeated
     «مجلس الفصيل» heading and no repeated leader line (the leader row
     above is the single mention). */
  if(councilCache.tableMissing || councilRpcMissing){
    return '<p class="muted council-note">المجلس غير متاح حالياً — نظام المجلس يُفعَّل قريباً.</p>';
  }
  const retryBtn = '<button class="btn small" onclick="window.__retryCouncil()">حاول مجدداً</button>';
  if(!councilCache.loaded){
    return '<p class="muted council-note">جارٍ تحميل المجلس… إن طال الانتظار فالاتصال بطيء — '+retryBtn+'</p>';
  }
  if(!leaderCache.loaded){
    return councilCardHtmlLoaded();
  }
  if(!leaderCache.live || !leader.name){
    return councilCardHtmlLoaded(); /* v129.47 leaderless council visible */
  }
  return councilCardHtmlLoaded();
}
window.__retryCouncil = ()=>{ councilLastFetchAt = 0; loadCouncil(true); renderCityWar(); };
function councilCardHtmlLoaded(){
  const wk = weekKey();
  const acting = (typeof isActingLeader==='function'?isActingLeader():false);
  const canAct = acting && !councilRpcMissing && !councilCache.tableMissing;
  const myRole = myCouncilRole();
  /* --- blessing: ONE compact row of 4 small chips (v129.34.1).
     Leader picks, seat holders propose, everyone else sees the active
     chip only. --- */
  const buff = councilCache.buff;
  const buffChips = Object.keys(COUNCIL_BUFF_DEFS).map(k=>{
    const active = buff===k;
    if(canAct) return `<button class="council-chip${active?' on':''}" onclick="window.__councilChooseBuff('${k}')">${COUNCIL_BUFF_DEFS[k].name}</button>`;
    if(myRole && !councilRpcMissing) return `<button class="council-chip${active?' on':''}" title="اقترح على الزعيم" onclick="window.__councilProposeBuff('${k}')">${COUNCIL_BUFF_DEFS[k].name}</button>`;
    return active ? `<span class="council-chip on">${COUNCIL_BUFF_DEFS[k].name}</span>` : '';
  }).join('');
  const buffHtml = `<div class="council-row"><span class="council-sec">بركة الزعيم</span><span class="council-chips">${buffChips || '<span class="muted">لم تُختر بعد — الزعيم فقط يختار البركة</span>'}</span></div>`;
  const proposalsHtml = (councilCache.buffProposals||[]).length ? (councilCache.buffProposals||[]).map(p=>`<p class="muted council-note">اقتراح: ${cleanStr(p.proposer_name,'عضو مجلس')} — ${COUNCIL_BUFF_DEFS[p.buff_key]?COUNCIL_BUFF_DEFS[p.buff_key].name:p.buff_key}</p>`).join('') : '';
  /* --- seats: real faction-mates only (me + electionRealCache), never
     seeds, never test accounts; the leader can never hold a role. --- */
  const members = [{ name:cleanStr(state.name,'لاعب'), id:(user&&user.id)||null, me:true }].concat((electionRealCache||[]).map(p=>({ name:p.name, id:p.id, me:false })));
  const seenIds = new Set();
  const memberList = members.filter(m=> m.id && !seenIds.has(String(m.id)) && seenIds.add(String(m.id)));
  /* v129.34.1 — 3 compact seat rows: position + holder/«مقعد فارغ» +
     small inline appoint/remove controls (was a big block per seat). */
  const seatsHtml = COUNCIL_ROLE_SEATS.map(seat=>{
    const holders = (councilCache.roles||[]).filter(r=> r.role===seat.role);
    let out = '';
    for(let i=0;i<seat.max;i++){
      const h = holders[i];
      if(h){
        out += `<div class="council-seat-row"><span class="council-seat-label">${seat.label||seat.role}</span><span class="council-seat-holder"><b>${cleanStr(h.player_name,'لاعب')}</b>${String(h.player_id)===String(user&&user.id)?' (أنت)':''}</span>${canAct?`<button class="btn small council-mini-btn" onclick="window.__councilRemoveRole('${h.player_id}')">أزِل</button>`:''}</div>`;
      } else {
        const opts = memberList.filter(m=> String(m.id)!==String(leaderCache.leaderId||'') && !((councilCache.roles||[]).some(r=> String(r.player_id)===String(m.id)))).map(m=>`<option value="${m.id}">${m.name}${m.me?' (أنت)':''}</option>`).join('');
        out += `<div class="council-seat-row"><span class="council-seat-label">${seat.label||seat.role}</span><span class="muted council-seat-holder">مقعد فارغ</span>${canAct && opts ? `<select class="council-pick" id="council-pick-${seat.role}">${opts}</select><button class="btn small council-mini-btn" onclick="window.__councilAppoint('${seat.role}')">عيّن</button>` : ''}</div>`;
      }
    }
    return out;
  }).join('');
  /* --- treasury --- */
  const bal = (councilCache.treasury && councilCache.treasury.balance) || 0;
  /* v129.23.2 — aggregated treasury: top donors (grouped totals) +
     latest 3 movements (consecutive repeats merged). The raw log is
     never rendered line-by-line again (Mina's 9× «تبرع بـ 500»). */
  const nameById = {}; memberList.forEach(m=>{ if(m.id) nameById[String(m.id)]=m.name; });
  if(leaderCache.leaderId && leaderCache.leaderName) nameById[String(leaderCache.leaderId)]=leaderCache.leaderName;
  const resolveName = (name,id)=> (name && name!=='لاعب') ? name : (nameById[String(id||'')] || 'عضو الفصيل'); /* v129.38 — migration rows have empty actor_name */
  const topDonors = aggregateDonations(councilCache.log).slice(0,5).map(d=>({ ...d, name:resolveName(d.name,d.actorId) }));
  const donorsHtml = topDonors.length ? `<p class="treasury-sub">أكبر المتبرعين</p>` + topDonors.map((d,i)=>`<div class="council-mini-row donor-row"><span><b>${i+1}. ${d.name}</b>${d.count>1?' <small class="muted">('+d.count+' تبرعات)</small>':''}</span><b>${fmt(d.total)} ${goldIcon()}</b></div>`).join('') : '';
  /* v129.44 — Mina: recent-movements duplicated top donors — removed, top donors only. */
  const logHtml = donorsHtml || '<p class="muted council-note">لا تبرعات بعد.</p>';
  const grantOpts = memberList.map(m=>`<option value="${m.id}">${m.name}${m.me?' (أنت)':''}</option>`).join('');
  const grantForm = ((myRole==='أمين الخزينة'||canAct) && !councilRpcMissing) ? `<div class="council-form-row"><select class="council-pick" id="council-grant-recipient">${grantOpts}</select><input id="council-grant-amount" type="number" min="1" max="500" placeholder="حتى 500"><input id="council-grant-note" placeholder="ملاحظة (اختياري)"><button class="btn small primary council-mini-btn" onclick="window.__councilGrantDirect()">اصرف منحة من الصندوق</button></div><p class="muted council-note">حتى 500/عضو/أسبوع — الزعيم يصرف مباشرة من صندوق الفصيل.</p>` : '';
  const pendingHtml = canAct ? (councilCache.grantProposals||[]).map(p=>`<div class="council-mini-row"><span>${cleanStr(p.proposer_name,'أمين الخزينة')} يقترح منحة <b>${Math.max(0, Math.round(num(p.amount,0)))} ${goldIcon()}</b> إلى <b>${cleanStr(p.recipient_name,'لاعب')}</b>${p.note?' — '+cleanStr(p.note,''):''}</span><span class="council-row-btns"><button class="btn small primary council-mini-btn" onclick="window.__councilDecideGrant('${p.id}',true)">موافقة</button><button class="btn small council-mini-btn" onclick="window.__councilDecideGrant('${p.id}',false)">رفض</button></span></div>`).join('') : '';
  const myGrantsHtml = (councilCache.myGrants||[]).map(g=>`<div class="council-mini-row"><span>منحة فصيل: <b>+${Math.max(0, Math.round(num(g.amount,0)))} ${goldIcon()}</b>${g.note?' — '+cleanStr(g.note,''):''}</span><button class="btn small primary council-mini-btn" onclick="window.__councilClaimGrant('${g.id}')">استلم</button></div>`).join('');
  const deputyHtml = (myRole==='نائب') ? `<div class="council-row"><span class="council-sec">مكافأة النائب</span><button class="btn small primary council-mini-btn" onclick="window.__councilClaimDeputy()"${state.deputyRewardWeek===wk?' disabled':''}>استلم (+${previewGold(150,'plain')} ${goldIcon()} و+5 ${SHARD_GEM})${state.deputyRewardWeek===wk?' · تم الاستلام':''}</button></div>` : '';
  /* --- war target: one compact row --- */
  const targetName = councilCache.warTarget ? districtNameById(councilCache.warTarget) : 'لم يُحدد بعد';
  const targetHtml = `<div class="council-row"><span class="council-sec">الحي المستهدف</span><b class="council-row-val">${targetName}</b>` + (((canAct || myRole==='وزير الحرب') && !councilRpcMissing) ? `<select class="council-pick" id="council-target-district" onchange="window.__councilTargetPick(this.value)">${D.districts.map(d=>`<option value="${d.id}"${((typeof councilTargetPick!=='undefined'&&councilTargetPick)||councilCache.warTarget)===d.id?' selected':''}>${d.name}</option>`).join('')}</select><button class="btn small council-mini-btn" onclick="window.__councilSetTarget()">حدّد</button>` : '') + `</div><p class="council-note target-bonus-line">${councilCache.warTarget ? 'نقاط الحرب في هذا الحي ×2 — ' + targetStackNote() + ' ويتضاعف مع يوم الحرب.' : ((canAct||myRole==='وزير الحرب')?'حدّد حياً لتفعيل نقاط حرب ×2 فيه.':'لم يُحدَّد حي مستهدف بعد — الزعيم أو وزير الحرب فقط يحدّده.')} تغيير واحد/يوم.</p>`;
  /* --- notices --- */
  /* v129.23.2 — no chat-like announcement list: latest call only, the
     previous two collapsed. The live call itself is the banner at the
     top of المدينة + inside «يومك». */
  const noticeRows = councilCache.notices||[];
  const noticeLine = n=>{ const ageH=Math.max(0,Math.floor((Date.now()-new Date(n.created_at||Date.now()).getTime())/3600e3)); const age=ageH<1?'الآن':ageH<24?'قبل '+ageH+' ساعة':ageH<48?'أمس':'قبل '+Math.floor(ageH/24)+' يوم'; const mine=!!(user&&n.author_id&&String(n.author_id)===String(user.id)); return `<p class="council-note">• <b>${n.kind==='war'?'نداء حرب':'نداء الزعيم'}</b> — ${cleanStr(n.author_name,'لاعب')}${mine?' <span class="badge">إعلانك</span>':''} <small class="muted">${age}</small>: ${cleanStr(n.text,'')}</p>`; };
  const noticesHtml = noticeRows.length
    ? noticeLine(noticeRows[0]) + (noticeRows.length>1 ? `<details class="notices-old"><summary>إعلانات سابقة (${Math.min(2, noticeRows.length-1)})</summary>${noticeRows.slice(1,3).map(noticeLine).join('')}</details>` : '')
    : '<p class="muted council-note">لا إعلانات بعد.</p>';
  const canPostLeader = canAct || myRole==='نائب';
  const canPostWar = canAct || myRole==='وزير الحرب';
  const postHtml = (!councilRpcMissing && (canPostLeader || canPostWar)) ? `<div class="council-form-row notice-composer"><input id="council-notice-text" placeholder="اكتب نداء الفصيل…" maxlength="280">${canPostLeader?`<button class="btn small council-mini-btn" onclick="window.__councilPostNotice('leader')">نداء الزعيم</button>`:''}${canPostWar?`<button class="btn small council-mini-btn" onclick="window.__councilPostNotice('war')">نداء حرب</button>`:''}</div><p class="muted council-note">24 ساعة · واحد/يوم.</p>` : '';
  /* v129.34.1 — compact sections under the single leader row above;
     no «مجلس الفصيل» heading, no second leader line. */
  const donateBtn = amt=>`<button class="btn small council-mini-btn" ${Math.round(num(state.gold,0))<amt?'disabled':''} onclick="window.__councilDonate(${amt})">تبرع ${amt}</button>`;
  return `<div class="card council-card"><h3 class="council-card-title">بركة الزعيم</h3>${buffHtml.replace('<span class="council-sec">بركة الزعيم</span>','')}${proposalsHtml}</div>
  <div class="card council-card"><h3 class="council-card-title">المناصب</h3><p class="muted council-note">النائب يتصرّف بعد غياب الزعيم 3 أيام · وزير الحرب: الحي المستهدف ونداء الحرب و+10% قوة تحدي الحي · أمين الخزينة يقترح المنح.</p>${seatsHtml}${deputyHtml}</div>
  <div class="card council-card"><h3 class="council-card-title">صندوق الفصيل</h3><div class="council-row council-treasury-row"><b class="council-balance">${fmt(bal)} ${goldIcon()}</b>${donateBtn(100)}${donateBtn(500)}</div>
  ${logHtml}${grantForm}${pendingHtml}${myGrantsHtml}</div>
  <div class="card council-card"><h3 class="council-card-title">الحي المستهدف وبطل الفصيل</h3>${targetHtml}${factionChampionHtml()}</div>
  <div class="card council-card"><h3 class="council-card-title">إعلانات الفصيل</h3>${noticesHtml}${postHtml}</div>`;
}
async function councilRpc(name, args){
  if(!sb) return { ok:false, error:'no_cloud' };
  try{
    const { data, error } = await withTimeout(sb.rpc(name, args||{}), NET_TIMEOUT_MS, 'rpc:'+name);
    if(error) throw error;
    return data || { ok:false, error:'empty' };
  }catch(e){
    if(rpcMissingErr(e)){ councilRpcMissing = true; renderCityWar(); return { ok:false, error:'rpc_missing' }; }
    return { ok:false, error:String((e&&e.message)||e||'rpc_error') };
  }
}
window.__councilChooseBuff = async (key)=>{
  if(!isActingLeader()) return toast('زعيم الفصيل (أو النائب المتصرّف) فقط يختار البركة');
  if(!COUNCIL_BUFF_DEFS[key]) return;
  const res = await councilRpc('council_choose_buff', { p_week:weekKey(), p_faction:state.faction, p_buff_key:key });
  if(!res || res.ok!==true) return toast(res && res.error==='rpc_missing' ? 'المجلس غير متاح حالياً — نظام المجلس يُفعَّل قريباً' : 'تعذّر اختيار البركة — حاول لاحقاً');
  await loadCouncil(true); renderTop(); renderCityWar();
  toast('اختار الزعيم بركة: '+COUNCIL_BUFF_DEFS[key].name);
};
window.__councilProposeBuff = async (key)=>{
  if(!myCouncilRole()) return toast('أصحاب مناصب المجلس فقط يقترحون البركة');
  if(!COUNCIL_BUFF_DEFS[key]) return;
  const res = await councilRpc('council_propose_buff', { p_week:weekKey(), p_faction:state.faction, p_buff_key:key });
  if(!res || res.ok!==true) return toast('تعذّر إرسال الاقتراح — حاول لاحقاً');
  await loadCouncil(true); renderCityWar(); toast('أرسلت اقتراحك للزعيم: '+COUNCIL_BUFF_DEFS[key].name);
};
window.__councilAppoint = async (role)=>{
  if(!isActingLeader()) return toast('زعيم الفصيل (أو النائب المتصرّف) فقط يعيّن المجلس');
  const sel = document.getElementById('council-pick-'+role);
  const pid = sel && sel.value;
  if(!pid) return toast('اختر لاعباً أولاً');
  const res = await councilRpc('council_appoint_role', { p_week:weekKey(), p_faction:state.faction, p_player_id:pid, p_role:role });
  if(!res || res.ok!==true){
    const errs = { already_has_role:'هذا اللاعب يشغل دوراً بالفعل', seat_full:'المقعد ممتلئ', is_leader:'الزعيم لا يحمل دوراً في المجلس', self_deputy:'لا يمكنك تعيين نفسك نائباً', wrong_faction:'هذا اللاعب ليس من فصيلك', not_member:'لاعب غير موجود', not_leader:'زعيم الفصيل فقط يعيّن المجلس' };
    return toast(errs[res && res.error] || 'تعذّر التعيين — حاول لاحقاً');
  }
  await loadCouncil(true); renderCityWar(); toast('عيّنت '+cleanStr(res.player_name,'لاعباً')+' — '+role);
};
window.__councilRemoveRole = async (pid)=>{
  if(!isActingLeader()) return toast('زعيم الفصيل (أو النائب المتصرّف) فقط يزيل التعيين');
  const res = await councilRpc('council_remove_role', { p_week:weekKey(), p_faction:state.faction, p_player_id:pid });
  if(!res || res.ok!==true) return toast('تعذّر الإزالة — حاول لاحقاً');
  await loadCouncil(true); renderCityWar(); toast('أزيل الدور');
};
window.__councilDonate = async (amount)=>{
  amount = Math.max(0, Math.round(num(amount, 0))); if(!amount) return;
  if(state.gold < amount) return toast('ذهب غير كافٍ');
  /* v129.11 (HIGH-1) — الخادم يخصم الذهب من لقطة المتبرع ذرياً (ملف SQL 01)
     ويرفض بـ insufficient_gold إن كان أقل؛ العميل لا يخصم محلياً إلا بعد
     نجاح الـ RPC، ولا يضبط state من gold_after أبداً (قد تكون لقطة
     الخادم أقدم من state في الذاكرة). */
  const res = await councilRpc('council_donate', { p_faction:state.faction, p_amount:amount });
  if(!res || res.ok!==true){
    if(res && res.error==='rpc_missing') return toast('المجلس غير متاح حالياً — نظام المجلس يُفعَّل قريباً');
    if(res && res.error==='insufficient_gold') return toast('ذهبك في السحابة أقل من المبلغ — احفظ تقدّمك ثم أعد المحاولة');
    return toast('تعذّر التبرع — حاول لاحقاً');
  }
  /* v129.7 — the gold leaves MY balance only after the server confirms
     the donation (same discipline as the vote: no local success before
     the server says ok). */
  state.gold = Math.max(0, Math.round(num(state.gold, 0))) - amount;
  state.fundDonateDay = todayStr(); /* v129.28 — يومك «تبرع الصندوق» */
  deedBump('donations', amount); /* v129.30 — لقب كريم الفصيل */
  if(typeof frostDailyCount==='function') frostDailyCount('d9', amount); /* daily quest d9: donate to your faction fund */
  addFactionQuestProgress('q3', amount*fundDonateMult());
  (()=>{ const wk=cairoWeekKey(); if(!state.donateContribWeek||state.donateContribWeek.week!==wk) state.donateContribWeek={week:wk,pts:0}; const room=Math.max(0,100-Math.round(num(state.donateContribWeek.pts,0))); const add=Math.min(room,Math.max(1,Math.round(amount/10))); state.donateContribWeek.pts+=add; if(add) addFactionContrib(add); })(); /* v129.51.1 donate cap 100 */
  logActivity('تبرعت لصندوق الفصيل '+amount+' ذهب');
  if(res && typeof res.balance==='number') councilCache.treasury = { balance: Math.max(0, Math.round(num(res.balance, 0))) };
  const _pdSeq = (councilCache.log||[]).filter(l=>l.kind==='donate'&&String(l.actor_id||'')===String(user&&user.id)&&Math.round(num(l.amount,0))===amount).length+1;
  councilPendingDonations.push({amount:amount,actor_id:user&&user.id,actor_name:cleanStr(state.name,'لاعب'),at:Date.now(),seq:_pdSeq});
  councilCache.log = [{kind:'donate',amount:amount,actor_id:user&&user.id,actor_name:cleanStr(state.name,'لاعب'),created_at:new Date().toISOString()}].concat(councilCache.log||[]); /* v129.56.17 pending until server log confirms */
  const _myDonTotal = aggregateDonations(councilCache.log).filter(d=>String(d.actorId||'')===String(user&&user.id)).reduce((a,d)=>a+d.total,0);
  renderTop(); renderCityWar(); /* v129.11 (playtest #3) — فوراً من رصيد الـ RPC الموثوق */
  toast('شكراً لتبرعك للفصيل! إجمالي تبرعاتك ' + fmt(_myDonTotal) + ' ذهب · الرصيد الآن ' + fmt(res.balance) + ' ذهب');
  saveCloud(); loadCouncil(true); /* تحديث خلفي بلا await — يعيد الرسم إن تغيّر شيء (loadCouncil يقارن councilSig) */
};
window.__councilGrantDirect = async ()=>{ const sel=$('#council-grant-recipient'); const amt=Math.round(num(($('#council-grant-amount')||{}).value,0)); if(!sel||!sel.value||amt<1||amt>500) return toast('اختر عضواً ومبلغاً حتى 500'); const res=await councilRpc('council_grant_direct',{p_recipient_id:sel.value,p_amount:amt}); if(!res||res.ok!==true) return toast(res&&res.error==='insufficient_funds'?'رصيد الصندوق لا يكفي':res&&res.error==='cap_exceeded'?'وصل العضو لحد 500 هذا الأسبوع':'تعذّر صرف المنحة — الزعيم فقط يصرف مباشرة'); await loadCouncil(true); renderCityWar(); toast('صُرفت منحة '+amt+' ذهب من صندوق الفصيل'); }; /* v129.54 treasury spendable */
window.__councilProposeGrant = async ()=>{
  if(myCouncilRole()!=='أمين الخزينة') return toast('أمين الخزينة فقط يقترح المنح');
  const recSel = document.getElementById('council-grant-recipient');
  const amtEl = document.getElementById('council-grant-amount');
  const noteEl = document.getElementById('council-grant-note');
  const rid = recSel && recSel.value; const amount = Math.max(0, Math.round(num(amtEl && amtEl.value, 0)));
  if(!rid) return toast('اختر المستلم');
  if(!amount || amount>500) return toast('المبلغ من 1 إلى 500 ذهب');
  const res = await councilRpc('council_propose_grant', { p_week:weekKey(), p_faction:state.faction, p_recipient_id:rid, p_amount:amount, p_note:(noteEl&&noteEl.value)||'' });
  if(!res || res.ok!==true) return toast('تعذّر إرسال الاقتراح — حاول لاحقاً');
  await loadCouncil(true); renderCityWar(); toast('أرسلت اقتراح المنحة للزعيم');
};
window.__councilDecideGrant = async (id, approve)=>{
  if(!isActingLeader()) return toast('زعيم الفصيل (أو النائب المتصرّف) فقط يقرر المنح');
  const res = await councilRpc('council_decide_grant', { p_proposal_id:id, p_approve:!!approve });
  if(!res || res.ok!==true){
    const errs = { insufficient_funds:'رصيد الصندوق لا يكفي', cap_exceeded:'تجاوزت سقف 500 ذهب لهذا العضو هذا الأسبوع', already_decided:'تم البت في هذا المقترح بالفعل' };
    return toast(errs[res && res.error] || 'تعذّر البت في المقترح — حاول لاحقاً');
  }
  await loadCouncil(true); renderCityWar(); toast(approve?'وافقت على المنحة — أصبحت قابلة للاستلام':'رفضت المقترح');
};
window.__councilClaimGrant = async (id)=>{
  const res = await councilRpc('council_claim_grant', { p_grant_id:id });
  if(!res || res.ok!==true){
    const errs = { already_claimed:'استلمت هذه المنحة بالفعل', not_recipient:'هذه المنحة ليست لك', claim_in_progress:'استلامك قيد التنفيذ — أكمل حفظك وتأكيدك' };
    /* v129.11 (M-7) — حجز نشط من محاولة لم تُستكمَل: إن كان السجل المعلق
       المحلي يطابق هذه المنحة فالذهب أُضيف في الذاكرة أصلاً — أكمل
       بالتأكيد فقط، بلا إضافة ثانية. */
    if(res && res.error==='claim_in_progress' && state.pendingGrant && String(state.pendingGrant.grantId)===String(id)){
      await completePendingGrant();
      renderTop(); await loadCouncil(true); renderCityWar();
      return;
    }
    return toast(errs[res && res.error] || 'تعذّر الاستلام — حاول لاحقاً');
  }
  if(res.already_paid){
    /* v129.11 (M-7) — حارس الخادم: الذهب حُفظ فعلاً بعد حجز قديم — لا تضف شيئاً. */
    state.pendingGrant = null;
    await saveCloud(); renderTop(); await loadCouncil(true); renderCityWar();
    return toast('وصلت هذه المنحة بالفعل من قبل — لا تُضاف مرتين');
  }
  const amount = Math.max(0, Math.round(num(res.amount, 0)));
  await completeGrantClaim(id, amount);
};
async function completeGrantClaim(id, amount){
  /* v129.11 (M-7) — المرحلتان 1+2 من بروتوكول ملف SQL 03: أضف الذهب
     واضبط السجل المعلق واحفظهما معاً في saveCloud واحد، ثم أكّد. فشل
     الحفظ يترك المنحة محجوزة فقط (تُعاد بعد 15 دقيقة) بلا ذهب مفقود. */
  state.pendingGrant = { grantId:String(id), amount };
  state.gold = Math.max(0, Math.round(num(state.gold, 0))) + amount; trackGold(amount);
  logActivity('استلمت منحة فصيل +'+amount+' ذهب');
  const saved = await saveCloud();
  if(!saved){
    /* السجل والذهب لم يُحفظا معاً — المنحة ما زالت محجوزة فقط؛ لا تأكيد
       حتى يُحفظ الذهب، وإلا ضاع. السجل يبقى في الذاكرة لإعادة المحاولة
       في هذه الجلسة (claim_in_progress يكمله بالتأكيد). */
    renderTop(); renderCityWar();
    return toast('تعذّر حفظ المنحة — أعد المحاولة');
  }
  await completePendingGrant();
  renderTop(); await loadCouncil(true); renderCityWar();
  toast('استلمت منحة الفصيل: +'+amount+' ذهب');
}
async function completePendingGrant(){
  /* v129.11 (M-7) — تأكيد المرحلة 2 فقط: الذهب حُفظ مع السجل المعلق
     أصلاً، فلا يُضاف مرة ثانية. السجل يُمسح فقط بعد نجاح حفظ ما بعد
     التأكيد؛ فشل التأكيد أو الحفظ يبقيه لإعادة المحاولة. */
  const pend = state.pendingGrant;
  if(!pend || !pend.grantId) return;
  const res = await councilRpc('council_confirm_grant', { p_grant_id:pend.grantId });
  if(res && res.ok===true){
    const saved = await saveCloud();
    if(saved) state.pendingGrant = null;
  }
  /* فشل التأكيد: السجل يبقى — يُعاد تأكيده عند الإقلاع التالي. */
}
async function applyPendingGrant(){
  /* v129.11 (M-7) — منحة مجلس حُجزت وحُفظ ذهبها في اللقطة لكن التأكيد
     لم يصل قبل إغلاق التبويب. الذهب موجود أصلاً — أكّد فقط، بلا إضافة. */
  if(!state || !state.pendingGrant || typeof state.pendingGrant!=='object') return;
  await completePendingGrant();
  renderTop();
}
async function applyPendingMarket(){
  /* v129.11 (L-19) — استرداد عملية سوق قُطعت بإغلاق التبويب. القرار من
     صف العرض في الخادم، لا من السجل وحده (السجل قد يبقى بعد نجاح
     العملية إن فشل حفظ المسح). */
  if(!state || !state.pendingMarket || typeof state.pendingMarket!=='object') return;
  const pend = state.pendingMarket;
  const itemId = cleanStr(pend.itemId, '');
  if(!itemId){ state.pendingMarket = null; await saveCloud(); return; }
  if(!sb || !user){ return; } /* بلا سحابة لا يمكن التحقق — يُترك للمرة القادمة */
  let row = null;
  try{
    if(pend.listingId){
      const { data } = await sb.from('market_listings').select('id, seller_id').eq('id', pend.listingId).maybeSingle();
      row = data || null;
    } else if(pend.kind==='list'){
      const { data } = await sb.from('market_listings').select('id').eq('seller_id', user.id).eq('item_id', itemId).maybeSingle();
      row = data || null;
    }
  }catch(e){ return; } /* تعذّر التحقق — يُترك السجل للمرة القادمة */
  if(pend.kind==='list'){
    if(row){ /* العرض وصل للخادم فعلاً — لا شيء يُسترد. */ }
    else if(!(state.inventory||[]).includes(itemId)){ state.inventory.push(itemId); toast('عاد «'+(findItem(itemId)?findItem(itemId).name:itemId)+'» إلى مخزونك (عرض لم يكتمل)'); }
  } else if(pend.kind==='cancel'){
    if(row){ /* الحذف لم يتم — العرض ما زال قائماً، لا شيء يُسترد. */ }
    else if(!(state.inventory||[]).includes(itemId)){ state.inventory.push(itemId); toast('عاد «'+(findItem(itemId)?findItem(itemId).name:itemId)+'» إلى مخزونك (إلغاء لم يكتمل حفظه)'); }
  } else if(pend.kind==='buy'){
    if(row){ /* الحذف لم يتم — الشراء لم يحدث، لا خصم ولا عنصر. */ }
    else {
      /* العرض محذوف: الشراء تم خادمياً. يُطبَّق محلياً إن لم يكن مطبقاً:
         الذهب لم يُخصم في اللقطة المحفوظة (الخصم كان في الذاكرة فقط). */
      const price = Math.max(0, Math.round(num(pend.price, 0)));
      if(!(state.inventory||[]).includes(itemId)){
        state.gold = Math.max(0, Math.round(num(state.gold, 0)) - price);
        state.inventory.push(itemId);
        if((D.weapons||[]).find(w=>w.id===itemId)) state.boughtWeapon=true;
        toast('اكتمل شراء سابق من سوق اللاعبين: «'+(findItem(itemId)?findItem(itemId).name:itemId)+'»');
      }
    }
  }
  state.pendingMarket = null;
  await saveCloud(); renderTop();
}
window.__councilClaimDeputy = async ()=>{
  const wk = weekKey();
  if(myCouncilRole()!=='نائب') return toast('النائب فقط يستلم هذه المكافأة');
  if(state.deputyRewardWeek===wk) return toast('استلمت مكافأة النائب هذا الأسبوع بالفعل');
  /* v129.11 (M-6) — نفس نمط مكافأة الزعيم: claim_deputy_bonus يمنح مرة
     واحدة لكل فصيل في الأسبوع (سجل منفصل kind='deputy') ويعيد المبلغ؛
     العميل يمنح فقط ما يعيده الـ RPC. */
  const res = await councilRpc('claim_deputy_bonus', { p_faction:state.faction });
  if(!res || res.ok!==true){
    const errs = { already_claimed:'استلمت مكافأة النائب هذا الأسبوع بالفعل', not_deputy:'النائب فقط يستلم هذه المكافأة', bad_faction:'فصيلك غير مطابق' };
    if(res && res.error==='already_claimed') state.deputyRewardWeek = wk;
    return toast(errs[res && res.error] || 'تعذّر الاستلام — حاول لاحقاً');
  }
  const gold = Math.max(0, Math.round(num(res.gold, 0)));
  const shards = Math.max(0, Math.round(num(res.shards, 0)));
  state.deputyRewardWeek = wk;
  state.gold = Math.max(0, Math.round(num(state.gold, 0))) + gold; const depBonus=trackGold(gold); const depTotal=gold+depBonus; /* v129.14 (L-22) — التوست كان يعرض الأساس بينما المنح يشمل مكافأة المرافق/الاشتراك المميز، مثل مكافأة الزعيم. */
  state.shards = Math.max(0, Math.round(num(state.shards, 0))) + shards;
  logActivity('استلمت مكافأة النائب الأسبوعية +'+depTotal+' ذهب، +'+shards+' شظايا');
  await saveCloud(); renderTop(); renderCityWar();
  toast('مكافأة النائب: +'+depTotal+' ذهب و+'+shards+' شظايا');
};
window.__councilPostNotice = async (kind)=>{
  const el = document.getElementById('council-notice-text');
  const text = el && el.value ? String(el.value).trim() : '';
  if(!text) return toast('اكتب نص الإعلان أولاً');
  const res = await councilRpc('council_post_notice', { p_faction:state.faction, p_kind:kind, p_text:text });
  if(!res || res.ok!==true){
    const errs = { rate_limited:'نشرت إعلاناً خلال آخر 24 ساعة — انتظر', not_allowed:'لا يحق لك نشر هذا النوع من الإعلانات', empty_text:'اكتب نص الإعلان أولاً' };
    return toast(errs[res && res.error] || 'تعذّر نشر الإعلان — حاول لاحقاً');
  }
  if(kind==='war') postWarEvent('war_call', {}); /* v129.29 ticker */
  await loadCouncil(true); renderCityWar(); toast('نُشر إعلان الفصيل');
};
window.__councilTargetPick = v=>{ councilTargetPick = String(v||''); }; /* v129.45.1 */
window.__councilSetTarget = async ()=>{
  if(!isActingLeader() && myCouncilRole()!=='وزير الحرب') return toast('الزعيم أو وزير الحرب فقط يختار الحي المستهدف');
  const sel = document.getElementById('council-target-district');
  const d = sel && sel.value; if(!d) return;
  if(d===councilCache.warTarget) return toast('هذا هو الحي المستهدف أصلاً — نقاط الحرب فيه ×2');
  /* v129.44 — تغيير واحد/يوم (القاهرة)؛ الخادم يفرضه أيضاً SQL25 */
  const chosenDay = councilCache.warTargetChosenAt ? new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(councilCache.warTargetChosenAt)) : '';
  if(councilCache.warTarget && chosenDay && chosenDay===cairoDateStr())
    return toast('غيّرت الحي المستهدف اليوم — التغيير التالي غداً');
  const res = await councilRpc('council_set_target_district', { p_week:weekKey(), p_faction:state.faction, p_district_id:d });
  if(!res || res.ok!==true || (res.district_id && res.district_id!==d)) return toast(res && res.error==='target_locked_today' ? 'غيّرت الحي المستهدف اليوم — التغيير التالي غداً' : 'تعذّر تحديد الحي — حاول لاحقاً');
  councilCache.warTarget = d; councilCache.warTargetChosenAt = new Date().toISOString(); councilTargetLocalAt = Date.now(); councilTargetPick = '';
  postWarEvent('target', { district:d }); /* v129.44 ticker */
  renderCityWar(); /* v129.45.1 — UI updates immediately, before reload */
  await loadCouncil(true);
  if(councilCache.warTarget!==d){ councilCache.warTarget = d; } /* server confirmed d; stale reload never reverts it */
  renderCityWar();
  toast('الحي المستهدف الآن: '+districtNameById(d)+' — نقاط الحرب فيه ×2');
};
/* ---------- v129.28 — faction quests + faction champion + council
   migration notice (clans cancelled; the council is the one door).
   Quest progress is shared by the whole faction on the server
   (faction_quests, SQL 12) and increased atomically by RPC; the local
   cache moves first so bars react immediately, then the server value
   (monotonic) replaces it. Claim pays the fixed 100 gold + 2 shards
   only after the server confirms once-per-member-per-week. */
function escHtml(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function factionQuestDefs(){ return (typeof FACTION_QUEST_DEFS!=='undefined' && Array.isArray(FACTION_QUEST_DEFS) && FACTION_QUEST_DEFS.length) ? FACTION_QUEST_DEFS : []; }
function factionQuestProg(qid){
  const row = (councilCache.quests||[]).find(q=>q && q.quest_id===qid);
  return row ? Math.max(0, Math.round(num(row.progress, 0))) : 0;
}
function factionQuestDone(qid){
  const def = factionQuestDefs().find(q=>q.id===qid);
  const row = (councilCache.quests||[]).find(q=>q && q.quest_id===qid);
  return !!(row && row.done) || (def ? factionQuestProg(qid) >= def.target : false);
}
function factionQuestClaimed(qid){ return (councilCache.questClaims||[]).includes(qid); }
async function addFactionQuestProgress(qid, n){
  n = Math.max(0, Math.round(num(n, 0)));
  if(!state || !n) return;
  const def = factionQuestDefs().find(q=>q.id===qid);
  if(!def) return;
  /* local first: the bar moves now, the server value replaces it */
  councilCache.quests = councilCache.quests || [];
  let row = councilCache.quests.find(q=>q && q.quest_id===qid);
  if(!row){ row = { quest_id:qid, progress:0, done:false }; councilCache.quests.push(row); }
  row.progress = Math.min(def.target, Math.max(0, Math.round(num(row.progress, 0))) + n);
  row.done = row.progress >= def.target;
  if(sb && user){
    const res = await councilRpc('faction_quest_progress', { p_quest_id:qid, p_n:n });
    if(res && res.ok===true){
      row.progress = Math.min(def.target, Math.max(row.progress, Math.max(0, Math.round(num(res.progress, 0)))));
      row.done = !!res.done || row.progress >= def.target;
    }
  }
  if(currentScreen==='citywar') scheduleWarRerender();
  else if(currentScreen==='quests') renderQuests(); /* v129.32 */
  saveSoon();
}
window.__claimFactionQuest = async (qid)=>{
  const def = factionQuestDefs().find(q=>q.id===qid);
  if(!def) return;
  if(!factionQuestDone(qid)) return toast('لم تكتمل المهمة بعد');
  if(factionQuestClaimed(qid)) return toast('استلمت مكافأة هذه المهمة هذا الأسبوع');
  const res = await councilRpc('faction_quest_claim', { p_quest_id:qid });
  if(!res || res.ok!==true){
    const errs = { already_claimed:'استلمت مكافأة هذه المهمة هذا الأسبوع', not_done:'لم تكتمل المهمة بعد', rpc_missing:'مهام الفصيل غير متاحة حالياً' };
    if(res && res.error==='already_claimed' && !factionQuestClaimed(qid)) councilCache.questClaims.push(qid);
    if(currentScreen==='quests') renderQuests(); else renderCityWar();
    return toast(errs[res && res.error] || 'تعذّر الاستلام — حاول لاحقاً');
  }
  councilCache.questClaims = councilCache.questClaims || [];
  if(!councilCache.questClaims.includes(qid)) councilCache.questClaims.push(qid);
  const gold = Math.max(0, Math.round(num(res.gold, def.rewardGold)));
  const shards = Math.max(0, Math.round(num(res.shards, def.rewardShards)));
  state.gold = Math.max(0, Math.round(num(state.gold, 0))) + gold;
  const fqBonus = trackGold(gold);
  nfClaimRollback('faction_quest','fq:'+weekKey()+':'+qid, gold+fqBonus, shards, 0); /* v129.43 ledger */
  state.shards = Math.max(0, Math.round(num(state.shards, 0))) + shards;
  logActivity('استلمت مكافأة مهمة فصيل «'+def.name+'» +'+(gold+fqBonus)+' ذهب، +'+shards+' شظايا');
  await saveCloud(); renderTop(); if(currentScreen==='quests') renderQuests(); else renderCityWar(); /* v129.32 */
  toast('مكافأة مهمة الفصيل: +'+(gold+fqBonus)+' ذهب و+'+shards+' شظايا');
};
function factionQuestsHtml(){
  const defs = factionQuestDefs();
  if(!defs.length) return '';
  const rows = defs.map(q=>{
    const prog = Math.min(q.target, factionQuestProg(q.id));
    const done = factionQuestDone(q.id);
    const claimed = factionQuestClaimed(q.id);
    const pct = Math.max(0, Math.min(100, Math.round((prog/Math.max(1,q.target))*100)));
    const btn = claimed ? '<span class="muted">تم الاستلام</span>'
      : done ? `<button class="btn small primary" onclick="window.__claimFactionQuest('${q.id}')">استلم ${previewGold(q.rewardGold,'plain')} ${goldIcon()} + ${q.rewardShards} ${SHARD_GEM}</button>`
      : `<span class="muted quest-num">${fmt(prog)}/${fmt(q.target)}</span>`;
    return `<div class="election-row"><span><b>${escHtml(q.name)}</b> — ${escHtml(q.desc)}<span class="faction-quest-bar"><i style="width:${pct}%"></i></span></span>${btn}</div>`;
  }).join('');
  return rows; /* v129.32 — card + heading live in quests «الأسبوع» */
}
/* v129.28 — faction champion (was clan champion): weekly contribution
   from war actions (contract +5, real PvP win +15, fund donation
   +amount/10), threshold 150, once per week: w17 «سيف بطل الفصيل» +
   title «بطل الفصيل» (repeat winners take 500 gold instead). */
function addFactionContrib(n){
  if(!state) return;
  n = Math.max(0, Math.round(num(n, 0)));
  if(!n) return;
  const wk = cairoWeekKey();
  if(!state.factionWeekContrib || state.factionWeekContrib.week!==wk) state.factionWeekContrib = { week:wk, pts:0 };
  state.factionWeekContrib.pts = Math.max(0, Math.round(num(state.factionWeekContrib.pts, 0))) + n;
}
function factionWeekContribPts(){
  const c = (state && state.factionWeekContrib) || { week:'', pts:0 };
  return c.week===cairoWeekKey() ? Math.max(0, Math.round(num(c.pts, 0))) : 0;
}
function factionChampionHtml(){
  const pts = factionWeekContribPts();
  const claimed = state.factionChampionWeek===cairoWeekKey();
  const btn = claimed ? '<span class="muted">تم الاستلام</span>'
    : pts>=150 ? `<button class="btn small primary council-mini-btn" onclick="window.__claimFactionChampion()">استلم السيف واللقب</button>`
    : '';
  return `<div class="council-row"><span class="council-sec">بطل الفصيل</span><span class="council-row-val"><b>${fmt(pts)}/150</b> <small class="muted">للسيف واللقب · عقد +5، فوز +15، تبرع ÷10 (حتى 100)</small></span>${btn}</div>`; /* v129.38 */
}
window.__claimFactionChampion = async ()=>{
  if(factionWeekContribPts()<150) return toast('تحتاج 150 نقطة مساهمة أسبوعية — تقدمك الآن '+factionWeekContribPts()+'/150');
  if(state.factionChampionWeek===cairoWeekKey()) return toast('استلمت مكافأة بطل الفصيل هذا الأسبوع بالفعل');
  const prevWeek = state.factionChampionWeek, prevTitle = state.activeTitle;
  state.factionChampionWeek = cairoWeekKey();
  grantTitle('بطل الفصيل');
  state.activeTitle = 'بطل الفصيل';
  if((state.inventory||[]).includes('w17')){
    state.gold += 500; const champBonus = trackGold(500);
    const saved = await saveCloud();
    if(saved===false){ state.gold -= 500+champBonus; state.factionChampionWeek = prevWeek; state.activeTitle = prevTitle; return toast('تعذّر الحفظ — حاول مجدداً'); }
    postWarEvent('champion', {}); /* v129.29 ticker */
    renderTop(); renderCityWar();
    toast('أنت بطل الفصيل هذا الأسبوع مجدداً! السيف في حوزتك بالفعل — +'+(500+champBonus)+' ذهب ولقب «بطل الفصيل»!');
  } else {
    state.inventory.push('w17');
    const saved = await saveCloud();
    if(saved===false){ state.inventory = state.inventory.filter(x=>x!=='w17'); state.factionChampionWeek = prevWeek; state.activeTitle = prevTitle; return toast('تعذّر الحفظ — حاول مجدداً'); }
    postWarEvent('champion', {}); /* v129.29 ticker */
    renderTop(); renderCityWar();
    toast('حصلت على «سيف بطل الفصيل» ولقب «بطل الفصيل»!');
  }
};
/* v129.28 — one-time council migration notice: clan treasury moved to
   the faction fund (SQL 11) + memorial title. First in the modal
   queue after the gear-refund notice; latch in state. */
function maybeShowCouncilMigrationNotice(){
  try{
    if(!state || state.councilMigrationSeen) return false;
    const moved = Math.max(0, Math.round(num(councilCache.migrationGold, 0)));
    const memorial = cleanStr(state.clanMemorial, '');
    if(!moved && !memorial){ return false; }
    const m = byId('modal');
    if(m && !m.classList.contains('hidden')) return false;
    if(memorial) grantTitle(memorial);
    const parts = ['<p>أُلغيت العشيرة، وبقي مجلس فصيل واحد بمناصب: نائب الزعيم ووزير الحرب وأمين الخزينة يعيّنهم الزعيم المنتخب.</p>'];
    if(moved) parts.push('<p>انتقلت خزينة عشيرتك إلى صندوق فصيلك: <b>+'+fmt(moved)+' ذهب</b>.</p>');
    if(memorial) parts.push('<p>لقبك التذكاري: <b>«'+escHtml(memorial)+'»</b>.</p>');
    showModal('<h3>تحديث المجلس</h3>'+parts.join('')+'<button class="btn primary" onclick="window.__closeCouncilMigrationNotice()">حسناً</button>');
    const mc = byId('modal-close');
    if(mc){ mc.onclick = ()=>window.__closeCouncilMigrationNotice(); if(mc.style) mc.style.display='none'; }
    return true;
  }catch(e){ return false; }
}
window.__closeCouncilMigrationNotice = ()=>{
  if(state){ state.councilMigrationSeen = true; saveSoon(); }
  const m = byId('modal'); if(m) m.classList.add('hidden');
  const mc = byId('modal-close');
  if(mc){ mc.onclick = ()=>{ const mm = byId('modal'); if(mm) mm.classList.add('hidden'); }; if(mc.style) mc.style.display=''; }
  if(!(typeof maybeShowLeaderCallSplash==='function' && maybeShowLeaderCallSplash())
     && typeof maybeShowFrostSplash==='function') maybeShowFrostSplash();
};

/* ---------- Market / Companions / Hideout / Top-up ---------- */
/* v45 — tier badge + button colors, as in the original (buy buttons are
   tier-colored: شائع grey, ممتاز green, نادر blue, ملحمي purple,
   أسطوري gold). */
const TIER_CLS = { 'شائع':'t-common', 'ممتاز':'t-good', 'نادر':'t-rare', 'ملحمي':'t-epic', 'أسطوري':'t-legend', 'خرافي':'t-mythic', 'إلهي':'t-divine' }; /* v129.13 — ندرتان جديدتان للسلم */
function tierBtnCls(it){ return TIER_CLS[itemTier(it)] || 't-common'; }
/* v128 — market level requirement (Mina 2026-12-07): every buyable store
   item needs a level from its power. v129.2 (Mina: shard items must ask a
   HIGHER level — a L8 player buying the strongest weapon in the game broke
   the progression): gold items stay floor(power/5)+1 (weakest L1, top gold
   weapon L7); shard items need floor(power/3)+1 (top shard weapon L13,
   weakest shard L3). Owned items stay grandfathered (shopCard/__buy). */
function marketReqLevel(it){ if(!it) return 1; if(it.exclusive && it.minLevel) return Math.max(1, Math.round(num(it.minLevel,1))); /* v129.22 — trader exclusives gate exactly at their band level (tx1 p25 formula would say 6, band is 5) */ const p=Math.max(0, Math.round(num(it.power, 0))); const isShard = it.kind==='shard' || (it.kind==='trader' && it.cur==='shard'); return Math.max(Math.floor(p/(isShard?3:5))+1, Math.max(1, Math.round(num(it.minLevel, 1)))); } /* v129.13 — مستوى أدنى صريح minLevel: القوة تنمو ببطء (42→76) والمستوى هو البوابة (20→100) · v129.14 (HIGH-4) — التاجر يستخدم حقل cur: شظايا التاجر /3 مثل الشظايا (wt21 قوة 20 → مستوى 7 لا 5)، ذهب التاجر /5. */
function shopCard(it, btnHtml){
  if(!it) return '';
  const isShard = it.kind==='shard';
  const tier = itemTier(it);
  const typeLabel = D.armors.find(a=>a.id===it.id) ? ' · درع' : D.gloves.find(a=>a.id===it.id) ? ' · قفاز' : D.boots.find(a=>a.id===it.id) ? ' · حذاء' : D.helmets.find(a=>a.id===it.id) ? ' · خوذة' : ''; /* v129.26 — 5 categories */
  /* v96 — an owned item shows the ownership badge, never a buy button:
     v45's guard lived only in __buy/__craft, so «مسدس صدئ» still
     offered «شراء · 120» while an exclusive like «نصل الشظية» (no
     button passed) showed the badge. Centralised here so every market
     tab (weapons/armors/relics/gloves/boots/helmets/cloaks/gadgets/
     crafted) is covered at once. */
  const owned = (state.inventory||[]).includes(it.id);
  /* v128 — level gate (gold/shard store items only): an owned item is
     grandfathered (badge above); a locked item shows its requirement with
     a disabled buy button instead of a live price. Trader / crafted /
     top-up / player-market flows never pass through shopCard's buy button,
     so they are untouched (see v128-summary.md for the consequences). */
  const reqLvl = marketReqLevel(it);
  const gated = it.kind==='gold' || it.kind==='shard';
  const locked = !owned && gated && state.level < reqLvl;
  const lockedBtn = it.kind==='shard' ? `<button class="btn" disabled>شراء بالشظايا · ${it.price} ${SHARD_GEM}</button>` : `<button class="btn" disabled>شراء · ${it.price} ${goldIcon()}</button>`;
  /* v129.2 — required level on EVERY gated card (Mina 23:16: the locked-only
     display hid the gate — «قفازا سيد الدم» L3 and «درع سيد الفراغ» L3
     showed no level at all, so he thought the gate was missing on gloves
     and armors). Locked: red «يتطلب مستوى X» + disabled button. Unlocked:
     plain «مستوى X» line. Owned: badge + «مستوى X». Non-gated kinds
     (craft/exclusive/nemesis/first-topup) have no level requirement by the
     documented v128 decision, so they show no line. */
  const levelLine = gated ? `<p class="${locked?'req-lock':'req-level'}">${locked?'يتطلب ':''}م${reqLvl}</p>` : '';
  /* v129.17 (market audit نصوص-م1) — بطاقات الجوائز (exclusive/nemesis/
     first-topup) تعرض مصدر الحصول عليها؛ الأسلحة القابلة للشراء بلا
     حقل obtain فلا يظهر لها السطر. */
  const obtainLine = it.obtain ? `<p class="muted">يُحصَل عليه من: ${it.obtain}</p>` : '';
  const cantAfford = !owned && !locked && ((it.kind==='shard' && Math.round(num(state.shards,0))<num(it.price,0)) || (it.kind==='gold' && Math.round(num(state.gold,0))<num(it.price,0)) || (it.kind==='craft' && (Math.round(num(state.scrap,0))<num(it.scrap,0) || Math.round(num(state.gold,0))<forgeGoldCost(it.gold))));
  const affordBtn = cantAfford ? `<button class="btn" disabled>${it.kind==='craft' ? 'تحتاج '+it.scrap+' أحجار + '+forgeGoldCost(it.gold).toLocaleString('en-US')+' ذهب' : 'تحتاج '+Math.round(num(it.price,0)).toLocaleString('en-US')+(it.kind==='shard'?' شظية (لديك '+Math.round(num(state.shards,0))+')':' ذهب (لديك '+Math.round(num(state.gold,0)).toLocaleString('en-US')+')')}</button>` : (btnHtml||'');
  const action = owned ? `<p><b>تملكه ✓</b></p>${levelLine}` : (locked ? `${levelLine}${lockedBtn}` : `${levelLine}${affordBtn}`);
  return `<div data-item-id="${it.id}" class="item shop-card${isShard?' legendary':''}"><div class="shop-img-wrap"><span class="shop-img-click" onclick="window.__viewItem('${it.id}')">${imgTag(it.img,'shop-img',it.name)}</span><span class="tier-badge ${TIER_CLS[tier]||'t-common'}">${typeLabel.replace(' · ','')||tier}</span></div><h4>${it.name}</h4><p class="shop-power">${itemStatLine(it)}</p><p class="item-rank">قوة ${Math.round(num(it.power,0))}</p>${obtainLine}${action}</div>`;
}
/* v81 — market category icon tabs (Mina approved 2026-12-04): the
   market was one long page with all 12 sections stacked; the tab row
   under the deal + trader shows one category at a time. marketTab is
   view-only state (not saved): it survives re-renders within the
   session and resets to weapons on reload. */
const MARKET_TABS=[
  {id:'weapons',label:'أسلحة'},
  {id:'armors',label:'دروع'},
  {id:'gloves',label:'قفازات'},
  {id:'boots',label:'أحذية'},
  {id:'helmets',label:'خوذات'},
  {id:'potions',label:'الجرعات'},
  {id:'craft',label:'صناعة'},
  {id:'players',label:'سوق اللاعبين'},
  {id:'topup',label:'الشحن'},
]; /* v129.45 */
let marketTab='weapons';
let marketFilter='level'; let marketShowAll=false; /* v129.41 text: windowed around level */ /* v129.36 tester HIGH: walls need مستواي/أقدر عليه filter */
window.__setMarketFilter = f => { marketFilter = ['all','level','afford'].includes(f)?f:'level'; marketShowAll=false; renderMarket(); };
window.__marketMore = ()=>{ marketShowAll=true; renderMarket(); };
function marketFilterPass(it){
  if(marketFilter==='all' || !it) return true;
  if(marketFilter==='level') return marketReqLevel(it) <= Math.max(1, Math.round(num(state.level,1)));
  if(it.kind==='shard') return Math.round(num(state.shards,0)) >= num(it.price,0);
  if(it.kind==='craft') return Math.round(num(state.scrap,0))>=num(it.scrap,0) && Math.round(num(state.gold,0))>=forgeGoldCost(it.gold);
  if(num(it.price,0)>0) return Math.round(num(state.gold,0)) >= num(it.price,0);
  return true;
}
/* v129.24 — «متجر الصقيع» tab exists only while the event/claim
   window is open (Friday hidden, gone after Dec 21), like all frost UI. */
function marketTabs(){ return (typeof frostQuestsVisible==='function' && frostQuestsVisible()) ? MARKET_TABS.concat([{id:'frost',label:'متجر الصقيع'}]) : MARKET_TABS; }
window.__setMarketTab = t => { marketTab = marketTabs().some(x=>x.id===t) ? t : 'weapons'; marketShowAll=false; marketFilter='level'; renderMarket(); /* v129.51.1 no filter leak */ window.scrollTo(0,0); /* v129.20 tester fix — new tab starts at its top */ const bar=document.querySelector('.market-tabs'), act=bar&&bar.querySelector('.market-tab.active'); if(bar&&act) bar.scrollLeft = act.offsetLeft - (bar.clientWidth-act.clientWidth)/2; }; /* fix pass 2 — active tab scrolls into view */
window.__goMarketTab = t => { marketTab = marketTabs().some(x=>x.id===t) ? t : 'weapons'; go('market'); const bar=typeof document!=='undefined'&&document.querySelector('.market-tabs'), act=bar&&bar.querySelector('.market-tab.active'); if(bar&&act) bar.scrollLeft = act.offsetLeft - (bar.clientWidth-act.clientWidth)/2; }; /* v129.24 — deep link (frost token chip → متجر الصقيع) */
/* v128 — potions tab: 4 categories, 8 potions, real wired effects. One timed
   buff per category; buying another of the same category replaces it
   (fresh 4h). Energy potions grant instantly. */
/* v129.14 (M-6) — سعر جرعة التعبئة الكاملة يتدرج مع طاقتك القصوى:
   max(25, ceil(maxEnergy/2)) شظية — السعر الثابت 60 ◆ كان يعطي طاقة
   كاملة أرخص كلما كبرت طاقتك (23 → ~200). */
function potionPrice(p){ if(!p) return 0; if(p.scaleBase){ /* v129.26.1 economy audit: scaled potions follow the contract gold factor min(3,1+0.02L); single source for preview AND charge */ const f=contractLevelGoldMult(); return Math.round(num(p.scaleBase,0)*f/10)*10; } if(p.refill){ const me=Math.max(1, Math.round(num(state.maxEnergy, 20))); return Math.max(60, Math.ceil(me*1.2)); } /* v129.49 D-M3 */ return Math.max(0, Math.round(num(p.price, 0))); }
function potionTabHtml(){
  const cats = [
    { id:'energy', label:'طاقة — فورية', desc:'تمنح طاقتها فوراً، بحد أقصى طاقتك القصوى. جرعات الذهب جزئية، وجرعة الشظايا ملء كامل وسعرها يزيد مع طاقتك القصوى — عملتان مختلفتان.' },
    { id:'combat', label:'قتال — 4 ساعات', desc:'جرعة نشطة واحدة — الجديدة تستبدلها.' },
    { id:'wealth', label:'ثروة — 4 ساعات', desc:'جرعة نشطة واحدة — الجديدة تستبدلها.' },
    { id:'war', label:'حرب — 4 ساعات', desc:'جرعة نشطة واحدة.' },
  ];
  return cats.map(c=>{
    const list = (D.potions||[]).filter(p=>p.cat===c.id);
    return `<h3 class="shop-section">${c.label}</h3><p class="muted">${c.desc}</p><div class="grid shop-grid">${list.map(p=>{
      const active = p.cat==='energy' ? null : potionActive(p.cat);
      const isActive = !!(active && active.id===p.id);
      const locked = state.level < p.level;
      const priceHtml = p.kind==='shard' ? `${potionPrice(p)} ${SHARD_GEM}` : `${potionPrice(p)} ${goldIcon()}`;
      let action='';
      if(isActive) action=`<button class="btn" disabled>نشطة ✓ — متبقٍ ${potionRemainText(state.potions[p.cat].until)}</button>`;
      else if(locked) action=`<button class="btn" disabled>يتطلب مستوى ${p.level}</button>`;
      else if(p.cat==='energy' && potionEnergyLeft()<=0) action=`<button class="btn" disabled>وصلت للحد اليومي — 5/5</button>`; /* v129.1 — daily cap reached */
      else if(p.kind==='shard' ? Math.round(num(state.shards,0))<potionPrice(p) : Math.round(num(state.gold,0))<potionPrice(p)) action=`<button class="btn" disabled>تحتاج ${priceHtml} (لديك ${p.kind==='shard'?Math.round(num(state.shards,0)):fmt(Math.round(num(state.gold,0)))})</button>`;
      else action=`<button class="btn buy-gold buy-btn" onclick="window.__buyPotion('${p.id}')">شراء · ${priceHtml}</button>`;
      return `<div data-item-id="${p.id}" class="item shop-card potion-card"><div class="shop-img-wrap"><span class="shop-img-click">${imgTag(p.img,'shop-img',p.name)}</span></div><h4>${p.name}</h4><p class="shop-power">${p.effect}</p>${state.level<p.level?'<p class="item-rank">مستوى '+p.level+'</p>':''}${p.cat==='energy'?'<p class="muted">متبقٍ '+potionEnergyLeft()+'/5 اليوم</p>':''}${action}</div>`;
    }).join('')}</div>`;
  }).join('');
}
function renderMarket(){
  /* v45 — the market catalog is the original's, rebuilt from Mina's 30
     screenshots (see v45-catalog.md): same names, tiers, per-stat
     bonuses, quotes and confirmed prices; interpolated prices are
     flagged in data.js. The deal rotates daily among the 3 original
     deals (D.deals). Order: deal → gold → shard → prizes → armors →
     relics → gloves → boots → helmets → cloaks → gadgets → crafted,
     each weakest→strongest by power
     (Mina's rule; the original's own rank order is not power-sorted —
     e.g. #2 has power 3 and #3 has power 2 — so v69 removed the
     misleading #N rank line from cards and the item modal; cards show
     only the real power. it.rank still exists in data.js, unused for
     display). The ORIGINAL shows
     shards with a BLUE 💎 diamond — the players version shows them
     as a drawn RED GEM since v106 (Mina, 2026-12-06: the droplet
     emoji rendered as a plain red circle on his phone). */
  const byPower=(a,b)=>a.power-b.power;
  /* v59 — gold-first/shard-below inside one section (armors, relics,
     gloves, boots, helmets, cloaks): gold items first (weakest→
     strongest), shard items below them, each with its own currency
     button. Weapons keep their two separate sections.
     v81 — the same sections now live in icon-tab panes (one category
     visible at a time); order inside each pane is unchanged. */
  const _dom=(arr)=>arr.filter(a=>!arr.some(b=>b!==a&&b.power>=a.power&&b.price<a.price)); const catCards = list=>{ const g0=[...list].filter(a=>(!a.kind||a.kind==='gold')&&marketFilterPass(a)).sort(byPower), s=[...list].filter(a=>a.kind==='shard'&&marketFilterPass(a)).sort(byPower); const g=marketShowAll?g0:_dom(g0); const all0=g.concat(s); /* v129.49 D-H2 dominated hidden until اعرض المزيد */ const _newbie=Math.max(1,Math.round(num(state.level,1)))<=2; const all=marketShowAll?all0:(marketFilter==='level'?(_newbie?all0.slice(0,15):all0.slice(-15).reverse()):all0.slice(0,15)); /* v129.52 new players cheapest first; v129.51.1 strongest first after */ /* v129.47 near-level window */ if(!all.length) return '<p class="muted">لا شيء يطابق الفلتر — جرّب «الكل».</p>'; return all.map(a=>shopCard(a, a.kind==='shard' ? `<button class="btn buy-gold buy-btn ${tierBtnCls(a)}" onclick="window.__buy('${a.id}')">${dealPriceTxt(a)}</button>` : `<button class="btn buy-gold buy-btn ${tierBtnCls(a)}" onclick="window.__buy('${a.id}')">${dealPriceTxt(a)}</button>`)).join('') + (!marketShowAll&&all0.length>15?'<button class="btn market-more" onclick="window.__marketMore()">اعرض المزيد ('+(all0.length-15)+')</button>':''); };
  const goldWall = D.weapons.filter(w=>w.kind==='gold'&&marketFilterPass(w)).sort(byPower); const goldW0 = marketShowAll?goldWall:goldWall.filter(a=>!goldWall.some(b=>b!==a&&b.power>=a.power&&b.price<a.price)); const goldW = marketShowAll?goldW0:(marketFilter==='level'?goldW0.slice(-12).reverse():goldW0.slice(0,12)); /* v129.49 domination */
  const shardW0 = D.weapons.filter(w=>w.kind==='shard'&&marketFilterPass(w)).sort(byPower); const shardW = marketShowAll?shardW0:(marketFilter==='level'?shardW0.slice(-6).reverse():shardW0.slice(0,6));
  const exclusive = D.weapons.filter(w=>(w.kind==='exclusive'||w.kind==='nemesis')&&marketFilterPass(w)).sort(byPower);
  /* v45 — the deal rotates daily among the 3 original deals (D.deals):
     the day number picks the deal, so it changes every day. */
  const dealDef = (D.deals||[])[Math.floor(Date.parse(cairoDateStr()+'T12:00:00Z')/864e5)%Math.max(1,(D.deals||[]).length)] || null;
  const deal = dealDef ? findItem(dealDef.itemId) : null;
  /* v129.2 — deal card shows the required level too (same rule as shopCard);
     a locked deal shows the red line + a disabled button instead of a live
     buy button. Today's three deals are all L1, so the line is informational
     for now and the lock is future-proofing. */
  const dealGated = !!(deal && (deal.kind==='gold' || deal.kind==='shard'));
  const dealReq = dealGated ? marketReqLevel(deal) : 1;
  const dealOwned = !!(deal && (state.inventory||[]).includes(deal.id));
  const dealLocked = dealGated && !dealOwned && state.level < dealReq;
  const dealLevelLine = dealGated ? `<p class="${dealLocked?'req-lock':'req-level'}">${dealLocked?'يتطلب مستوى ':'مستوى '}${dealReq}</p>` : '';
  const dealHtml = (deal && dealDef) ? `<div class="card deal-card"><div class="deal-img-wrap"><span class="shop-img-click" onclick="window.__viewItem('${deal.id}')">${imgTag(deal.img,'deal-img',deal.name)}</span><span class="deal-off">-40%</span></div><h3 class="deal-name">${deal.name}</h3><p class="shop-power">${itemStatLine(deal)}</p><p class="muted deal-old">السعر الأصلي: <s>${dealDef.oldPrice} ${goldIcon()}</s></p>${dealLevelLine}${dealOwned?'<p><b>تملكه ✓</b></p>':(dealLocked?`<button class="btn" disabled>اشترِ · ${dealDef.price} ${goldIcon()}</button>`:(Math.round(num(state.gold,0))<dealDef.price?`<button class="btn" disabled>تحتاج ${fmt(dealDef.price)} ذهب (لديك ${fmt(Math.round(num(state.gold,0)))})</button>`:`<button class="btn buy-gold" onclick="window.__buy('${deal.id}')">اشترِ · ${fmt(dealDef.price)} ${goldIcon()}</button>`))}</div>` : '';
  /* v81 — panes: only the active tab's section(s) render; the deal
     banner + deal card + trader card stay visible above the tabs at
     all times. Every section's HTML is identical to the v80 stack —
     only grouped, never reworded or reordered. */
  if(marketTab==='frost' && !marketTabs().some(x=>x.id==='frost')) marketTab='weapons'; /* v129.24 — event tab vanished (Friday/after Dec 21) */
  const tabRow = `<div class="market-tabs" role="tablist">${marketTabs().map(t=>`<button class="market-tab${t.id===marketTab?' active':''}" role="tab" aria-selected="${t.id===marketTab}" onclick="window.__setMarketTab('${t.id}')"><span class="market-tab-label">${t.label}</span></button>`).join('')}</div>`;
  const panes = {
    weapons:`<p class="muted shop-sub">ذهب</p><div class="grid shop-grid">${goldW.map(w=>shopCard(w, `<button class="btn buy-gold buy-btn ${tierBtnCls(w)}" onclick="window.__buy('${w.id}')">${dealPriceTxt(w)}</button>`)).join('')}</div>
  <p class="muted shop-sub">شظايا</p><div class="grid shop-grid">${shardW.map(w=>shopCard(w, `<button class="btn buy-gold buy-btn ${tierBtnCls(w)}" onclick="window.__buy('${w.id}')">${fmt(w.price)} ${SHARD_GEM}</button>`)).join('')}</div>
  ${(!marketShowAll&&(goldW0.length>12||shardW0.length>6))?'<button class="btn market-more" onclick="window.__marketMore()">اعرض المزيد</button>':''}
  <details class="prizes-fold"><summary>جوائز</summary><div class="grid shop-grid">${exclusive.map(w=>shopCard(w, '')).join('')}</div></details>`,
    armors:`<div class="grid shop-grid">${catCards(D.armors)}</div>`,
    gloves:`<div class="grid shop-grid">${catCards(D.gloves)}</div>`,
    boots:`<div class="grid shop-grid">${catCards(D.boots)}</div>`,
    helmets:`<div class="grid shop-grid">${catCards(D.helmets)}</div>`,
    potions: potionTabHtml(),
    craft:`  <h3 class="shop-section">صناعة — أحجار الظل + ذهب</h3><p class="muted">هدف أسبوعي: لديك ${Math.max(0,Math.round(num(state.scrap,0)))} حجر ظل — تُجمع من الزنزانة اليومية والعقود والكاردينال.</p>${[...D.crafted].filter(marketFilterPass).length?'':'<p class="muted">قطع الصناعة تُفتح من مستوى 4 — بدّل إلى «الكل» للمعاينة.</p>'}<div class="grid shop-grid">${[ ...D.crafted].filter(marketFilterPass).sort(byPower).map(a=>shopCard(a, `<button class="btn buy-gold buy-btn ${tierBtnCls(a)}" onclick="window.__craft('${a.id}')">اصنع · (${a.scrap} ${stoneIcon()} + ${forgeGoldCost(a.gold)} ${goldIcon()})</button>`)).join('')}</div>
  <div class="card"><h3>صرف أحجار الظل</h3><p class="muted">لديك ${Math.round(num(state.scrap,0))} ${stoneIcon()}</p><button class="btn" ${Math.round(num(state.scrap,0))<10?'disabled':''} onclick="window.__exchangeStones()">استبدل 10 ${stoneIcon()} بـ ${previewGold(Math.max(500,Math.round(stoneBundlePrice(10,state.level)*0.5/10)*10),'plain')} ${goldIcon()}</button></div>`,
    players:`<div class="card"><h3>سوق اللاعبين</h3><div id="player-market"><p class="muted">جارٍ التحميل…</p></div></div>`,
    frost: frostShopHtml(),
    topup: topupHtml(), /* v129.45 */ /* v129.24 — event shop pane (same catalog/prices/RPCs/icons) */
  };
  const paneHtml = panes[marketTab] || panes.weapons;
  const filterRow = ['potions','players','frost','topup'].includes(marketTab) ? '' : `<div class="market-filter">${[['all','الكل'],['level','مستواي'],['afford','أقدر عليه']].map(([id,label])=>`<button class="market-filter-btn${marketFilter===id?' active':''}" onclick="window.__setMarketFilter('${id}')">${label}</button>`).join('')}</div>`;
  if(typeof traderEnsureState==='function') traderEnsureState(); /* v129.56 playtest: strip used a stale traderDealDate, modal reset it — different deals */ const _tdeal=(typeof traderPinnedDeal==='function')?traderPinnedDeal():null; const _strip = marketTab==='weapons' ? '<div class="card trader-compact deal-strip">'+imgTag('trader','trader-strip-img','التاجر المتجول')+'<div class="trader-row-info"><b>'+(state.traderDealBought?'اشتريت صفقة التاجر اليوم':(_tdeal?('صفقة التاجر اليوم −45%: '+_tdeal.name+' · '+Math.round(num(_tdeal.gold,0)).toLocaleString('en-US')+' '+(_tdeal.cur==='shard'?'شظية':'ذهب')+(_tdeal.stonePrice?' + '+_tdeal.stonePrice+' أحجار ظل':'')+(Math.max(0,Math.round(num(_tdeal.minLevel,0)))>state.level?' · مقفل — مستوى '+_tdeal.minLevel:'')):'التاجر المتجول') /* v129.56.10 banner price = popup price, locked labelled */ /* v129.56.4 playtest: strip said 66 gold, modal 66 shards */)+'</b></div><button class="btn small" onclick="window.__merchant()">التاجر</button></div>' : ''; /* v129.54 deal scales with level, old 3 weak deals removed */
  $('#screen-market').innerHTML = `${tabRow}
  ${filterRow}
  ${_strip}
  <div class="market-pane">${paneHtml}</div>`; /* v129.47 deal/trader strip on top */
  loadPlayerMarket();
}
let marketTableMissing = false;
async function loadPlayerMarket(){
  const el=$('#player-market'); if(!el) return;
  let rows='', note='';
  if(sb){ try{ const { data } = await sb.from('market_listings').select('*').order('created_at',{ascending:false}).limit(10); marketTableMissing=false; rows=(data||[]).map(l=>{ const it=findItem(l.item_id); const mine = !!(user && l.seller_id && String(l.seller_id)===String(user.id)); /* v112 — a trader weapon listed BEFORE the resale block: hidden from buyers (no buy button anywhere), but the seller still sees their own row so they can cancel it and reclaim the item. The row itself is NEVER deleted by this client. */ if(it && it.kind==='trader' && !mine) return ''; return `<div class="market-row"><span class="market-row-text">${it?it.name:'عنصر'} — ${fmt(l.price)} ${goldIcon()} <span class="market-seller">(البائع: ${l.seller_name||'لاعب'})</span>${mine?' — عرضك':''}${(it && it.kind==='trader')?' — سلاح تاجر: لا يُباع هنا':''}</span> ${mine?`<button class="btn small ghost" onclick="window.__cancelListing('${l.id}')">إلغاء العرض</button>`:`<button class="btn small" onclick="window.__buyListing('${l.id}')" ${Math.round(num(state.gold,0))<Math.round(num(l.price,0))?'disabled':''}>${Math.round(num(state.gold,0))<Math.round(num(l.price,0))?'تحتاج '+fmt(l.price)+' ذهب':'شراء'}</button>`}</div>`; }).join(''); }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); marketTableMissing=true; } }
  else note='<p class="muted">السوق غير متاح حالياً.</p>';
  if(marketTableMissing) note='<p class="muted">السوق غير متاح حالياً.</p>';
  el.innerHTML = (rows || (note || '<p class="muted">لا توجد عروض من لاعبين آخرين الآن.</p>')) + (rows?note:'') +
    `<details class="notices-old"><summary>اعرض للبيع</summary><p>${state.inventory.map(id=>{ const it=findItem(id); if(!it || it.kind==='trader' || storeGoldValue(it)<=0) return ''; if(Object.values(state.equipped||{}).includes(id)) return ''; /* v129.56.12 equipped never in sell list */ const _e=Math.max(0,Math.round(num((state.enhance||{})[id],0))); return `<button class="btn small" onclick="window.__listItem('${id}')">${it.name}${_e?' +'+_e+' (معزَّز — لا يُعرض)':''}</button>`; }).join(' ').trim()||'لا شيء قابل للعرض'}</p></details>`;
}
function todayDeal(){ return (D.deals&&D.deals.length) ? D.deals[Math.floor(Date.parse(cairoDateStr()+'T12:00:00Z')/864e5)%D.deals.length] : null; } /* v129.56.5 playtest: one deal source for card + charge */
function dealPriceTxt(it){ const d=todayDeal(); return (d && d.itemId===it.id && it.kind==='gold') ? fmt(d.price)+' '+goldIcon()+' <s>'+fmt(it.price)+'</s> عرض اليوم -40%' : fmt(it.price)+' '+(it.kind==='shard'?SHARD_GEM:goldIcon()); }
window.__buy = async (id)=>{ /* v129.41 C2: price/kind from catalog, deal recomputed */
  const it = findItem(id);
  if(!it || (it.kind!=='gold' && it.kind!=='shard')) return toast('غير موجود');
  if((state.inventory||[]).includes(id)) return toast('تملكه بالفعل ✓');
  if(state.level < marketReqLevel(it)) return toast('تحتاج مستوى '+marketReqLevel(it)+' لشراء هذا');
  let price = Math.max(0, Math.round(num(it.price, 0)));
  const _deal = (D.deals&&D.deals.length) ? D.deals[Math.floor(Date.parse(cairoDateStr()+'T12:00:00Z')/864e5)%D.deals.length] : null; /* v129.47 Cairo deal day */
  if(_deal && _deal.itemId===id) price = Math.max(0, Math.round(num(_deal.price, price)));
  if(price<=0) return toast('غير موجود');
  if(it.kind==='gold' && Math.round(num(state.gold,0))<price) return toast('ذهب غير كافٍ');
  if(it.kind==='shard' && Math.round(num(state.shards,0))<price) return toast('شظايا غير كافية');
  const _txn = await nfItemTxn('buy', id); if(!_txn) return; if(!_txn.fallback && _txn.price>0) price=_txn.price; /* v129.43 */
  if(it.kind==='gold'){ if(Math.round(num(state.gold,0))<price) return toast('ذهب غير كافٍ'); state.gold=Math.round(num(state.gold,0))-price; }
  else { if(Math.round(num(state.shards,0))<price) return toast('شظايا غير كافية'); state.shards=Math.round(num(state.shards,0))-price; }
  state.inventory.push(id);
  if((D.weapons||[]).find(w=>w.id===id)) state.boughtWeapon=true;
  logActivity('اشتريت «'+it.name+'»');
  renderTop(); renderMarket(); toast(_deal&&_deal.itemId===id?'تم الشراء بعرض اليوم -40%: خصم '+price+' بدل '+Math.round(num(it.price,0))+' ذهب':'تم الشراء!'); saveOrWarn(); /* v129.53 render-first */
};
/* v128 — buy a potion. Energy potions grant instantly (capped at max
   energy). Timed potions set state.potions[cat] = { id, until } for 4h —
   ONE active per category: buying another of the same category replaces
   it (fresh 4h). NEVER grants scrap or shards. */
window.__buyPotion = async (id)=>{
  const p = potionDef(id);
  if(!p) return toast('جرعة غير موجودة');
  if(state.level < p.level) return toast('تحتاج مستوى '+p.level+' لهذه الجرعة');
  if(p.cat==='energy'){
    const maxE = Math.max(1, Math.round(num(state.maxEnergy, 20)));
    const curE = Math.max(0, Math.round(num(state.energy, 0)));
    /* v129.1 — full-energy guard BEFORE any charge: buying an energy potion
       at full energy used to deduct gold/shards and toast success while
       adding 0 (Mina's phone 20:50: 500 gold gone, energy stayed 71/71). */
    const gain = p.refill ? (maxE - curE) : Math.min(Math.max(0, Math.round(num(p.amount, 0))), maxE - curE);
    if(gain <= 0) return toast('طاقتك ممتلئة — لا تحتاج جرعة');
    /* v129.1 — daily cap (Mina's decision 2026-12-07: 5 energy potions/day,
       all three instant kinds share one counter). Refused buys never count. */
    if(potionEnergyLeft() <= 0) return toast('وصلت للحد اليومي — 5 جرعات طاقة في اليوم');
  }
  const cost=potionPrice(p);
  if(p.kind==='gold' && state.gold<cost) return toast('ذهب غير كافٍ');
  if(p.kind==='shard' && state.shards<cost) return toast('شظايا غير كافية — احصل عليها من متجر الشحن (تجريبي)');
  if(p.kind==='gold') state.gold-=cost; else state.shards-=cost;
  if(p.cat==='energy'){
    const maxE = Math.max(1, Math.round(num(state.maxEnergy, 20)));
    if(p.refill){ state.energy = maxE; }
    else state.energy = Math.max(0, Math.min(maxE, Math.round(num(state.energy, 0)) + Math.max(0, Math.round(num(p.amount, 0)))));
    potionEnergyDayBump(); /* v129.1 — counts successful purchases only */
    logActivity('شربت «'+p.name+'»');
    await saveCloud(); renderTop(); renderMarket(); toast('شربت «'+p.name+'»! طاقتك الآن '+state.energy+'/'+maxE);
    return;
  }
  const prev = potionActive(p.cat);
  state.potions[p.cat] = { id:p.id, until:Date.now() + Math.max(0, Math.round(num(p.durH, 4)))*3600e3 };
  logActivity('فعّلت جرعة «'+p.name+'» (4 ساعات)');
  await saveCloud(); renderTop(); renderMarket();
  toast(prev && prev.id!==p.id ? '«'+p.name+'» نشطة الآن 4 ساعات — استبدلت «'+prev.name+'»' : '«'+p.name+'» نشطة الآن لمدة 4 ساعات!');
};
window.__craft = async (id)=>{ const _cd=(D.crafted||[]).find(c=>c.id===id); if(!_cd) return toast('غير موجود'); const scrap=_cd.scrap, gold=_cd.gold; if((state.inventory||[]).includes(id)) return toast('صنعته بالفعل ✓'); if((state.scrap||0)<scrap) return toast('أحجار الظل غير كافية ('+scrap+' مطلوبة)'); const payGold=forgeGoldCost(gold); /* v125 — forge: the GOLD part is discounted (-5%/level, cap -50%); the stone part is never discounted */ if(state.gold<payGold) return toast('ذهب غير كافٍ'); state.scrap-=scrap; state.gold-=payGold; state.inventory.push(id); await saveCloud(); renderTop(); renderMarket(); toast('صنعت قطعة ملحمية!'+(payGold<num(gold,0)?' ('+hideoutRoomName('forge')+' وفّر لك '+(num(gold,0)-payGold)+' ذهب)':'')); /* v129.17 (market audit نصوص-م3) — لا إنجليزية في توست الصناعة؛ كل القطع المصنوعة فئتها «ملحمي» أصلاً */ };
/* v69 — permanent shadow-stone sink: stones otherwise die after ~1 week
   (lifetime need 56, income ~85/week), so players can always trade
   10 stones for 500 gold, as often as they like. Stones NEVER convert
   to shards — that would farm the premium currency. */
window.__exchangeStones = async ()=>{ const N=10, GOLD=Math.max(500, Math.round(stoneBundlePrice(10,state.level)*0.5/10)*10); /* v129.54 fair exchange */ if((state.scrap||0)<N) return toast('أحجار الظل غير كافية (تحتاج '+N+')'); state.scrap-=N; state.gold+=GOLD; const exBonus=trackGold(GOLD); await saveCloud(); renderTop(); renderMarket(); toast('استبدلت '+N+' بـ '+(GOLD+exBonus)+' ذهب'); };
/* v69 — player-market cap: a listing may not exceed 2× the item's store
   gold price, and shard-bought / priceless items cannot be listed at
   all (they used to be buyable with trivial gold — an account-transfer
   channel). The cap is computed once, shown in the modal, and enforced
   again at confirm time (a tampered price is clamped, not rejected). */
function storeGoldValue(it){ if(!it) return 0; if(it.kind==='shard') return 0; /* v112 — trader weapons are NEVER listable in the player market (Mina 2026-12-06 «امنع بيع أسلحة التاجر في السوق»): rotation exclusivity (v55 «EXCLUSIVE … never sold in the Market»). Gold AND shard. NPC selling (sellInfo) is untouched — this block is listing only. */ if(it.kind==='trader') return 0; if(it.kind==='gold') return num(it.price, 0); /* v112 — crafted value counts the stones too (market audit #5): c4 is 8000 gold + 12🪨 (600) = 8600 goldEq (v129.26.1 audit) — the listing cap is 2× the true cost, like every gold item. */ if(it.kind==='craft') return num(it.gold, 0) + num(it.scrap, 0)*50; return 0; }
window.__listItem = async (id)=>{ const it=findItem(id); if(!it) return toast('عنصر غير موجود'); if(!(state.inventory||[]).includes(id)) return toast('لا تملك هذا العنصر'); if(Object.values(state.equipped||{}).includes(id)) return toast('العنصر مجهَّز — انزعه أولاً قبل عرضه للبيع'); /* v129.56.12 */ const _enh=Math.max(0,Math.round(num((state.enhance||{})[id],0))); if(_enh>0) return toast('العنصر معزَّز +'+_enh+' ولا يُعرض في سوق اللاعبين حتى لا يضيع التعزيز؛ بيعه للمتجر يعيد جزءاً من التعزيز'); /* v129.56.1: enhanced items are never listed — escrow wiped the enhancement silently, even on cancel */ const cap=storeGoldValue(it)*2; if(cap<=0) return toast('قطع الشظايا والقطع الحصرية لا تُعرض في سوق اللاعبين'); window.__pendingListId=id; window.__pendingListCap=cap; showModal('<h3>اعرض «'+it.name+'» للبيع</h3><p class="muted">الحد الأقصى للسعر: '+cap+' '+goldIcon()+' (ضعف سعر المتجر)</p><p class="muted">السلعة تُحذف من مخزونك حتى تُباع أو تُلغى.</p><label>سعر البيع بالذهب<input id="list-price" type="number" min="1" max="'+cap+'" value="'+Math.min(500, cap)+'"></label><button class="btn primary" onclick="window.__confirmListItem()">تأكيد العرض</button>'); };
window.__confirmListItem = async ()=>{ const id=window.__pendingListId; if(!id) return toast('اختر عنصراً أولاً'); const it=findItem(id); if(!it) return toast('عنصر غير موجود'); if(!(state.inventory||[]).includes(id)) return toast('لا تملك هذا العنصر'); const _enh=Math.max(0,Math.round(num((state.enhance||{})[id],0))); if(_enh>0) return toast('العنصر معزَّز +'+_enh+' ولا يُعرض في سوق اللاعبين حتى لا يضيع التعزيز؛ بيعه للمتجر يعيد جزءاً من التعزيز'); /* v129.56.1: enhanced items are never listed — escrow wiped the enhancement silently, even on cancel */ const cap=storeGoldValue(it)*2; let price=Math.max(1, parseInt(($('#list-price')||{}).value,10)||500); if(cap>0 && price>cap){ price=cap; toast('السعر تجاوز الحد الأقصى — تم ضبطه على '+cap+' ذهب'); } if(cap<=0) return toast('هذا العنصر لا يُعرض في سوق اللاعبين'); if(!sb || !user) return toast('سوق اللاعبين يحتاج اتصالاً بالسحابة — لم يتم العرض'); $('#modal').classList.add('hidden');
  /* v69 (playtest #2) — duplication guard: the item leaves the seller's
     inventory FIRST (slot cleared + cloud save), and only then is the
     listing row written. If the insert fails, the item is rolled back
     into the inventory — so a listing can never exist while the seller
     still holds the item, and a failed save can never duplicate it. */
  /* v129.11 (L-19) — سجل معلّق قبل إفراغ المخزون: إن أُغلق التبويب قبل
     الـ insert يعيد الإقلاع العنصر. */
  state.pendingMarket = { kind:'list', itemId:id, price, at:Date.now() };
  toast('جارٍ عرض السلعة في سوق اللاعبين…'); const _pm=$('#player-market'); if(_pm) _pm.innerHTML='<p class="muted">جارٍ عرض السلعة…</p>'; /* v129.56 playtest: no silent-looking delay */
  await saveCloud(); /* flush: market_list_item escrows from the SERVER snapshot inventory */
  const wasEquipped = Object.keys(state.equipped||{}).filter(k=>state.equipped[k]===id);
  const _lr = await nfRpcCall('market_list_item', { p_item_id:id, p_price:price });
  if(_lr.missing){
    /* pre-SQL30 fallback: direct insert, item removed locally first */
    wasEquipped.forEach(k=>{ state.equipped[k]=null; });
    state.inventory=state.inventory.filter(x=>x!==id);
    await saveCloud();
    try{ const { error:_ie } = await sb.from('market_listings').insert({ seller_id:user.id, seller_name:state.name, item_id:id, price }); if(_ie) throw _ie; }
    catch(e){ state.pendingMarket=null; if(!(state.inventory||[]).includes(id)) state.inventory.push(id); wasEquipped.forEach(k=>{ state.equipped[k]=id; }); await saveCloud(); loadPlayerMarket(); return toast('تعذّر العرض — عاد العنصر إلى مخزونك'); }
  } else if(!_lr.ok){
    state.pendingMarket=null; await saveCloud(); loadPlayerMarket();
    return toast(_lr.error==='already_listed' ? 'هذا العنصر معروض بالفعل' : _lr.error==='enhanced_item' ? 'العنصر معزَّز +'+Math.max(1,Math.round(num((state.enhance||{})[id],0)))+' ولا يُعرض في سوق اللاعبين حتى لا يضيع التعزيز؛ بيعه للمتجر يعيد جزءاً من التعزيز' : 'تعذّر العرض — العنصر ما زال في مخزونك'); /* v129.56.1 */
  } else {
    wasEquipped.forEach(k=>{ state.equipped[k]=null; });
    state.inventory=state.inventory.filter(x=>x!==id);
  }
  state.pendingMarket = null;
  await saveCloud();
  loadPlayerMarket(); toast('تم عرض السلعة في سوق اللاعبين بـ '+price+' ذهب'); };
/* v69 (playtest #2) — cancel my own listing: the row is deleted and the
   item returns to my inventory. */
window.__cancelListing = async (lid)=>{ if(!sb || !user) return toast('إلغاء العرض يحتاج اتصالاً بالسحابة'); let row=null; try{ const { data, error } = await sb.from('market_listings').select('seller_id,item_id').eq('id', lid).maybeSingle(); if(error) throw error; row=data; }catch(e){ return toast('تعذّر إلغاء العرض'); } if(!row) return toast('العرض غير موجود — ربما بِيع بالفعل'); if(String(row.seller_id)!==String(user.id)) return toast('هذا ليس عرضك'); state.pendingMarket = { kind:'cancel', itemId:row.item_id, listingId:String(lid), at:Date.now() }; toast('جارٍ إلغاء العرض…'); const _pm2=$('#player-market'); if(_pm2) _pm2.innerHTML='<p class="muted">جارٍ إلغاء العرض…</p>'; await saveCloud(); /* v129.56 immediate feedback */
  const _cr = await nfRpcCall('market_cancel_listing', { p_listing_id:lid });
  let _cancelOk = !!_cr.ok;
  if(_cr.missing){ const { data:del, error:delErr } = await sb.from('market_listings').delete().eq('id', lid).eq('seller_id', user.id).select('id'); _cancelOk = !delErr && !!del && del.length===1; }
  if(!_cancelOk){ state.pendingMarket=null; await saveCloud(); loadPlayerMarket(); return toast(_cr.error==='already_sold' ? 'بِيع هذا العرض بالفعل' : 'تعذّر إلغاء العرض'); } if(row.item_id && !(state.inventory||[]).includes(row.item_id)) state.inventory.push(row.item_id); state.pendingMarket = null; await saveCloud(); loadPlayerMarket(); toast('أُلغي العرض وعاد العنصر إلى مخزونك'); };
window.__buyListing = async (lid)=>{ /* v129.41 C2/M6: everything from server row */
  if(!sb || !user) return toast('سوق اللاعبين يحتاج اتصالاً بالسحابة');
  let row=null;
  try{ const { data, error } = await sb.from('market_listings').select('*').eq('id', lid).maybeSingle(); if(error) throw error; row=data; }catch(e){ return toast('تعذّر إتمام الشراء — حاول لاحقاً'); }
  if(!row) { loadPlayerMarket(); return toast('بِيع هذا العرض بالفعل — جرّب عرضاً آخر'); }
  const it = findItem(row.item_id);
  if(!it) return toast('عنصر غير معروف');
  if(it.kind==='trader') return toast('أسلحة التاجر لا تُباع في سوق اللاعبين');
  if(String(row.seller_id)===String(user.id)) return toast('لا يمكنك شراء عرضك الخاص');
  if((state.inventory||[]).includes(row.item_id)) return toast('تملك هذا العنصر بالفعل');
  const price = Math.round(num(row.price, 0));
  if(price<=0 || price > storeGoldValue(it)*2) return toast('سعر العرض غير صالح');
  if(Math.round(num(state.gold,0))<price) return toast('ذهب غير كافٍ');
  state.pendingMarket = { kind:'buy', itemId:row.item_id, listingId:String(lid), sellerId:row.seller_id, price, at:Date.now() };
  await saveCloud();
  let bought=false;
  try{ const { data:rpcData, error:rpcErr } = await sb.rpc('market_buy_listing', { p_listing_id: lid });
    if(rpcErr) throw rpcErr;
    if(rpcData && rpcData.ok && rpcData.item_id===row.item_id && Math.round(num(rpcData.price,0))===price) bought=true;
    else { state.pendingMarket=null; await saveCloud(); loadPlayerMarket(); return toast(rpcData && rpcData.error==='already_owned' ? 'تملك هذا العنصر بالفعل' : rpcData && rpcData.error==='insufficient' ? 'ذهب غير كافٍ' : 'بِيع هذا العرض بالفعل — جرّب عرضاً آخر'); }
  }catch(e){ state.pendingMarket=null; await saveCloud(); loadPlayerMarket(); return toast('تعذّر إتمام الشراء — حاول لاحقاً'); } /* v129.47 no direct-delete fallback */
  if(!bought) return toast('تعذّر إتمام الشراء — حاول لاحقاً');
  state.gold=Math.round(num(state.gold,0))-price;
  if(!(state.inventory||[]).includes(row.item_id)) state.inventory.push(row.item_id);
  if((D.weapons||[]).find(w=>w.id===row.item_id)) state.boughtWeapon=true;
  state.pendingMarket = null;
  await saveCloud(); renderTop(); loadPlayerMarket();
  toast('اشتريت السلعة من لاعب آخر!');
};
function renderCompanions(){
  /* v110 — the flash offer shows the player's faction ATTACK companion
     (was the shared shadow wolf); the list below shows ONLY the
     player's current faction's 6 companions (same filter pattern as
     the v109 skins filter). */
  const fc = compByRole(state.faction, 'attack') || D.companions[2];
  const flashOwned = (state.companions||[]).includes(fc.id);
  $('#screen-companions').innerHTML = screenHead('companions') + hubTabsHtml('maqarr','companions') + '' + `
  <div class="companion-list">` +
    D.companions.filter(c=>c.faction===state.faction || (c.faction==='trader' && (state.companions||[]).includes(c.id))).map(c=>{ /* v129.22 — owned بومة القافلة shows in مقرّي too (faction-neutral) */ const owned=state.companions.includes(c.id); const lvl=compLevel(c.id); const power=c.faction==='trader'?0:companionPower(c, lvl);
      /* v112 — the «حصري للشحن» badge is gone: the price in gems is now
         shown on the button itself, which already conveys it (Mina:
         the word «اشحن» must not appear on anything). */
      const badges = '';
      let action='';
      /* v129.25 — plain short «ترقية» button (spec §4, Mina's rule: no
         prices on buttons); gate-locked = disabled + one small line. */
      if(owned){ const upCost = lvl>=10 ? null : compUpgradeCost(lvl+1); const gateLocked = !!upCost && Math.max(1, Math.round(num(state.level, 1))) < upCost.reqLevel;
        action=`<div class="equip-actions"><button class="btn" ${state.activeCompanion===c.id?'disabled':''} onclick="window.__activateComp('${c.id}')">${state.activeCompanion===c.id?'نشط':'تفعيل'}</button>${lvl>=10?'<button class="btn small" disabled>الحد الأقصى</button>':`<button class="btn small" ${gateLocked?'disabled ':''}onclick="window.__upgradeComp('${c.id}')">ترقية</button>`}</div>${gateLocked?`<p class="req-level comp-gate">يتطلب مستوى لاعب ${upCost.reqLevel}</p>`:''}`; }
      else if(c.id===fc.id && !flashOwned){ action=(Math.round(num(state.gold,0))<600||Math.round(num(state.scrap,0))<4)?'<button class="btn" disabled>عرض: تحتاج 600 ذهب + 4 أحجار</button>':'<button class="btn buy-gold buy-btn" onclick="window.__flash()">عرض · <s>900</s> 600 '+goldIcon()+' + 4 أحجار</button>'; }
      else { const bal=c.kind==='shard'?Math.round(num(state.shards,0)):Math.round(num(state.gold,0)); action= bal<c.price ? `<button class="btn" disabled>تحتاج ${fmt(c.price)} ${c.kind==='shard'?'شظية':'ذهب'}</button>` : `<button class="btn buy-gold buy-btn" onclick="window.__recruit('${c.id}')">تجنيد · ${fmt(c.price)} ${c.kind==='shard'?SHARD_GEM:goldIcon()}</button>`; }
      return `<div class="card comp-card${c.kind==='shard'?' legendary':''}"><div class="comp-img-wrap">${imgTag(c.img,'comp-img',c.name)}${badges}${power>0?`<span class="power-chip">${ic('swords')} قوة ${power}</span>`:'<span class="power-chip">+'+Math.round(stoneBonusRate()*100)+'% أحجار</span>'}</div>
      <h3 class="comp-name">${c.name}</h3><p class="comp-bonus">${compBonusText(c, lvl)}${owned?' · مستوى '+lvl:''}</p>
      ${action}</div>`; }).join('') + `</div>`;
}
window.__recruit = (id)=>{ const def=(D.companions||[]).find(c=>c.id===id); if(!def || def.faction!==state.faction) return toast('مرافق غير متاح لفصيلك'); if((state.companions||[]).includes(id)) return toast('لديك هذا المرافق بالفعل'); const price=Math.max(0,Math.round(num(def.price,0))); const cur=(D.companions||[]).find(c=>c.id===state.activeCompanion); const curLvl=cur?Math.max(1,Math.round(num((state.companionLevels||{})[cur.id],1))):0;
  showModal('<h3>تجنيد «'+def.name+'»</h3><p>السعر: <b>'+price.toLocaleString('en-US')+' '+(def.kind==='shard'?'شظية':'ذهب')+'</b> · يبدأ مستوى 1 · '+compBonusText(def,1)+'</p>'+(cur?'<p class="req-lock">تنبيه: مرافقك النشط الآن «'+cur.name+'» مستوى '+curLvl+'. التفعيل الفوري سيبدّله بمرافق مستوى 1.</p>':'<p>سيصبح مرافقك النشط.</p>')+'<button class="btn primary" onclick="window.__confirmRecruit(\''+id+'\',1)">'+(cur?'جنّد وفعّله بدلاً من «'+cur.name+'»':'جنّد وفعّله')+'</button>'+(cur?' <button class="btn" onclick="window.__confirmRecruit(\''+id+'\',0)">جنّد بدون تفعيل</button>':'')+' <button class="btn" onclick="document.getElementById(\'modal\').classList.add(\'hidden\')">إلغاء</button>'); }; /* v129.56.10 confirm + active-switch warning */
window.__confirmRecruit = async (id, activate)=>{ const def=(D.companions||[]).find(c=>c.id===id); if(!def || def.faction!==state.faction) return toast('مرافق غير متاح لفصيلك'); if((state.companions||[]).includes(id)) return toast('لديك هذا المرافق بالفعل'); const price=Math.max(0,Math.round(num(def.price,0))), kind=def.kind; if(kind==='gold'&&Math.round(num(state.gold,0))<price) return toast('ذهب غير كافٍ'); if(kind==='shard'&&Math.round(num(state.shards,0))<price) return toast('شظايا غير كافية'); const prev=(D.companions||[]).find(c=>c.id===state.activeCompanion); if(kind==='gold') state.gold=Math.round(num(state.gold,0))-price; else state.shards=Math.round(num(state.shards,0))-price; state.companions.push(id); state.companionLevels=state.companionLevels||{}; state.companionLevels[id]=1; if(activate||!state.activeCompanion) state.activeCompanion=id; refreshMaxEnergy(true); document.getElementById('modal').classList.add('hidden'); await saveCloud(); renderTop(); renderCompanions(); toast('تم تجنيد «'+def.name+'» مستوى 1'+(state.activeCompanion===id?' — وهو النشط الآن'+(prev&&prev.id!==id?' بدلاً من «'+prev.name+'»':''):' — النشط يبقى «'+(prev?prev.name:'')+'»')); };
window.__activateComp = async id=>{ if(!(state.companions||[]).includes(id)) return toast('لا تملك هذا المرافق'); if(state.activeCompanion===id) return toast('هذا المرافق نشط بالفعل'); state.activeCompanion=id; refreshMaxEnergy(true); await saveCloud(); renderTop(); renderCompanions(); toast('فعّلت المرافق'); };
/* v129.25 — upgrade opens a one-line confirm (same pattern as
   __enhance): displayed = deducted, both from compUpgradeCost. */
window.__upgradeComp = id=>{ const c=D.companions.find(x=>x.id===id); if(!c) return toast('غير موجود'); if(!(state.companions||[]).includes(id)) return toast('لا تملك هذا المرافق'); const lvl=compLevel(id); if(lvl>=10) return toast('وصل للحد الأقصى 10'); const cost=compUpgradeCost(lvl+1); if(Math.max(1, Math.round(num(state.level, 1)))<cost.reqLevel) return toast('يتطلب مستوى لاعب '+cost.reqLevel); const goldOk=Math.round(num(state.gold,0))>=cost.gold; const stonesOk=Math.round(num(state.scrap,0))>=cost.stones; const warn=!goldOk?'ذهب غير كافٍ':(!stonesOk?'أحجار الظل غير كافية (لديك '+Math.round(num(state.scrap,0))+')':''); showModal('<h3>ترقية «'+c.name+'»</h3><p>الترقية إلى مستوى '+(lvl+1)+': <b'+(goldOk?'':' class="req-lock"')+'>'+cost.gold.toLocaleString('en-US')+' ذهب</b>'+(cost.stones>0?' + <b'+(stonesOk?'':' class="req-lock"')+'>'+cost.stones+' أحجار ظل</b>':'')+' — '+compBonusText(c, lvl+1)+'</p>'+(warn?'<p class="req-lock">'+warn+'</p>':'')+'<button class="btn primary" '+(goldOk&&stonesOk?'':'disabled ')+'onclick="window.__confirmUpgradeComp(\''+id+'\')">رقِّ</button> <button class="btn" onclick="document.getElementById(\'modal\').classList.add(\'hidden\')">إلغاء</button>'); };
window.__confirmUpgradeComp = async id=>{ const c=D.companions.find(x=>x.id===id); if(!c) return toast('غير موجود'); if(!(state.companions||[]).includes(id)) return toast('لا تملك هذا المرافق'); const lvl=compLevel(id); if(lvl>=10) return toast('وصل للحد الأقصى 10'); const cost=compUpgradeCost(lvl+1); if(Math.max(1, Math.round(num(state.level, 1)))<cost.reqLevel) return toast('يتطلب مستوى لاعب '+cost.reqLevel); if(Math.round(num(state.gold,0))<cost.gold) return toast('ذهب غير كافٍ'); if(Math.round(num(state.scrap,0))<cost.stones) return toast('أحجار الظل غير كافية (لديك '+Math.round(num(state.scrap,0))+')'); /* atomic: both checks passed before any deduction */ state.gold=Math.round(num(state.gold,0))-cost.gold; state.scrap=Math.round(num(state.scrap,0))-cost.stones; state.companionLevels[id]=lvl+1; refreshMaxEnergy(true); await saveCloud(); renderTop(); renderCompanions(); document.getElementById('modal').classList.add('hidden'); toast('تمت ترقية المرافق إلى مستوى '+(lvl+1)+' — القوة الآن '+companionPower(c, lvl+1)); };
/* v129.20 — hideout rework (Mina 2026-12-12 «تطوير في المخبأ بيزيد
   بسرعة», spec hideout-rework-2026-12-12): ONE equation on the §2.6
   yardstick — cost to REACH building level n = D(n) days of casual
   income at the player-level gate, rounded to 10. Same table for all
   8 rooms. Build time 5min→72h, ONE builder, shard speedup
   1◆/started remaining hour (max 72◆). No shadow stones (enhance
   consumes them; hideout never mints/consumes scrap). */
const HIDEOUT_LEVELS = [null,
  { gate:1,  days:0.1,  cost:560,    mins:5 },
  { gate:3,  days:0.2,  cost:1200,   mins:15 },
  { gate:5,  days:0.35, cost:2250,   mins:30 },
  { gate:8,  days:0.6,  cost:4240,   mins:60 },
  { gate:12, days:1.0,  cost:7950,   mins:120 },
  { gate:18, days:1.6,  cost:14960,  mins:240 },
  { gate:25, days:2.5,  cost:27010,  mins:480 },
  { gate:35, days:4.0,  cost:51870,  mins:960 },
  { gate:50, days:6.0,  cost:99870,  mins:1920 },
  { gate:70, days:9.0,  cost:201110, mins:4320 }];
const HIDEOUT_BOOST_LEVELS = [
  { gate:5,  cost:5000,  mins:60 },
  { gate:15, cost:15000, mins:240 },
  { gate:30, cost:40000, mins:720 }];
function hideoutLevelDef(toLevel){ const n=Math.round(num(toLevel,0)); return (n>=1 && n<=10) ? HIDEOUT_LEVELS[n] : null; }
function hideoutBoostDef(toLevel){ const n=Math.round(num(toLevel,0)); return (n>=1 && n<=3) ? HIDEOUT_BOOST_LEVELS[n-1] : null; }
/* Cost of the NEXT upgrade from `level` (0 at cap). */
function hideoutCost(level){ const d=hideoutLevelDef(Math.round(num(level,0))+1); return d ? d.cost : 0; }
/* Pre-v129.20 formula — ONLY for the v112 over-cap refund in sanitize. */
function hideoutLegacyCost(level){ return Math.round(384 * Math.pow(1.76, Math.max(0, level-1))); }
function hideoutBuildName(b, s){
  if(!b) return '';
  if(b.kind==='boost') return { gold:'عقود ذهبية', xp:'خبرة مضاعفة', train:'تدريب أرخص' }[b.id] || b.id;
  return hideoutRoomName(b.id, s && s.faction);
}
function hideoutDurationText(mins){
  mins = Math.max(1, Math.round(num(mins, 1)));
  if(mins<60) return mins===5 ? '5 دقائق' : mins+' دقيقة';
  const h = Math.round(mins/60);
  if(h<24) return h===1 ? 'ساعة' : h===2 ? 'ساعتان' : h+' ساعات';
  const d = Math.floor(h/24), rh = h%24;
  return (d===1?'يوم':d===2?'يومان':d+' أيام') + (rh?' و'+rh+' ساعة':''); /* v129.36 no 1.3333 days */
}
function hideoutRemainText(endsAt, now){
  const ms = Math.max(0, Math.round(num(endsAt,0)) - (now||Date.now()));
  const mins = Math.ceil(ms/60000);
  if(mins>=1440){ const d=Math.floor(mins/1440), h=Math.floor((mins%1440)/60); return d+(d===1?' يوم':' أيام')+(h?' و'+h+'س':''); }
  if(mins>=60) return Math.floor(mins/60)+'س '+(mins%60)+'د';
  return mins+'د';
}
function hideoutSpeedupPrice(b, now){
  if(!b) return 0;
  const ms = Math.max(0, Math.round(num(b.endsAt,0)) - (now||Date.now()));
  return Math.min(72, Math.max(1, Math.ceil(ms/3600e3)));
}
/* Validate + complete the builder slot. Returns the completed build
   {kind,id,toLevel} or null. Tamper rules (spec §5): duration must
   equal the table exactly (else endsAt resets to startedAt+duration);
   startedAt in the future is pulled back to now (no instant finish);
   toLevel must be exactly current+1 (else the slot is dropped).
   Completion applies the level ONCE, syncs mirrors, queues a notice
   toast for the next hideout render. Called from sanitizeState (so
   load + every renderTop), renderHideout and go(). */
function hideoutBuildTick(s, now){
  s = (s && typeof s==='object') ? s : state;
  if(!s || !s.hideout) return null;
  let b = s.hideout.building;
  if(!b || typeof b!=='object'){ s.hideout.building = null; return null; }
  now = now || Date.now();
  const isRoom = b.kind==='room' && HIDEOUT_ROOM_IDS.includes(b.id);
  const isBoost = b.kind==='boost' && ['gold','xp','train'].includes(b.id);
  const def = isRoom ? hideoutLevelDef(b.toLevel) : isBoost ? hideoutBoostDef(b.toLevel) : null;
  const cur = isRoom ? Math.max(0, Math.min(10, Math.round(num(s.hideout.rooms && s.hideout.rooms[b.id], 0))))
    : isBoost ? Math.max(0, Math.min(3, Math.round(num(s.hideout.boosts && s.hideout.boosts[b.id], 0)))) : -1;
  if(!def || Math.round(num(b.toLevel,0)) !== cur+1){ s.hideout.building = null; return null; }
  let startedAt = Math.round(num(b.startedAt, 0));
  if(!startedAt || startedAt > now) startedAt = now;
  const durMs = def.mins*60000;
  let endsAt = Math.round(num(b.endsAt, 0));
  if(endsAt - startedAt !== durMs) endsAt = startedAt + durMs;
  b.startedAt = startedAt; b.endsAt = endsAt; b.toLevel = cur+1;
  if(now < endsAt) return null;
  if(isRoom){ s.hideout.rooms = s.hideout.rooms||{}; s.hideout.rooms[b.id] = cur+1; hideoutSyncMirrors(s); }
  else { s.hideout.boosts = s.hideout.boosts||{}; s.hideout.boosts[b.id] = cur+1; }
  s.hideout.building = null;
  s.hideout.buildDoneNotice = { name: hideoutBuildName(b, s), toLevel: cur+1 };
  return { kind:b.kind, id:b.id, toLevel:cur+1 };
}
/* v125 — hideout rooms (8): levels 0–10, same cost formula as the old
   buildings (hideoutCost(lvl) to go from lvl to lvl+1). Room names and
   descriptions resolve from the player's faction — the screen shows ONLY
   the current faction's names. Images reuse existing art only.
   BALANCE (Mina, hard rules): the hideout NEVER creates shadow stones —
   stones stay earned-only (dungeon/contracts/bosses). Gold production
   comes only from the vault (small, capped); the forge discounts only
   the GOLD part of crafting costs, never the stone part. */
const HIDEOUT_ROOM_IDS = ['vault','den','forge','watch','nemesis','moon','library','sanctum'];
function hideoutRoomLvl(k, s){ s = (s && typeof s==='object') ? s : state; const r = s && s.hideout && s.hideout.rooms; return Math.max(0, Math.min(10, Math.round(num(r && r[k], 0)))); }
function hideoutRoomDef(id){ return (typeof D!=='undefined' && D.hideoutRooms ? D.hideoutRooms : []).find(x=>x.id===id) || null; }
function hideoutRoomName(id, f){ const d=hideoutRoomDef(id); f = f || (state && state.faction) || 'shadow'; return (d && d.names && d.names[f]) || (d && d.names && d.names.shadow) || id; }
function hideoutRoomDesc(id, f){ const d=hideoutRoomDef(id); f = f || (state && state.faction) || 'shadow'; return (d && d.desc && d.desc[f]) || (d && d.desc && d.desc.shadow) || ''; }
function hideoutRoomImg(id, f){ f = f || (state && state.faction) || 'shadow';
  if(id==='vault') return hideoutImg('vault', f);
  if(id==='watch') return hideoutImg('watch', f); /* v126 — was hideoutImg('security'): the old security-building art reused for the watchtower; now its own tower image */
  if(id==='moon') return hideoutImg('altar', f);
  if(id==='den') return hideoutImg('den', f); /* v126 — was the gold companion's portrait */
  if(id==='forge') return hideoutImg('forge', f); /* v126 — was 'c1-night-king-blade' (a weapon) */
  if(id==='nemesis') return hideoutImg('nemesis', f); /* v126 — was the rival's portrait */
  if(id==='library') return hideoutImg('library', f); /* v126 — was 'w-enchanted-staff' (a weapon) */
  if(id==='sanctum') return hideoutImg('sanctum', f); /* v126 — was 'faction-'+f (the faction banner) */
  return 'hideout-vault'; }
/* Legacy mirrors: calcMaxEnergy / vaultProtected / hideoutSecLvl still read
   s.hideout.altar / .vault / .security — rooms are the source of truth and
   the mirrors are re-synced on load and on every upgrade. */
function hideoutSyncMirrors(s){ if(!s || !s.hideout) return; const r=s.hideout.rooms||{}; s.hideout.vault=Math.max(0, Math.min(10, Math.round(num(r.vault, 0)))); s.hideout.security=Math.max(0, Math.min(10, Math.round(num(r.watch, 0)))); s.hideout.altar=Math.max(0, Math.min(10, Math.round(num(r.moon, 0)))); }
function hideoutDenMult(s){ return 1 + 0.02*hideoutRoomLvl('den', s); } /* den: active companion's bonus +2%/level, cap +20% */
function forgeGoldCost(gold){ return Math.max(0, Math.round(num(gold, 0) * (1 - 0.05*hideoutRoomLvl('forge')))); } /* forge: GOLD part of crafting -5%/level, cap -50%; stones untouched */
/* v128 — potions: one timed buff per category (combat/wealth/war), stored
   as state.potions[cat] = { id, until } (ms timestamp). Energy potions are
   instant and leave no entry. NO potion grants scrap or shards — the
   catalog has no such field and __buyPotion never touches state.scrap /
   state.shards except as payment. */
const POTION_CATS = ['combat', 'wealth', 'war'];
function potionDef(id){ return (D.potions||[]).find(x=>x.id===id) || null; }
function potionActive(cat, s){
  s = (s && typeof s==='object') ? s : state;
  const p = s && s.potions && s.potions[cat];
  if(!p || !p.id) return null;
  if(Math.max(0, Math.round(num(p.until, 0))) <= Date.now()) return null;
  return potionDef(p.id);
}
function potionCombatMult(){ const a=potionActive('combat'); return (a && a.id==='p-dark-shadow') ? 1.10 : 1; } /* +10% PvP power */
function potionNemesisMult(){ const a=potionActive('combat'); return (a && a.id==='p-void-blood') ? 1.15 : 1; } /* +15% vs Nemesis */
function potionContractGoldMult(){ const a=potionActive('wealth'); return (a && a.id==='p-golden-contracts') ? 1.15 : 1; } /* +15% contract gold */
function potionXpMult(){ const a=potionActive('wealth'); return (a && a.id==='p-wisdom') ? 1.20 : 1; } /* +20% XP */
function potionWarMult(){ return potionActive('war') ? 1.10 : 1; } /* +10% war points */
function potionRemainText(until){
  const ms = Math.max(0, Math.round(num(until, 0)) - Date.now());
  const mins = Math.ceil(ms/60000);
  if(mins >= 60) return Math.floor(mins/60)+'س '+(mins%60)+'د';
  return mins+'د';
}
/* v129.1 — daily energy-potion cap (Mina's decision 2026-12-07: 5/day, all
   three instant kinds share ONE counter, same {date,count} day-key pattern
   as goldToday/friendDuelDay). Refused purchases never count — the counter
   bumps only after a successful grant in __buyPotion. */
const POTION_ENERGY_DAILY_CAP = 5;
function potionEnergyDayCount(s){
  s = (s && typeof s==='object') ? s : state;
  const d = (s && s.potionEnergyDay && typeof s.potionEnergyDay==='object') ? s.potionEnergyDay : null;
  if(!d || d.date !== todayStr()) return 0;
  return Math.max(0, Math.min(POTION_ENERGY_DAILY_CAP, Math.round(num(d.count, 0))));
}
function potionEnergyLeft(s){ return Math.max(0, POTION_ENERGY_DAILY_CAP - potionEnergyDayCount(s)); }
function potionEnergyDayBump(){
  const t = todayStr();
  if(!state.potionEnergyDay || typeof state.potionEnergyDay!=='object' || state.potionEnergyDay.date!==t) state.potionEnergyDay = { date:t, count:0 };
  state.potionEnergyDay.count = Math.max(0, Math.round(num(state.potionEnergyDay.count, 0))) + 1;
}
/* Active-buff chips for the top bar: full text in the main bar, icon-only
   (title tooltip) in the 44px slim bar where there is no room for text. */
function activeBuffChipsHtml(compact){
  if(!state) return '';
  const act = POTION_CATS.map(cat=>{ const a=potionActive(cat); if(!a) return null; const p=state.potions[cat]; return { a, label:a.short+' · '+potionRemainText(p.until) }; }).filter(Boolean);
  if(!act.length) return '';
  if(compact){
    /* v128 — the slim bar is a single thin 44px row at 390px and is already
       at capacity (back + avatar + title + gold + shards); three icon chips
       squeeze the shard number until it clips («1,000» → «,000», verified
       visually with the real «السوق» title). So the slim bar shows ONE flask
       — the first active buff — plus a ×N count when more than one is active;
       the full list with labels + timers stays in the main topbar. The chip's
       title lists every active buff. */
    const first = act[0];
    const all = act.map(x=>x.label).join('، ');
    return '<span class="buff-chip" title="'+all+'">'+imgTag(first.a.img,'buff-ic',first.a.name)+(act.length>1?'<b>×'+act.length+'</b>':'')+'</span>';
  }
  return act.map(x=>'<span class="buff-chip" title="'+x.a.name+'">'+imgTag(x.a.img,'buff-ic',x.a.name)+'<b>'+potionRemainText(x.until)+'</b></span>').join(''); /* v129.47 icon+time */
}
function sanctumWarMult(){ return 1 + 0.02*hideoutRoomLvl('sanctum'); } /* sanctum: war points +2%/level, cap +20% */
function nemesisRewardMult(){ const m=(1 + 0.05*hideoutRoomLvl('nemesis')) * (isFullMoonNow() ? (1 + 0.05*hideoutRoomLvl('moon')) : 1); return Math.min(2, m); } /* nemesis chamber +5%/level (cap +50%); moon altar adds +5%/level on Full Moon Friday; combined cap x2 */
function vaultInterestRate(){ return 30*hideoutRoomLvl('vault') /* v129.20 — 15 ← 30/ساعة/مستوى (spec §7: payback ~170d at new costs) */ /* v129.14 (L-9) — 5 ← 15 ذهب/ساعة/مستوى: الخزنة كانت فخ استثمار (عائد أقل من تكلفتها) */ * (isFullMoonNow() ? (1 + 0.05*hideoutRoomLvl('moon')) : 1); } /* vault: gold/hour, small; moon altar boosts it on Full Moon Friday */
function vaultInterestPending(){ const last=Math.max(0, Math.round(num(state && state.hideout && state.hideout.vaultAt, 0))); if(!last) return 0; const hrs=Math.min(8, Math.max(0, (Date.now()-last)/3600e3)); return Math.floor(hrs*vaultInterestRate()); } /* 8h accumulation cap */
function hideoutRoomCur(id){
  const lvl=hideoutRoomLvl(id);
  if(id==='vault') return 'يحمي '+vaultProtected()+' '+goldIcon()+' من الغارات · فائدة '+Math.round(vaultInterestRate())+' '+goldIcon()+'/ساعة';
  if(id==='den') return 'مرافقك النشط أقوى +'+Math.round((hideoutDenMult()-1)*100)+'%';
  if(id==='forge') return 'تخفيض تكلفة ذهب الصناعة '+(5*lvl)+'% · يفتح تطوير العتاد حتى +'+(lvl>=8?5:lvl>=6?4:lvl>=4?3:lvl>=2?2:1)+' · الأحجار كما هي';
  if(id==='watch') return lvl>0 ? 'يكشف قوة مالك الحي وفرصة فوزك في تفاصيل الأحياء' : 'ابنِه ليكشف قوة مالك الحي وفرصة فوزك قبل التحدي';
  if(id==='nemesis') return 'مكافآت خصمك الشخصي +'+Math.round((nemesisRewardMult()-1)*100)+'%';
  if(id==='moon') return '+'+(2*lvl)+' طاقة قصوى · المنجم يولّد '+(30*Math.max(1, lvl))+' '+goldIcon()+'/ساعة · ليلة البدر: فائدة الخزنة ومكافآت خصمك +'+(5*lvl)+'%';
  if(id==='library') return 'ذهب العقود +'+(2*lvl)+'%';
  if(id==='sanctum') return 'نقاط حرب فصيلك +'+(2*lvl)+'%';
  return ''; }
/* v43 — hideout boosts + gold mine. Boosts are permanent, 3 levels each,
   bought with gold: gold +10% contract gold/level, xp +10% XP/level,
   train −10% training cost/level. The mine pays the altar's real rate
   (30 gold/hour per altar level), accumulated honestly from the last
   collect timestamp, capped at 8 hours. */
function hideoutBoost(k){ if(!state||!state.hideout) return 0; const bought=Math.max(0,Math.min(3,Math.round(num(state.hideout.boosts&&state.hideout.boosts[k],0)))); const room={gold:'library',xp:'den',train:'forge'}[k]; return Math.max(bought, Math.min(3, Math.floor(hideoutRoomLvl(room)/3))); } /* v129.54 boosts merged into rooms */
function boostCost(lvl){ const d=hideoutBoostDef(Math.round(num(lvl,0))+1); return d ? d.cost : 0; } /* v129.20 — boosts in the builder system: 5k/15k/40k, gates 5/15/30, 1/4/12h */ /* v129.14 (L-9) — التعزيزات ×2: كانت 7,300 ذهب للثلاثة مقابل 654,000 لرفع الغرف الثماني إلى 10 — رخيصة بلا معنى. */
function trainCost(base){ return Math.min(30000, Math.max(1, Math.floor(8*Math.pow(1.38, Math.max(0, Math.round(num(base, 0))))*(1-0.10*hideoutBoost('train'))*(typeof factionBuffMult==='function'?factionBuffMult('train'):1)))); } /* v129.14 (M-12) — سقف 30,000 ذهب/نقطة: التكلفة كانت تنمو بلا سقف بينما دخل الذهب ثابت. */ /* v129.7 — council buff: leader's blessing −10% training cost */
/* v62 — per-level training cap: each level grants 5 training points
   (shared pool across the 5 stats). Computed from current base stats,
   never stored: trained = sum(base − 5), allowed = level × 5. Players
   already over the cap simply cannot train until their level allowance
   catches up; nothing trained is ever removed. Gold cost is unchanged. */
function trainedTotal(){ let t=0; ['attack','defense','speed','crit','stamina'].forEach(k=>{ t+=Math.max(0, Math.round(num((state.stats||{})[k], 5))-5); }); return t; }
function trainAllowed(){ return Math.max(1, Math.round(num(state.level, 1)))*5; }
function trainRemaining(){ return Math.max(0, trainAllowed()-trainedTotal()); }
/* v125-fix — the gold mine is restored (Mina: «اوك رجعة»): it pays
   30 gold/hour × moon-room level (the old altar rate), accumulated
   honestly from the last collect timestamp, capped at 8 hours
   (2,400 gold/day max at moon 10). The vault keeps its small interest
   on top of it. */
function mineRate(){ return 30*Math.max(1, hideoutRoomLvl('moon')); }
function minePending(){ const last=Math.max(0, Math.round(num(state.hideout.mineAt, 0))); if(!last) return 0; const hrs=Math.min(8, Math.max(0, (Date.now()-last)/3600e3)); return Math.floor(hrs*mineRate()); }
/* v114 — per-faction hideout art: each faction sees its own 3D art for the
   3 buildings (hideout-<building>-<faction>.webp). An unknown or missing
   faction falls back to the shared generic image, so nothing ever renders
   broken. Art only — no function, price or bonus change. */
const HIDEOUT_FACTIONS = ['shadow','tech','blood','void'];
function hideoutImg(k, f){ return HIDEOUT_FACTIONS.includes(f) ? 'hideout-'+k+'-'+f : 'hideout-'+k; }
function renderHideout(){
  /* v129.20 — complete offline builds + show the completion toast once. */
  hideoutBuildTick(state);
  if(state.hideout.buildDoneNotice){ const n=state.hideout.buildDoneNotice; state.hideout.buildDoneNotice=null; setTimeout(()=>toast('اكتمل بناء '+n.name+' — المستوى '+n.toLevel+'!'), 300); saveSoon(); }
  /* v125 — the vault interest clock starts on the first hideout visit. */
  if(!state.hideout.vaultAt){ state.hideout.vaultAt=Date.now(); saveSoon(); }
  /* v125-fix — the gold mine clock starts on the first hideout visit. */
  if(!state.hideout.mineAt){ state.hideout.mineAt=Date.now(); saveSoon(); }
  const building = state.hideout.building;
  const playerLvl = Math.max(1, Math.round(num(state.level, 1)));
  const buildStateHtml = (kind, id, lvl, maxLvl, def, startFn)=>{
    if(lvl>=maxLvl) return '<span class="badge">الحد الأقصى</span>';
    if(building && building.kind===kind && building.id===id){
      const total = Math.max(1, building.endsAt-building.startedAt);
      const pct = Math.max(0, Math.min(100, Math.round((1-(building.endsAt-Date.now())/total)*100)));
      return '<div class="build-progress"><i style="width:'+pct+'%"></i></div><p class="building-cur">يُبنى… متبقي '+hideoutRemainText(building.endsAt)+'</p><button class="btn upgrade-btn" '+(Math.round(num(state.shards,0))<hideoutSpeedupPrice(building)?'disabled':'')+' onclick="window.__speedupHideout()">'+(Math.round(num(state.shards,0))<hideoutSpeedupPrice(building)?'تحتاج '+hideoutSpeedupPrice(building)+' شظية':'تسريع · '+hideoutSpeedupPrice(building)+' '+SHARD_GEM)+'</button>';
    }
    if(building) return '<button class="btn upgrade-btn" disabled>ترقية · '+def.cost.toLocaleString('en-US')+' '+goldIcon()+' · '+hideoutDurationText(def.mins)+'</button><p class="building-cur">بنّاء مشغول بـ'+hideoutBuildName(building, state)+'</p>';
    if(playerLvl<def.gate) return '<button class="btn upgrade-btn" disabled>ترقية · '+def.cost.toLocaleString('en-US')+' '+goldIcon()+' · '+hideoutDurationText(def.mins)+'</button><p class="building-cur">يُفتح عند مستوى لاعب '+def.gate+'</p>';
    if(Math.round(num(state.gold,0))<def.cost) return '<button class="btn upgrade-btn" disabled>تحتاج '+def.cost.toLocaleString('en-US')+' ذهب · '+hideoutDurationText(def.mins)+'</button>'; /* v129.43 */
    return '<button class="btn upgrade-btn" onclick="'+startFn+'">ترقية · '+def.cost.toLocaleString('en-US')+' '+goldIcon()+' · '+hideoutDurationText(def.mins)+'</button>';
  };
  const boostRows = [
    { k:'gold', name:'عقود ذهبية' },
    { k:'xp', name:'خبرة مضاعفة' },
    { k:'train', name:'تدريب أرخص' },
  ].map(b=>{ const lvl=hideoutBoost(b.k); const def=hideoutBoostDef(lvl+1);
    return `<div class="train-row"><div class="train-info"><div class="train-name">${b.name} <b class="train-num">المستوى ${lvl}/3 · ${b.k==='train'?'خصم '+(10*lvl)+'%':'+'+(10*lvl)+'%'}</b></div></div>${buildStateHtml('boost', b.k, lvl, 3, def, "window.__buyBoost('"+b.k+"')")}</div>`; }).join('');
  const pending = vaultInterestPending();
  const minePend = minePending();
  const room = (id)=>{ const lvl=hideoutRoomLvl(id); const def=hideoutLevelDef(lvl+1);
    const segs = Array.from({length:10},(_,i)=>`<i class="${i<lvl?'on':''}"></i>`).join('');
    /* v129.24.2 — one door per collector, on its room card: vault
       interest on the vault card (unchanged), gold-mine collect on
       the moon card (the room that drives mineRate). The standalone
       bottom «منجم الذهب» card is gone; amounts identical. */
    const collect = id==='vault' ? `<button class="btn primary" ${pending>0?'':'disabled'} onclick="window.__collectVaultInterest()">اجمع الفائدة · ${previewGold(pending,'plain')} ${goldIcon()}</button>`
      : id==='moon' ? `<button class="btn primary" ${minePend>0?'':'disabled'} onclick="window.__collectMine()">اجمع ذهب المنجم · ${previewGold(minePend,'plain')} ${goldIcon()}</button>` : '';
    return `<div class="card building-card"><div class="building-img-wrap"><span class="shop-img-click" onclick="window.__viewBuilding('${id}')">${imgTag(hideoutRoomImg(id, state.faction),'building-img',hideoutRoomName(id))}</span></div>
    <h3 class="building-name">${hideoutRoomName(id)}</h3>
    <div class="building-level">المستوى ${lvl}/10</div>
    <div class="level-segs">${segs}</div>
    <p class="building-cur">${hideoutRoomCur(id)}</p>
    ${collect}
    ${buildStateHtml('room', id, lvl, 10, def, "window.__upgradeHideout('"+id+"')")}</div>`; };
  $('#screen-hideout').innerHTML = screenHead('hideout') + hubTabsHtml('maqarr','hideout') + `<div class="building-list${state.cosmetics && state.cosmetics.hideoutTheme ? ' hideout-theme-'+state.cosmetics.hideoutTheme : ''}">${HIDEOUT_ROOM_IDS.map(room).join('')}</div>
  ${/* v129.24.2 — Mina: «عرض المخبأ — السمة الحالية» display card
    REMOVED («دي ملهاش لازمة… الغيها»); the real theme selector in
    the cosmetics shop (ثيمات المخبأ) still changes hideout visuals.
    Standalone bottom «منجم الذهب» card REMOVED too — collect lives
    on the moon room card above. */''}
  <div class="card"><h3>دخل المخبأ</h3><p class="muted">الخزنة والمنجم في زر جمع واحد، والتعزيزات مدمجة في الغرف (مكتبة/وكر/مصنع).</p><button class="btn primary" ${(pending+minePend)>0?'':'disabled'} onclick="window.__collectHideoutAll()">اجمع الكل · ${previewGold(pending,'plain')+previewGold(minePend,'plain')} ${goldIcon()} (خزنة ${previewGold(pending,'plain')} + منجم ${previewGold(minePend,'plain')})</button></div>`;
}
window.__viewBuilding = k=>{ if(!HIDEOUT_ROOM_IDS.includes(k)) return; const name=hideoutRoomName(k); showModal('<h3>'+name+'</h3>'+imgTag(hideoutRoomImg(k, state && state.faction),'item-img',name)+'<p>'+hideoutRoomDesc(k)+'</p>'); }; /* v129.21 — room desc lives in the modal, not on every card */
/* v129.20 — start a build: gold paid NOW, level lands at endsAt.
   Long builds (>=8h) confirm first — the single builder is a pacing
   decision that cannot be undone (no cancel, no queue). */
async function startHideoutBuild(kind, id){
  hideoutBuildTick(state);
  const isRoom = kind==='room';
  const lvl = isRoom ? hideoutRoomLvl(id) : hideoutBoost(id);
  const maxLvl = isRoom ? 10 : 3;
  if(lvl>=maxLvl) return toast('وصل للحد الأقصى');
  const def = isRoom ? hideoutLevelDef(lvl+1) : hideoutBoostDef(lvl+1);
  if(state.hideout.building) return toast('بنّاء مشغول بـ'+hideoutBuildName(state.hideout.building, state));
  if(Math.max(1, Math.round(num(state.level,1)))<def.gate) return toast('يُفتح عند مستوى لاعب '+def.gate);
  if(Math.round(num(state.gold,0))<def.cost) return toast('ذهب غير كافٍ');
  state.gold = Math.round(num(state.gold,0)) - def.cost;
  const now = Date.now();
  state.hideout.building = { kind:kind, id:id, toLevel:lvl+1, startedAt:now, endsAt:now+def.mins*60000 };
  await saveCloud(); renderTop(); renderHideout();
  toast('بدأ بناء '+hideoutBuildName(state.hideout.building, state)+' — متبقي '+hideoutRemainText(state.hideout.building.endsAt));
}
function confirmHideoutBuild(kind, id){
  hideoutBuildTick(state);
  const isRoom = kind==='room';
  const lvl = isRoom ? hideoutRoomLvl(id) : hideoutBoost(id);
  const def = isRoom ? hideoutLevelDef(lvl+1) : hideoutBoostDef(lvl+1);
  if(!def) return toast('وصل للحد الأقصى');
  if(def.mins<480) return startHideoutBuild(kind, id);
  const name = hideoutBuildName({ kind:kind, id:id }, state);
  showModal('<h3>بدء بناء '+name+' للمستوى '+(lvl+1)+'؟</h3><p>'+def.cost.toLocaleString('en-US')+' ذهب · '+hideoutDurationText(def.mins)+' — البنّاء الواحد سيكون مشغولاً طوال هذه المدة.</p><button class="btn primary" onclick="document.getElementById(\'modal\').classList.add(\'hidden\');window.__startHideoutBuild(\''+kind+'\',\''+id+'\')">ابدأ</button> <button class="btn" onclick="document.getElementById(\'modal\').classList.add(\'hidden\')">إلغاء</button>');
}
window.__startHideoutBuild = (kind, id)=>startHideoutBuild(kind, id);
window.__upgradeHideout = k=>{ if(!HIDEOUT_ROOM_IDS.includes(k)) return; confirmHideoutBuild('room', k); };
window.__buyBoost = k=>{ if(!['gold','xp','train'].includes(k)) return; confirmHideoutBuild('boost', k); };
window.__speedupHideout = async ()=>{
  hideoutBuildTick(state);
  const b = state.hideout.building;
  if(!b) return toast('لا يوجد بناء جارٍ');
  const price = hideoutSpeedupPrice(b);
  if(Math.round(num(state.shards,0))<price) return toast('شظايا غير كافية');
  state.shards = Math.round(num(state.shards,0)) - price;
  b.endsAt = b.startedAt; /* duration tamper guard would reset this — complete directly instead */
  const isRoom = b.kind==='room';
  if(isRoom){ state.hideout.rooms[b.id] = b.toLevel; hideoutSyncMirrors(state); }
  else state.hideout.boosts[b.id] = b.toLevel;
  const name = hideoutBuildName(b, state), toLevel = b.toLevel;
  state.hideout.building = null; state.hideout.buildDoneNotice = null;
  refreshMaxEnergy();
  await saveCloud(); renderTop(); renderHideout();
  toast('اكتمل بناء '+name+' — المستوى '+toLevel+'!');
};
window.__collectVaultInterest = async ()=>{ const g=vaultInterestPending(); if(g<=0) return toast('لا توجد فائدة جاهزة بعد'); state.gold+=g; const b=trackGold(g); const total=g+b; state.hideout.vaultAt=Date.now(); await saveCloud(); renderTop(); renderHideout(); toast('جمعت '+total+' ذهب فائدة من الخزنة'+(b>0?' (شامل مكافأة المرافق +'+b+')':'')); };
window.__collectHideoutAll = async ()=>{ const g1=vaultInterestPending(), g2=minePending(); if(g1+g2<=0) return toast('لا يوجد ذهب جاهز بعد'); state.gold+=g1; const b1=trackGold(g1); state.gold+=g2; const b2=trackGold(g2); state.hideout.vaultAt=Date.now(); state.hideout.mineAt=Date.now(); renderTop(); renderHideout(); saveCloud(); toast('جمعت '+((g1+b1)+(g2+b2))+' ذهب من المخبأ (خزنة '+(g1+b1)+' + منجم '+(g2+b2)+')'); }; /* v129.56.12 grant per component so displayed parts sum exactly to the total (was 490+245 vs 734) */
window.__collectMine = async ()=>{ const g=minePending(); if(g<=0) return toast('لا يوجد ذهب جاهز بعد'); state.gold+=g; const mineBonus=trackGold(g); const mineTotal=g+mineBonus; state.hideout.mineAt=Date.now(); await saveCloud(); renderTop(); renderHideout(); toast('جمعت '+mineTotal+' ذهب من المنجم'+(mineBonus>0?' (شامل مكافأة المرافق +'+mineBonus+')':'')); };
/* v129.23 — season pass track lives in Quests «الأسبوع» (one door;
   moved out of Top-up per Mina's 4-tab merge). Same claims/RPC-free
   logic; premium activation travels with the card. */
function passCardHtml(){
  const passXp = Math.max(0, Math.round(num(state.passXp, 0)));
  const passLvl = Math.min(20, Math.floor(passXp/100)+1);
  const passInLevel = passXp%100;
  const passPremium = !!state.passPremium;
  const passClaimed = state.passClaimed||[];
  const passPaidClaimed = state.passPaidClaimed||[];
  return `
<div class="card pass-card"><h3 class="pass-title">تذكرة الموسم — الموسم ${currentSeason()}</h3>
<p class="muted pass-sub">المستوى ${passLvl}/20 · ${passInLevel}/100</p>
<div class="stat-bar pass-bar"><i style="width:${passInLevel}%"></i></div>
${(()=>{const n=Array.from({length:20},(_,i)=>i+1).filter(l=>l<=passLvl&&(!passClaimed.includes(l)||(passPremium&&!passPaidClaimed.includes(l)))).length;return n>=2?'<button class="btn primary" onclick="window.__claimPassAll()">استلم الكل ('+n+')</button>':'';})()}<button class="btn pass-premium-btn" ${passPremium?'disabled':''} onclick="window.__pass()">${passPremium?'المدفوع مفعّل ✓':'المدفوع · 6.99$'}</button>
<div class="pass-level-row pass-header"><span class="pass-lvl"></span><div class="pass-rewards"><span>مجاني</span><span>مدفوع</span></div><div class="pass-btns"></div></div>
${(()=>{ const row=l=>{ const reached=l<=passLvl; const fc=passClaimed.includes(l); const pc=passPaidClaimed.includes(l); return `<div class="pass-level-row"><span class="pass-lvl">م${l}</span><div class="pass-rewards"><span>${passRewardText(l,false)}</span><span>${passRewardText(l,true)}</span></div><div class="pass-btns"><button class="pass-btn${fc?' claimed':(reached?' ready':' locked')}" ${reached&&!fc?'':'disabled'} onclick="window.__claimPassFree(${l})">${fc?'✓ تم':(reached?'استلم':'مقفل')}</button><button class="pass-btn${pc?' claimed':((passPremium&&reached)?' ready':' locked')}" ${passPremium&&reached&&!pc?'':'disabled'} onclick="window.__claimPassPaid(${l})">${pc?'✓ تم':((passPremium&&reached)?'استلم':'مقفل')}</button></div></div>`; };
  const lvls=Array.from({length:20},(_,i)=>i+1);
  const shown=lvls.filter(l=>l<=passLvl+1); const locked=lvls.filter(l=>l>passLvl+1); /* v129.43 fold locked pass levels */
  return shown.map(row).join('') + (locked.length?`<details class="notices-old"><summary>مستويات مقفلة (${locked.length})</summary>${locked.map(row).join('')}</details>`:'');
})()}</div>`;
}
function topupHtml(){
  /* v40 — these were only defined inside renderTop() (const, function
     scope), so renderTopup threw ReferenceError: passLvl is not defined
     and the screen stayed on its "جارٍ التحميل…" skeleton forever
     (Mina's 21:08 screenshot). Defined locally here now. */
  const passXp = Math.max(0, Math.round(num(state.passXp, 0)));
  const passLvl = Math.min(20, Math.floor(passXp/100)+1);
  const passInLevel = passXp%100;
  const passPremium = !!state.passPremium;
  const passClaimed = state.passClaimed||[];
  const passPaidClaimed = state.passPaidClaimed||[];
  const shards = Math.round(num(state.shards, 0));
  const vipActive = state.vipUntil>Date.now();
  const vipDays = vipActive ? Math.max(1, Math.ceil((state.vipUntil-Date.now())/864e5)) : 0;
  const f = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  /* v62 — first top-up offer (replaces the free starter pack): the two
     bonus items render from the catalog so their names/stats/images
     always match data.js. */
  const firstTopupW = findItem('w-first-topup'), firstTopupA = findItem('a-first-topup');
  const firstTopupCard = state.firstTopupClaimed
    ? `<div class="card"><div class="card-row"><div class="text"><h3>عرض الشحنة الأولى</h3><p>تم الحصول عليها ✓</p></div></div></div>`
    : `<div class="card"><div class="card-row"><div class="text"><h3>عرض الشحنة الأولى — مرة واحدة</h3><p>عند شراء أول باقة شظايا احصل مجاناً على سلاح قوي + درع قوي — مرة واحدة فقط للحساب.</p></div></div><div class="gear-rows">${[firstTopupW,firstTopupA].map(it=>it?`<div class="card trader-row gear-row">${imgTag(it.img,'trader-thumb',it.name)}<div class="trader-row-info"><b>${it.name}</b><span class="muted">${itemStatLine(it)}</span></div></div>`:'').join('')}</div></div>`;
  return `<p class="muted topup-trial-line">الشحن تجريبي — لا دفع حقيقي · كل باقة مرة واحدة.</p>${firstTopupCard}` + `  ${/* v125-fix (Issue 2) — the «كود هدية» card + the owner-only «إدارة أكواد الهدايا» button moved to Settings ONLY. */''}
  <div class="card topup-faction-card transform-stone-card"><div class="transform-stone-art">${TRANSFORM_STONE}</div><div class="topup-head"><h3>حجر التحول</h3></div>
    <p class="transform-lore">حجر من العدم… يهمس باسم فصيلك الجديد</p>
    <p>مرة واحدة في الموسم · يُصفّر نقاط حرب فصيلك القديم.</p>
    <p class="topup-current">فصيلك الحالي: ${FACTION_ICONS[f.id]} ${f.name} · نقاط حربك الآن: ${Math.max(0, Math.round(num(state.warPoints, 0)))}</p>
    <p class="muted">${state.factionCard?'لديك: حجر تحول واحد ✓':'لا تملك الحجر بعد'}</p>
    ${state.factionCard ? `<button class="btn topup-faction-btn" disabled>لديك الحجر — استخدمه بالأسفل</button>` : (state.factionChangesThisSeason||0)>=1 ? `<button class="btn topup-faction-btn" disabled>غيّرت فصيلك هذا الموسم — الحجر لن يعمل الآن</button>` : shards>=150 ? `<button class="btn topup-faction-btn" onclick="window.__buyCard('faction')">اشترِ حجر التحول · 150 ${SHARD_GEM}</button>` : `<button class="btn topup-faction-btn" disabled>تحتاج 150 ${SHARD_GEM} (لديك ${shards})</button>`}
  </div>
  ${state.factionCard?`<div class="card"><h3>استخدم حجر التحول (لديك 1 — يُستهلك عند الاستخدام)</h3>${((state.factionChangesThisSeason||0)>=1||isWarOngoing())?`<p class="muted">${(state.factionChangesThisSeason||0)>=1?'غيّرت فصيلك هذا الموسم بالفعل — انتظر الموسم القادم':'لا يمكن تغيير الفصيل أثناء حرب جارية'}</p>`:''}${D.factions.filter(f=>!f.secret && f.id!==state.faction).map(f=>`<button class="btn small" ${((state.factionChangesThisSeason||0)>=1||isWarOngoing())?'disabled':''} onclick="window.__useFactionCard('${f.id}')">${f.name}</button>`).join(' ')}</div>`:''}
  <div class="card topup-name-card"><div class="topup-head"><h3>بطاقة تغيير الاسم</h3></div>
    <p>اسمك الحالي: <b>${cleanStr(state.name, 'لاعب')}</b> · التغيير المجاني: ${state.freeNameChangeUsed ? 'مستخدم' : 'متاح'}${state.nameCard?' · لديك بطاقة بالفعل':''}</p>
    ${!state.freeNameChangeUsed ? `<button class="btn topup-name-btn" disabled>تغيير مجاني متاح</button><p class="muted">من الإعدادات — لا تحتاج بطاقة</p>` : state.nameCard ? `<button class="btn topup-name-btn" disabled>لديك بطاقة بالفعل</button>` : (state.nameChangesThisSeason||0)>=1 ? `<button class="btn topup-name-btn" disabled>غيّرت اسمك هذا الموسم — البطاقة لن تعمل الآن</button>` : shards<80 ? `<button class="btn topup-name-btn" disabled>تحتاج 80 ${SHARD_GEM} (لديك ${shards})</button>` : `<button class="btn topup-name-btn" onclick="window.__buyCard('name')">اشترِ البطاقة · 80 ${SHARD_GEM}</button>`}
  </div>
  <div class="card vip-card"><div class="topup-head"><h3>الاشتراك المميز الشهري</h3></div>
    <p class="vip-status">${vipActive ? 'مفعّل — تبقّى '+vipDays+' يوم' : (state.vipFreeClaimed ? 'انتهت الفترة المجانية — يعود مع الدفع الحقيقي' : 'غير مفعّل — أول 30 يوماً مجاناً (مرة واحدة)')}</p>
    <p>${energyIcon()} +10 طاقة قصوى<br>${goldIcon()} +25% ذهب من العقود والمكافآت<br>إنهاء فوري بشظية واحدة</p> <!-- v129.17 (market audit نصوص-م4/م5) — VIP يدفع 2 لا 2.5 (40% لا النصف)؛ والبيع مستثنى من +25% --> 
    <button class="btn vip-renew-btn" ${(vipActive||state.vipFreeClaimed)?'disabled':''} onclick="window.__vip()">${vipActive ? 'الاشتراك المميز مفعّل ✓' : (state.vipFreeClaimed ? 'انتهى — يعود مع الدفع الحقيقي' : 'فعّل الاشتراك المميز المجاني · 30 يوماً')}</button>
  </div>
  <h3 class="shop-section">باقات شظايا الدم</h3>
  <div class="pack-grid">${D.shardPacks.map(p=>{ const claimed=(state.topupPacksClaimed||[]).includes(p.id); return `<div class="pack-card${p.best?' popular':''}"><span class="pack-drop">${SHARD_GEM}</span><b class="pack-num">${p.shards} شظية</b><button class="btn pack-price-btn" ${claimed?'disabled':''} onclick="window.__topup('${p.id}')">${claimed?'تم الحصول عليها ✓':p.egp+' ج.م · $'+p.usd.toFixed(2)}</button></div>`; }).join('')}</div>
  <h3 class="shop-section">تخصيص — إطارات وسكنات وثيمات</h3>
  ${cosmeticsHtml()}
  ${/* v69 — the shard→gold exchange was REMOVED (it was a trap: 200 ◆ = 3000 🪙
    ≈ 20 minutes of contracts). Shards are never converted to gold. */''}
  </div>`;
}
function renderTopup(){ marketTab='topup'; renderMarket(); } /* v129.45 */
window.__topup = async (packId)=>{ const pack=(D.shardPacks||[]).find(p=>p.id===packId); if(!pack) return toast('باقة غير موجودة'); const n=Math.max(0,Math.round(num(pack.shards,0)));
  if(sb&&user){ const r=await nfRpcCall('nf_monetization_claim',{p_key:'pack:'+packId}); if(!r.missing){ if(r.error==='already_claimed'){ state.topupPacksClaimed=[...new Set([...(state.topupPacksClaimed||[]),packId])]; renderTopup(); return toast('حصلت على هذه الباقة من قبل'); } if(!r.ok) return toast('تعذّر الشحن التجريبي — حاول لاحقاً'); } } /* v129.49 H-10 server claim row */
  state.topupPacksClaimed = Array.isArray(state.topupPacksClaimed) ? state.topupPacksClaimed : [];
  if(state.topupPacksClaimed.includes(packId)) return toast('حصلت على هذه الباقة من قبل (تجريبي — مرة واحدة للحساب)');
  state.topupPacksClaimed.push(packId);
  state.shards=Math.round(num(state.shards,0))+n; logActivity('شحن تجريبي: +'+n+' '+SHARD_TXT);
  if(!state.firstTopupClaimed){ state.firstTopupClaimed=true; state.inventory=state.inventory||[]; ['w-first-topup','a-first-topup'].forEach(id=>{ if(!state.inventory.includes(id)) state.inventory.push(id); }); await saveCloud(); renderTop(); renderTopup(); toast('عرض الشحنة الأولى! +'+n+' '+SHARD_TXT+' و«سيف الشحنة الأولى» + «درع الشحنة الأولى» — في مخزونك'); return; }
  await saveCloud(); renderTop(); renderTopup(); toast('تم الشحن التجريبي: +'+n+' شظية'); }; /* v129.41 C2 */
/* v69 — the shard→gold exchange was REMOVED (trap: 200 ◆ = 3000 🪙).
   Shards are never converted to gold, so this handler is gone. */
window.__vip = async ()=>{
  /* v129.14 (L-14) — أول 30 يوماً مجاناً مرة واحدة للحساب (vipFreeClaimed):
     قبلها كان الزر يعيد التفعيل المجاني بلا نهاية. بعد انتهاء الفترة المجانية
     لا إعادة تفعيل حتى إطلاق الدفع الحقيقي. */
  if(state.vipUntil && state.vipUntil>Date.now()) return toast('الاشتراك المميز مفعّل بالفعل');
  if(state.vipFreeClaimed) return toast('انتهت فترة الاشتراك المميز المجانية — سيعود مع إطلاق الدفع الحقيقي');
  if(sb&&user){ const r=await nfRpcCall('nf_monetization_claim',{p_key:'vip_free'}); if(!r.missing&&!r.ok){ if(r.error==='already_claimed') state.vipFreeClaimed=true; return toast('انتهت فترة الاشتراك المميز المجانية — سيعود مع إطلاق الدفع الحقيقي'); } }
  state.vipFreeClaimed=true; state.vipUntil=Date.now()+30*864e5; refreshMaxEnergy(true); await saveCloud(); renderTop(); if(currentScreen==='market') renderMarket(); toast('تم تفعيل الاشتراك المميز المجاني لمدة 30 يوماً (مرة واحدة للحساب) — +10 طاقة قصوى، +25% ذهب من العقود والمكافآت، إنهاء فوري بشظية واحدة'); /* v129.17 (market audit نصوص-م4/م5) */
};
window.__pass = async ()=>{ if(state.passPremium) return toast('المدفوع مفعّل بالفعل'); if(sb&&user){ const r=await nfRpcCall('nf_monetization_claim',{p_key:'pass_premium'}); if(!r.missing&&!r.ok){ if(r.error==='already_claimed'){ state.passPremium=true; renderMarket(); } return toast('تعذّر التفعيل — حاول لاحقاً'); } } state.passPremium=true; await saveCloud(); if(currentScreen==='quests') renderQuests(); else if(currentScreen==='market') renderMarket(); toast('تم تفعيل تذكرة الموسم المميزة (تجريبي)'); };
/* v32 — Battle Pass rewards exactly like the original (seen in Mina's
   2026-12-01 screenshot): free and paid rewards rotate gold/scrap/shards
   across levels, amounts growing every 3 levels. L1 free 100🪙 / paid
   10◆, L2 free 5🪨 / paid 150🪙, L3 free 5◆ / paid 10🪨, L4 free 150🪙. */
function passReward(l, paid){
  const c = Math.floor((l-1)/3), i = (l-1)%3;
  const freeTypes = [{k:'gold',ic:goldIcon(),label:'ذهب',amt:100+50*c},{k:'scrap',ic:stoneIcon(),label:'أحجار',amt:5+5*c},{k:'shards',ic:SHARD_GEM,label:'شظية',amt:5+5*c}];
  const paidTypes = [{k:'shards',ic:SHARD_GEM,label:'شظية',amt:Math.round((10+5*c)*1.5)},{k:'gold',ic:goldIcon(),label:'ذهب',amt:150+50*c},{k:'scrap',ic:stoneIcon(),label:'أحجار',amt:10+5*c}];
  return (paid?paidTypes:freeTypes)[i];
}
function passRewardText(l, paid){ const r=passReward(l,paid); return (r.k==='gold'?previewGold(r.amt,'plain'):r.amt)+' '+r.ic+' '+r.label; } /* v129.14 (L-22) — مكافآت الذهب في التذكرة تعرض الإجمالي الحقيقي (أساس + مكافأة مرافق/اشتراك مميز) مثلما تُمنح. */ /* v106 — the pass row is HTML: r.ic is the drawn icon (SHARD_GEM / goldIcon() / 🪨). v119 — claim toasts use pr.label (the word) only, never pr.ic, because toast() is textContent. */
/* v96 — returns the TRUE amount granted (base + companion/VIP bonus for
   gold), so the claim toasts can announce what actually landed. */
function grantPassReward(r){ if(r.k==='gold'){ state.gold+=r.amt; return r.amt+trackGold(r.amt); } else if(r.k==='shards'){ state.shards+=r.amt; return r.amt; } else { state.scrap=(state.scrap||0)+r.amt; return r.amt; } }
function passCurLevel(){ return Math.min(20, Math.floor(Math.max(0, Math.round(num(state.passXp, 0)))/100)+1); }
window.__claimPassAll = async ()=>{ const _b=(state.passClaimed||[]).length+(state.passPaidClaimed||[]).length; for(let l=1;l<=20;l++){ try{ await window.__claimPassFree(l,true); }catch(e){} try{ await window.__claimPassPaid(l,true); }catch(e){} } renderQuests(); renderTop(); const _n=(state.passClaimed||[]).length+(state.passPaidClaimed||[]).length-_b; toast(_n>0?'استلمت '+_n+' مكافأة من التذكرة':'لم تُستلم أي مكافأة — حاول لاحقاً'); }; /* v129.51.1 no false success */ /* v129.47 */
window.__claimPassFree = async (lvl,silent)=>{ const cur=passCurLevel(); if(lvl<1||lvl>20||lvl>cur) return silent?null:toast('لم تصل إلى هذا المستوى بعد'); state.passClaimed=state.passClaimed||[]; if(state.passClaimed.includes(lvl)) return silent?null:toast('استلمت المكافأة المجانية لهذا المستوى من قبل'); const pr=passReward(lvl,false); if(!(await nfClaim('pass_free','pass_free:'+currentSeason()+':'+lvl, pr.k==='gold'?pr.amt+goldBonusFor(pr.amt):0, pr.k==='shards'?pr.amt:0, pr.k==='scrap'?pr.amt:0, ()=>{ state.passClaimed.push(lvl); saveCloud(); renderQuests(); }))) return; state.passClaimed.push(lvl); /* v129.43 */ const got=grantPassReward(pr); /* v129.6 (#2/#3) — UI first, save in the background (same slow-save masking as the contract loot); the toast names the free track explicitly so a free claim is never read as «free + paid combined». */ renderTop(); if(currentScreen==='quests') renderQuests(); else renderTopup(); if(!silent)toast('استلمت مكافأة المستوى '+lvl+' المجانية: '+got+' '+pr.label); saveCloud(); };
window.__claimPassPaid = async (lvl,silent)=>{ if(!state.passPremium) return silent?null:toast('المسار المدفوع مقفل — اشترِ المدفوع أولاً'); const cur=passCurLevel(); if(lvl<1||lvl>20||lvl>cur) return silent?null:toast('لم تصل إلى هذا المستوى بعد'); state.passPaidClaimed=state.passPaidClaimed||[]; if(state.passPaidClaimed.includes(lvl)) return silent?null:toast('استلمت المكافأة المدفوعة لهذا المستوى من قبل'); const pr=passReward(lvl,true); if(!(await nfClaim('pass_paid','pass_paid:'+currentSeason()+':'+lvl, pr.k==='gold'?pr.amt+goldBonusFor(pr.amt):0, pr.k==='shards'?pr.amt:0, pr.k==='scrap'?pr.amt:0, ()=>{ state.passPaidClaimed.push(lvl); saveCloud(); renderQuests(); }))) return; state.passPaidClaimed.push(lvl); /* v129.43 */ const got=grantPassReward(pr); /* v129.6 (#2/#3) — UI first, save in the background; the toast names the paid track explicitly. */ renderTop(); if(currentScreen==='quests') renderQuests(); else renderTopup(); if(!silent)toast('استلمت مكافأة المستوى '+lvl+' المدفوعة: '+got+' '+pr.label); saveCloud(); };
window.__buyCard = async kind=>{ const price=kind==='faction'?150:80; if(state.shards<price) return toast('شظايا غير كافية'); if(kind==='faction' && (state.factionCard||0)>=1) return toast('لديك حجر تحول بالفعل — استخدمه أولاً'); if(kind==='faction' && (state.factionChangesThisSeason||0)>=1) return toast('غيّرت فصيلك هذا الموسم بالفعل'); if(kind==='name' && (state.nameCard||0)>=1) return toast('لديك بطاقة اسم بالفعل'); if(kind==='name' && !state.freeNameChangeUsed) return toast('لديك تغيير اسم مجاني — استخدمه من الإعدادات أولاً'); /* fix pass 2 */ state.shards-=price; if(kind==='faction') state.factionCard=(state.factionCard||0)+1; else state.nameCard=(state.nameCard||0)+1; await saveCloud(); renderTop(); renderTopup(); toast(kind==='faction'?'تم شراء حجر التحول':'تم شراء البطاقة'); };
/* v127 — Transformation ritual: the native confirm() is gone. Choosing a faction opens a full-screen ritual (darken → stone glows → old sigil dissolves → new sigil forms); the change commits ONLY after the player taps «أكّد التحول» inside the ritual. Cancel closes the overlay with nothing changed. Guards (owns the stone, once/season, war lock) are checked both on open and again on confirm, and the change itself is the old body, moved verbatim into applyFactionChange(). */
window.__useFactionCard = async (fid)=>{
  if(!state.factionCard) return toast('لا تملك حجر التحول');
  if((state.factionChangesThisSeason||0)>=1) return toast('غيّرت فصيلك هذا الموسم بالفعل');
  if(isWarOngoing()) return toast('لا يمكن تغيير الفصيل أثناء حرب جارية');
  const target = D.factions.find(x=>x.id===fid);
  if(!target || target.secret || target.id===state.faction) return toast('فصيل غير متاح');
  openTransformRitual(fid);
};
function openTransformRitual(fid){
  const oldF = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  const newF = D.factions.find(x=>x.id===fid);
  const old = document.getElementById('transform-ritual'); if(old) old.remove();
  const ov = document.createElement('div');
  ov.className = 'ritual-overlay'; ov.id = 'transform-ritual';
  ov.innerHTML = `<div class="ritual-card"><div class="ritual-stone">${TRANSFORM_STONE}</div><h3 class="ritual-title">حجر التحول</h3><p class="ritual-lore">حجر من العدم… يهمس باسم فصيلك الجديد</p><div class="ritual-sigils"><span class="ritual-sigil ritual-sigil-old">${FACTION_ICONS[oldF.id]||''}<b>${oldF.name}</b></span><span class="ritual-arrow">←</span><span class="ritual-sigil ritual-sigil-new">${FACTION_ICONS[newF.id]||''}<b>${newF.name}</b></span></div><p class="ritual-warn">سيُصفَّر نقاط حرب فصيلك القديم · مرة واحدة في الموسم</p><div class="ritual-btns"><button class="btn primary ritual-confirm-btn" onclick="window.__ritualConfirm('${fid}')">أكّد التحول إلى ${newF.name}</button><button class="btn ghost ritual-cancel-btn" onclick="window.__ritualCancel()">إلغاء</button></div></div>`;
  document.body.appendChild(ov);
}
window.__ritualCancel = ()=>{ const ov=document.getElementById('transform-ritual'); if(ov) ov.remove(); };
window.__ritualConfirm = async (fid)=>{
  const ov=document.getElementById('transform-ritual'); if(!ov) return;
  if(ov.dataset.ritualBusy) return; ov.dataset.ritualBusy='1';
  if(!state.factionCard || (state.factionChangesThisSeason||0)>=1 || isWarOngoing()){ ov.remove(); return toast('تعذّر التحول — تحقق من الشروط'); }
  const btn=ov.querySelector('.ritual-confirm-btn'); if(btn) btn.disabled=true;
  const cancel=ov.querySelector('.ritual-cancel-btn'); if(cancel) cancel.disabled=true;
  ov.classList.add('ritual-stage-1');
  await new Promise(r=>setTimeout(r, 900));
  if(!document.getElementById('transform-ritual')) return;
  ov.classList.add('ritual-stage-2');
  await new Promise(r=>setTimeout(r, 900));
  if(!document.getElementById('transform-ritual')) return;
  ov.classList.add('ritual-stage-3');
  await new Promise(r=>setTimeout(r, 900));
  if(!document.getElementById('transform-ritual')) return;
  await applyFactionChange(fid);
  const ov2=document.getElementById('transform-ritual'); if(ov2) ov2.remove();
};
/* v127 — the old __useFactionCard body, moved verbatim: consume the stone, once/season, ONLY war points reset, companions transform, old-faction skin unequipped. */
async function applyFactionChange(fid){
  const _idRes = await nfChangeIdentity(null, fid);
  if(_idRes==='fail') return;
  state.factionCard--; state.factionChangesThisSeason=(state.factionChangesThisSeason||0)+1;
  state.faction=fid; state.warPoints=0; /* v121 (Batch 3, M-13) — same as the void join: ONLY war points reset (the confirm promises exactly that); season + tournament points survive. */
  /* v112 — companions TRANSFORM to the new faction's role-equivalents
     (same role/level, new art) instead of being left behind. */
  convertCompanionsToFaction(state, fid);
  /* v58 — unequip a faction skin that belongs to the old faction (ownership stays; it can be re-equipped if the player returns). v60 — compare only the faction part of the skin id (it may carry a -2/-3 suffix). */
  const hadFactionSkin = state.cosmetics && state.cosmetics.skin && state.cosmetics.skin.indexOf('faction-')===0 && state.cosmetics.skin.slice(8).split('-')[0]!==fid;
  if(hadFactionSkin) state.cosmetics.skin='';
  await saveCloud(); renderTop(); renderTopup(); toast(hadFactionSkin?'تم تغيير فصيلك! أُزيل مظهر فصيلك القديم.':'تم تغيير فصيلك!');
};
/* v62 — __starter is deleted: the free starter pack (500 🪙 + 60 ◆ + 8 🪨)
   is gone from the Top-up screen; handing every new player 60 free
   shards devalued the premium currency. Players who already claimed it
   keep what they got (state.starterClaimed stays inert). The first
   top-up offer above replaces it. */
/* Weekly tournament seeds — the original's fixed top-5 rivals. */
/* v119 (Batch 2, H-05) — seeds now carry real stats+level, so their
   power comes from calcPowerFromStats (the one player-scale formula):
   Rook 140, Lilith 200, Mira 352, Sable 352, Crimson 320 — a real
   escalation across the three rounds instead of the old 300+pts scale
   (487/475/430), which no achievable build could reach. */
const WEEKLY_SEEDS = [
  { name:'روك تاناكا', pts:187, level:1, stats:{ attack:7, speed:6, defense:7, stamina:6, crit:6 } },
  { name:'ليليث مورفين', pts:175, level:2, stats:{ attack:9, speed:10, defense:8, stamina:9, crit:8 } },
  { name:'ميرا كاستيلان', pts:155, level:4, stats:{ attack:16, speed:13, defense:14, stamina:16, crit:17 } },
  { name:'سابل كوين', pts:130, level:4, stats:{ attack:16, speed:14, defense:15, stamina:15, crit:16 } },
  { name:'كريمسون فين', pts:123, level:4, stats:{ attack:14, speed:13, defense:14, stamina:14, crit:13 } },
];
/* v63 — real weekly settlement: seed points vary deterministically per
   week (±10 around the base, hashed from the week key + name), so the
   ranking is not identical every week. Prizes are exactly the tiers the
   card advertises: #1 +500 🪙 · 20 ◆, #2 +300 🪙 · 12 ◆, #3 +150 🪙 · 6 ◆.
   tournamentPoints come ONLY from raid wins (+3) and real PvP wins (+10). */
const WEEKLY_PRIZES = [ { gold:500, shards:20 }, { gold:300, shards:12 }, { gold:150, shards:6 } ];
function weeklySeedPts(seed, wk){
  let h=0; const s=String(wk||'')+seed.name; for(let i=0;i<s.length;i++) h+=s.charCodeAt(i);
  return Math.max(0, Math.round(num(seed.pts, 0)) + (h % 21) - 10);
}
function weeklyRank(myPts, wk){ /* v129.54 no fake league seeds: prize tiers by points */
  const mine = Math.max(0, Math.round(num(myPts, 0)));
  return mine>=180?1:mine>=120?2:mine>=60?3:4;
}
async function settleWeeklyTournament(){
  if(!state) return;
  const wk = weekKey();
  if(!state.tournamentWeek){ state.tournamentWeek = wk; return; }
  if(state.tournamentWeek === wk) return;
  const oldWk = state.tournamentWeek;
  const myPts = Math.max(0, Math.round(num(state.tournamentPoints, 0)));
  const rank = weeklyRank(myPts, oldWk);
  const prize = WEEKLY_PRIZES[rank-1] || null;
  let prizeTotal=0; if(prize){ state.gold += prize.gold; prizeTotal = prize.gold + trackGold(prize.gold); state.shards += prize.shards; }
  let leagueSword=false; if(rank===1 && !(state.inventory||[]).includes('w20-tournament')){ state.inventory=state.inventory||[]; state.inventory.push('w20-tournament'); grantTitle('بطل الدوري'); leagueSword=true; } /* v129.47 sword source = points league #1 (knockout paused) */
  state.tournamentLast = { week: oldWk, rank, gold: prizeTotal, baseGold: prize?prize.gold:0, shards: prize?prize.shards:0, pts: myPts }; /* v129.56.16 base vs companion bonus */
  state.tournamentPoints = 0; state.tournamentWeek = wk;
  await saveCloud();
  toast(prize ? 'انتهى دوري النقاط الأسبوعي! مركز جائزتك #'+rank+' — +'+prizeTotal+' ذهب (جائزة '+prize.gold+(prizeTotal>prize.gold?' + مكافأة مرافق '+(prizeTotal-prize.gold):'')+')، +'+prize.shards+' '+SHARD_TXT+(leagueSword?' + سيف بطل الدوري':'') : 'انتهى دوري النقاط الأسبوعي بنقاط '+myPts+' — لم تصل لمراكز الجائزة هذه المرة');
}
/* v98 — Leaderboard tabs (Mina decided 2026-12-06: the Hall of Legends
   becomes a top tab in the Leaderboard screen instead of a card buried
   in the scroll). Same model as the War screen tabs (state.warTab):
   state.lbTab is 'players' | 'points' | 'hall'; only the active pane
   renders, and only its loaders run. The Hall code (legendCardHtml /
   loadHallOfLegends / __challengeLegend / the v96 one-king rule) is
   untouched — it now lives in the hall pane. */
function renderLeaderboard(){
  const tab = (state && (state.lbTab==='points'||state.lbTab==='hall')) ? state.lbTab : 'players';
  if(state) state.lbTab = tab;
  const btn = (t,label)=>`<button class="btn hub-tab${tab===t?' primary':''}" onclick="window.__setLbTab('${t}')">${label}</button>`;
  /* v129.21 — arena hub tabs on top; قاعة الأساطير stays a sub-toggle. */
  const tabsHtml = screenHead('leaderboard') + hubTabsHtml('arena', tab==='points'?'points':'leaderboard') + (tab==='points' ? '' : `<div class="hub-tabs sub-tabs">${btn('players','ترتيب اللاعبين')}${btn('hall','قاعة الأساطير')}</div>`);
  if(tab==='points'){
    const weeklyPts = Math.max(0, Math.round(num(state.tournamentPoints, 0)));
    const myRank = weeklyRank(weeklyPts, weekKey());
    const last = state.tournamentLast||null;
    const rows = [{ name:cleanStr(state.name, 'لاعب')+' (أنت)', pts:weeklyPts, me:true }]; /* v129.54 real only */
    $('#screen-leaderboard').innerHTML = tabsHtml + `<div class="card weekly-card"><h3 class="weekly-title">دوري النقاط الأسبوعي — نقاطك هذا الأسبوع: ${weeklyPts} · ${myRank<=3?'مركز الجائزة الحالي #'+myRank:'لم تصل لمراكز الجائزة بعد — تحتاج '+(60-weeklyPts)+' نقطة للمركز #3'}</h3>
  <p class="weekly-prizes">#1 500${goldIcon()}/20${SHARD_GEM} · #2 300/12 · #3 150/6</p>
  <p class="muted">فوز مبارزة +10 · قتل زعيم الغارة +3 · تتصفّر الاثنين</p>
  <p class="training-note">مراكز الجوائز بالنقاط: #1 من 180 · #2 من 120 · #3 من 60 — لا منافسين وهميين.</p>
  ${last && last.pts>0?`<p><b>نتيجة الأسبوع الماضي:</b> ترتيبك #${last.rank} بنقاط ${last.pts}${last.gold?` — +${last.gold} ${goldIcon()}${(()=>{const _b=last.baseGold||(WEEKLY_PRIZES[last.rank-1]||{}).gold||0;return _b&&last.gold>_b?' (جائزة '+_b+' + مكافأة مرافق '+(last.gold-_b)+')':''})()}، +${last.shards} ${SHARD_GEM}`:' — لم تصل للمراكز الثلاثة الأولى'}</p>`:''}
  ${rows.map((r,i)=>`<div class="lb-rank-row${myRank<=3?' top3':''}${r.me?' lb-me':''}"><span class="lb-medal">${myRank<=3?myRank:'—'}</span><span class="lb-name">${r.name}</span><b class="lb-pts">${r.pts} نقطة</b></div>`).join('')}</div>`;
    return;
  }
  if(tab==='hall'){
    $('#screen-leaderboard').innerHTML = tabsHtml + `<div class="card hall-card"><h3>قاعة الأساطير</h3><div id="hall-of-legends"><p class="muted">جارٍ التحميل…</p></div></div>`;
    loadHallOfLegends();
    return;
  }
  /* v99 — the Community entry card is removed from the Leaderboard
     (Mina: «مش عاوزو الوقتي» — temporary). The Community screen itself
     stays reachable from the المزيد sheet, with friends and friendly
     duels intact. */
  /* v129.24 — frost damage board is an event section here (prizes
     claimable Dec 19–21 in place); gone with the event window. */
  const frostLb = (typeof frostQuestsVisible==='function' && frostQuestsVisible())
    ? `<div class="card frost-lb-card">${frostLeaderboardHtml()}</div>` : '';
  $('#screen-leaderboard').innerHTML = tabsHtml + `
  <div class="card"><h3>ترتيب اللاعبين الحقيقيين</h3><div id="lb-list"><p class="muted">جارٍ التحميل…</p><button class="btn small" onclick="window.__retryLeaderboard()">حاول مجدداً</button></div></div>
  ${frostLb}`;
  loadLadderInto('#lb-list');
  if(frostLb) loadFrostLeaderboard();
}
window.__setLbTab = t => { state.lbTab = (t==='points'||t==='hall') ? t : 'players'; saveSoon(); renderLeaderboard(); };
/* v99 — the true current-season king, from the Hall's own data: the
   legend row titled «أسطورة الموسم الحالي» for the current season.
   Same preference as the Hall tab's one-king rule (loadHallOfLegends):
   succession winner («هزم الأسطورة…») first, then the viewer's own king
   row, then the first row. Returns the king's profile id, or null when
   the king cannot be determined — the board then shows NO crown. */
async function currentKingId(){
  if(!sb) return null;
  try{
    const { data } = await timedQuery(sb.from('hall_of_legends').select('player_id, player_name, title, season, achievement').order('season',{ascending:false}).limit(20), NET_TIMEOUT_MS, 'ladder:king');
    const cur = (data||[]).filter(r=>cleanStr(r.title,'')==='أسطورة الموسم الحالي' && Math.round(num(r.season,0))===currentSeason());
    if(!cur.length) return null;
    const rank = r => ((r.achievement||'').indexOf('هزم الأسطورة')===0 ? 0 : (r.player_id && user && String(r.player_id)===String(user.id) ? 1 : 2));
    const keep = cur.slice().sort((a,b)=>rank(a)-rank(b))[0];
    return keep.player_id ? String(keep.player_id) : null;
  }catch(e){ return null; }
}
/* v129.6 (#7) — per-player W/L + latest Elo folded in from pvp_matches
   (the pvp_match_summary RPC, see hidden_files/v129.6-sql/02-board-matches.sql):
   snapshots only change when a player signs in and saves, so without this
   the board looked frozen and a win against Kiras never showed in his
   record until he signed in again. Returns a Map keyed by player id, or
   null when the RPC is not deployed yet (callers fall back to snapshots). */
async function loadMatchSummary(){
  if(!sb) return null;
  try{
    const { data, error } = await withTimeout(sb.rpc('pvp_match_summary'), NET_TIMEOUT_MS, 'ladder:summary');
    if(error || !Array.isArray(data)) return null;
    const m=new Map();
    data.forEach(r=>{ if(r && r.player_id) m.set(String(r.player_id), { wins:Math.max(0, Math.round(num(r.wins, 0))), losses:Math.max(0, Math.round(num(r.losses, 0))), elo:Math.max(1000, Math.round(num(r.elo, 1000))) }); });
    return m;
  }catch(e){ return null; }
}
async function loadLadderInto(sel){
  const el=$(sel); if(!el||!sb) return;
  try{ const { data } = await timedQuery(sb.from('profiles').select('id, username, snapshot').order('level',{ascending:false}).limit(100), NET_TIMEOUT_MS, 'ladder:profiles');
    /* v99 — rank by Elo desc like the Arena board (rows.sort by _elo):
       the DB query orders by level, which is NOT the ranking; Elo lives
       in the snapshot (profiles has no elo column). The fetch limit is
       100 like the Arena board so the Elo sort has a fair pool. */
    /* v129 (audit M-17) — test accounts (موس_تجربة…) never appear on the
       public real-players board — same BOARD_TEST_PREFIX filter loadKing
       already uses, so test account A stops outranking real players. */
    const rows = (data||[]).filter(p=> p && !(cleanStr(p.username,'').indexOf(BOARD_TEST_PREFIX)===0)).map(p=>{ const s=(p.snapshot&&typeof p.snapshot==='object')?p.snapshot:{}; return { id:String(p.id||''), name:cleanStr(p.username, 'لاعب'), title:cleanStr(s.activeTitle,''), level:Math.max(1, Math.round(num(s.level, 1))), elo:Math.max(1000, Math.round(num(s.elo, 1000))), wins:Math.max(0, Math.round(num(s.realPvpWins, 0))), losses:Math.max(0, Math.round(num(s.realPvpLosses, 0))), av:D.avatars.find(a=>a.id===(cleanStr(s.avatar, 'av1'))) }; });
    /* v129.6 (#7) — fold in the match record: a player's Elo/W/L from real
       matches beats the snapshot (which only moves when they sign in and
       save). Elo floor is 1000 (the starting Elo) — a win can never drop
       it, so the live «المنتقم» 993 with 1W/0L was a stale snapshot below
       the floor, not a real loss. */
    /* v129.11 — ارسم الصفوف فوراً من اللقطات؛ التعزيزات (سجل المباريات،
       الملك، شارات المجلس) تُدمج لاحقاً وتعيد الرسم إن تغيّر شيء. */
    const meId = (user && user.id) ? String(user.id) : '';
    /* v129.17 fix pass 2 — the viewer always sees their own row. Test
       accounts stay hidden from OTHER players (M-17), but the Arena told
       موس_تجربة «ترتيبك #1» while this board hid it entirely (Dec 11/12
       playtests). Pin the self-row from live state; the summary fold
       below applies to it by id like every other row. */
    if(meId && state && !rows.some(r=>r.id===meId)){
      rows.push({ id:meId, name:cleanStr(state.name, 'لاعب'), title:cleanStr(state.activeTitle,''), level:Math.max(1, Math.round(num(state.level, 1))), elo:Math.max(1000, Math.round(num(state.elo, 1000))), wins:Math.max(0, Math.round(num(state.realPvpWins, 0))), losses:Math.max(0, Math.round(num(state.realPvpLosses, 0))), av:D.avatars.find(a=>a.id===(cleanStr(state.avatar, 'av1'))) });
    }
    rows.sort((a,b)=>b.elo-a.elo);
    /* v129.17 (playtest minor #2) — king suffix suppressed when the title already says it (was «Meno ملك المدينة ملك المدينة»); fix pass 2 moved this note out of the template literal, where it rendered as visible text. */
    const paintRows = (kingId)=>{
      const el2=$(sel); if(!el2) return;
      let _lr=0,_lprev=null; el2.innerHTML = rows.map((r,i)=>{ if(r.elo!==_lprev){_lr=i+1;_lprev=r.elo;} const rank=_lr; const isKing = kingId && r.id===kingId; /* v129.56.12 competition ranking = arena */ const role = (typeof councilRoleOf==='function'?councilRoleOf(r.id):''); return `<div class="lb-rank-row${rank<=3?' top3':''}${(meId && r.id===meId)?' lb-me':''}"><span class="lb-medal">${rank}</span>${r.av?avatarImg(r.av):''}<span class="lb-name">${r.name}${(meId && r.id===meId)?' (أنت)':''}${r.title?' '+r.title:''}${isKing && r.title!=='ملك المدينة' ? ' ملك المدينة' : ''}${role?(' '+councilRoleBadge(role)):''}<small class="muted">مستوى ${r.level} • ${r.wins} فوز / ${r.losses} خسارة</small></span><b class="lb-pts">${r.elo} تقييم</b></div>`; }).join('')||'<p class="muted">لا يوجد لاعبون بعد.</p>';
    };
    paintRows(null);
    // التعزيزات متوازية بمهلة؛ فشل أي منها يُبقي الرسم الأول سليماً.
    const [summary, kingId] = await Promise.all([
      /* fix pass 2 — one retry: a single summary failure left the board
         on stale snapshots contradicting the Arena (Dec 12 playtest). */
      loadMatchSummary().then(s=>s||loadMatchSummary()).catch(()=>null),
      withTimeout(currentKingId(), NET_TIMEOUT_MS, 'ladder:king').catch(()=>null),
    ]);
    if(summary) rows.forEach(r=>{ const s=summary.get(r.id); if(s){ r.wins=Math.max(r.wins, s.wins); r.losses=Math.max(r.losses, s.losses); r.elo=Math.max(1000, s.elo); } });
    rows.sort((a,b)=>b.elo-a.elo);
    paintRows(kingId);
    /* v129.7 — council role badges on the players board (one small query
       per week, cached; a missing council table simply shows no badges). */
    if(typeof loadCouncilRolesAll==='function'){ try{ await withTimeout(loadCouncilRolesAll(), NET_TIMEOUT_MS, 'ladder:roles'); paintRows(kingId); }catch(e){} }
  }catch(e){ el.innerHTML='<p class="muted">تعذّر تحميل الترتيب. <button class="btn small" onclick="window.__retryLeaderboard()">حاول مجدداً</button></p>'; }
}

/* ================= v42 — Hall of Legends ================= */
function playerLegend(){
  if(!(state.king || Math.max(0, Math.round(num(state.warPoints, 0)))>=1000)) return null;
  return { id:'me', name:cleanStr(state.name, 'لاعب'), title:'أسطورة الموسم الحالي', season:currentSeason(), achievement: state.king ? 'ملك المدينة في الموسم الحالي' : 'جمع 1000+ نقطة حرب', avatar:cleanStr(state.avatar, 'av1'), power:calcPower() };
}
/* v96 — demoting a legend to a past legend must demote the subtitle
   too: v92 changed only the title, so a demoted king (Meno, season 742)
   kept «ملك المدينة في الموسم الحالي» under a «أسطورة سابقة» badge and
   the hall showed two current kings. */
function demoteLegend(l){
  return { ...l, title:'أسطورة سابقة', achievement:(l.achievement==='ملك المدينة في الموسم الحالي' ? 'ملك المدينة في موسم سابق' : l.achievement) };
}
function legendCardHtml(l){
  const av = D.avatars.find(a=>a.id===l.avatar);
  const beaten = (state.legendsBeaten||{})[l.id]===weekKey();
  /* v96 — the subtitle derives from the same current-king state as the
     badge: only the current season's king may claim «ملك المدينة في
     الموسم الحالي». Belt-and-braces on top of demoteLegend(): even a
     stale DB row whose achievement was never healed can never render
     as a current king. */
  const isCurrentKing = l.title==='أسطورة الموسم الحالي' && l.season===currentSeason();
  const achievement = (!isCurrentKing && l.achievement==='ملك المدينة في الموسم الحالي') ? 'ملك المدينة في موسم سابق' : l.achievement;
  /* v129.3 — a demoted row must never still print the current season
     number: the playtest saw «الموسم 742» beside «ملك المدينة في موسم
     سابق» while 742 IS the current season, which read as two kings. */
  const seasonLine = (l.title==='أسطورة سابقة' && l.season===currentSeason()) ? 'موسم سابق' : 'الموسم '+l.season;
  const isTrainingLegend = ['petra','rook','lilith','mira','dario'].includes(l.id);
  return `<div class="card legend-card"><div class="legend-top"><div class="legend-avatar">${av?avatarImg(av):''+ic('person')+''}</div><div><h3>${l.name}</h3><p>${l.title} · ${seasonLine}</p><p class="muted">${achievement}</p>${isTrainingLegend?'<p><span class="training-badge">أسطورة تدريبية</span></p>':''}${(typeof l.power==='number' && isFinite(l.power) && l.power>0)?`<p>${ic('swords')} قوة ${Math.round(l.power)}</p>`:''}</div></div>${(l.id==='me'||(l.playerId && user && String(l.playerId)===String(user.id)))?'<p class="muted">هذه أسطورتك — لا يمكنك تحدي نفسك</p>':(beaten?'<p><b>هزمت هذه الأسطورة هذا الأسبوع.</b></p>':`<button class="btn primary" onclick="window.__challengeLegend('${l.id}')">${ic('swords')} تحدَّ الأسطورة (5 ${energyIcon()})</button>`)}</div>`;
}
function hallHtml(){
  const list = dedupeHallLegends(hallCache.legends||[]);
  const note = hallCache.tableMissing ? '<p class="muted">تعذّر تحميل قاعة السيرفر — تُعرض الأساطير المحفوظة.</p>' : '';
  return note + (list.length ? list.map(legendCardHtml).join('') : '<p class="muted">لا أساطير بعد.</p>');
}
/* v129.3 — exactly ONE current-season king, enforced on EVERY Hall
   render (not just the load path): if several entries still claim the
   title, keep the succession winner first, then the viewer's own king
   row, then the first row — and demote the rest (display-only; the DB
   rows are untouched). Idempotent: a list that is already clean comes
   back unchanged. */
function dedupeHallLegends(list){
  const curSeason = currentSeason();
  const currentOnes = (list||[]).filter(l=>l.title==='أسطورة الموسم الحالي' && l.season===curSeason);
  if(currentOnes.length<=1) return list;
  const rank = l => ((l.achievement||'').indexOf('هزم الأسطورة')===0 ? 0 : (l.id==='me' && state.king ? 1 : 2));
  const keep = currentOnes.slice().sort((a,b)=>rank(a)-rank(b))[0];
  return list.map(l=>(l!==keep && l.title==='أسطورة الموسم الحالي' && l.season===curSeason) ? demoteLegend(l) : l);
}
async function loadHallOfLegends(){
  if(!$('#hall-of-legends')) return;
  let legends = SEEDED_LEGENDS.slice();
  const me = playerLegend();
  if(me) legends = [me].concat(legends);
  hallCache.live = false; hallCache.loaded = true;
  /* v129.11 — اعرض البذور فوراً بدل انتظار السيرفر (لا هيكل أبدي)، وأعد
     التقاط الصندوق قبل كل رسم (قد تُعاد بناء الشاشة أثناء الانتظار). */
  const paint = ()=>{ const box2 = $('#hall-of-legends'); if(currentScreen==='leaderboard' && box2) box2.innerHTML = hallHtml(); };
  paint();
  if(sb && user){
    try{
      const { data } = await timedQuery(sb.from('hall_of_legends').select('*').order('season', { ascending:false }).limit(20), NET_TIMEOUT_MS, 'hall');
      if(data && data.length){
        hallCache.live = true;
        /* v69 (playtest #2) — the hall used to show a hardcoded 600 for
           every real player. Read each player's saved snapshot for their
           real powerCache (updated in renderTop on every render), with
           calcPowerFromStats as the fallback. Seeded legends keep their
           defined powers (historical figures, not live players). */
        let snapById = {};
        try{
          const ids = data.map(r=>r.player_id).filter(Boolean);
          if(ids.length){ const { data: profs } = await timedQuery(sb.from('profiles').select('id, snapshot').in('id', ids), NET_TIMEOUT_MS, 'hall:profiles'); (profs||[]).forEach(p=>{ snapById[String(p.id)] = (p.snapshot&&typeof p.snapshot==='object')?p.snapshot:{}; }); }
        }catch(e){}
        const ownStaleRowIds = [];
        const ownStaleKingRowIds = []; /* v96 — own rows whose subtitle still claims current king: heal the achievement too, not just the title. */
        const dbLegends = data.map(r=>{ const s=snapById[String(r.player_id)]||{}; let power = Math.max(0, Math.round(num(s.powerCache, 0))); if(!power && s.stats) power = calcPowerFromStats(s.stats, s.level); return { id:'db-'+String(r.id), playerId:r.player_id, name:cleanStr(r.player_name, 'لاعب'), title:cleanStr(r.title, 'أسطورة'), season:Math.max(0, Math.round(num(r.season, 0))), achievement:cleanStr(r.achievement, ''), avatar:cleanStr(r.avatar, 'av1'), power }; })
          /* v70 (playtest #3) — the hall showed three season numbers at
             once (Battle Pass 742, Meno "الموسم 1", seeded legends
             739–741): one stale DB row (Meno, season 1, title 'أسطورة
             الموسم الحالي') survived the v69 code fix. Dedupe by player
             (newest season wins — the query is ordered by season desc).
             v92 — DEMOTE any row whose title asserts current-season status
             but carries a stale season: it is a PAST legend, not the current
             one (the v70 promotion to the current season created a second
             «أسطورة الموسم الحالي» beside the real holder, Kiras). v80 —
             the v70 fire-and-forget heal never landed (Meno's row STILL says
             season 1 in the DB): collect the viewer's own stale rows and
             AWAIT the heal below (it now demotes the title, not the season);
             the v80 SQL delta also heals every stale row server-side.
             Past-season seeded legends keep their real seasons — they are
             history, labelled as such by the hall. */
          .filter((l,i,arr)=> arr.findIndex(x=>x.name===l.name)===i)
          .map(l=>{
            if(l.title==='أسطورة الموسم الحالي' && l.season!==currentSeason()){
              if(sb && user && l.playerId && String(l.playerId)===String(user.id)){ ownStaleRowIds.push(String(l.id).replace('db-','')); if(l.achievement==='ملك المدينة في الموسم الحالي') ownStaleKingRowIds.push(String(l.id).replace('db-','')); }
              return demoteLegend(l);
            }
            return l;
          });
        if(ownStaleRowIds.length){
          /* v129.47 SQL30: hall writes only via hall_enshrine (own row,
             name from profile); direct update only while RPC missing. */
          const _ownRow = data.find(r=>String(r.player_id)===String(user.id));
          const _hr = await nfRpcCall('hall_enshrine', { p_season:Math.max(700, Math.round(num(_ownRow&&_ownRow.season, currentSeason()))), p_title:'أسطورة سابقة', p_achievement:ownStaleKingRowIds.length?'ملك المدينة في موسم سابق':((_ownRow&&_ownRow.achievement)||''), p_avatar:(_ownRow&&_ownRow.avatar)||state.avatar||'av1' });
          if(_hr.missing){
            try{ await timedQuery(sb.from('hall_of_legends').update({ title:'أسطورة سابقة' }).in('id', ownStaleRowIds).eq('player_id', user.id), NET_TIMEOUT_MS, 'hall:heal'); }catch(e){}
            if(ownStaleKingRowIds.length){ try{ await timedQuery(sb.from('hall_of_legends').update({ achievement:'ملك المدينة في موسم سابق' }).in('id', ownStaleKingRowIds).eq('player_id', user.id), NET_TIMEOUT_MS, 'hall:heal2'); }catch(e){} }
          }
        }
        const names = new Set(dbLegends.map(l=>l.name));
        legends = dbLegends.concat(legends.filter(l=>!names.has(l.name)));
      }
      /* Enshrine the player themself once per season (own row only).
         v70 — upsert by player, not insert-if-none-for-season: a player
         keeps ONE legend row, migrated to the current season when they
         qualify again, so stale rows (e.g. season 1) can never linger
         beside the current one. v80 — also re-enshrine when the player
         qualifies but has NO row (e.g. their row was taken by a
         succession and their snapshot still said saved): the select
         below is the source of truth, not the local marker. */
      if(me){
        try{
          const season = currentSeason();
          const { data:existing } = await timedQuery(sb.from('hall_of_legends').select('id, achievement').eq('player_id', user.id).maybeSingle(), NET_TIMEOUT_MS, 'hall:enshrine');
          if(!existing || state.legendSavedSeason!==season){
            /* v80 — never overwrite a succession row («هزم الأسطورة X»). */
            if(!(existing && (existing.achievement||'').startsWith('هزم الأسطورة'))){
              const _hr = await nfRpcCall('hall_enshrine', { p_season:season, p_title:me.title, p_achievement:me.achievement, p_avatar:me.avatar });
              if(_hr.missing){
                if(!existing) await timedQuery(sb.from('hall_of_legends').insert({ season, player_id:user.id, player_name:state.name, title:me.title, achievement:me.achievement, avatar:me.avatar }), NET_TIMEOUT_MS, 'hall:enshrine2');
                else await timedQuery(sb.from('hall_of_legends').update({ season, player_name:state.name, title:me.title, achievement:me.achievement, avatar:me.avatar }).eq('id', existing.id), NET_TIMEOUT_MS, 'hall:enshrine3');
              }
            }
            state.legendSavedSeason = season; await saveCloud();
          }
        }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); hallCache.tableMissing = true; }
      }
    }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); hallCache.tableMissing = true; }
  }
  /* v92 — exactly ONE legend of the current season (see
     dedupeHallLegends above). */
  legends = dedupeHallLegends(legends);
  hallCache.legends = legends;
  paint();   // v129.11 — إعادة التقاط الصندوق هنا، لا المتغير القديم
}
window.__challengeLegend = async (id)=>{
  const l = (hallCache.legends||[]).find(x=>x.id===id);
  if(!l) return toast('أسطورة غير موجودة');
  /* v80 — self-challenge: the old guard blocked only the local 'me'
     entry, so a player could challenge (and beat) their OWN server
     row — Mina did exactly that. Block your own row too. */
  if(id==='me' || (l.playerId && user && String(l.playerId)===String(user.id))) return toast('لا يمكنك تحدي نفسك');
  const wk = weekKey();
  if((state.legendsBeaten||{})[id]===wk) return toast('هزمت هذه الأسطورة هذا الأسبوع بالفعل');
  if(state.energy<5) return toast('طاقة غير كافية (تحتاج 5)');
  state.energy -= 5;
  const myPower = calcPower();
  const chance = Math.max(0.2, Math.min(0.8, 0.5 + (myPower - l.power)/2000));
  const win = Math.random() < chance;
  if(win){
    state.gold += 300; const legendBonus=trackGold(300); const legendTotal=300+legendBonus; state.shards += 10;
    state.legendsBeaten = state.legendsBeaten||{}; state.legendsBeaten[id] = wk;
    const gotTitle = grantTitle('قاتل الأساطير');
    const legendXpGot=gainXp(50);
    logActivity('هزمت الأسطورة '+l.name+' +'+legendTotal+' ذهب، +10 '+SHARD_TXT+'، +'+legendXpGot+' خبرة');
    await saveCloud();
    /* v80 — SUCCESSION: beating a REAL player's legend row (a db row)
       takes their place in the Hall — the winner becomes the legend.
       Server-enforced by claim_legend_succession(): the RPC verifies
       the win from the caller's saved snapshot (legendsBeaten['db-<id>']
       = this week), so a forged call changes nothing. Seeded legends
       have no db row and are untouched (local rewards only, as today).
       On success, mark the row saved for this season so the enshrine
       path below never overwrites the succession achievement. */
    let becameLegend = false;
    if(sb && user && String(id).indexOf('db-')===0){
      try{
        const { data:succ, error:succErr } = await sb.rpc('claim_legend_succession', { p_legend_id:String(id).replace('db-',''), p_week_key:wk });
        if(!succErr && succ && succ.ok===true){ becameLegend = true; state.legendSavedSeason = currentSeason(); await saveCloud(); logActivity('أصبحت أسطورة الموسم بعد هزيمة '+l.name); }
      }catch(e){}
    }
    renderTop(); renderLeaderboard();
    toast('هزمت الأسطورة '+l.name+'! +'+legendTotal+' ذهب، +10 شظايا، +'+legendXpGot+' خبرة'+(gotTitle?' — لقب جديد: قاتل الأساطير':'')+(becameLegend?' — أصبحت أنت أسطورة الموسم الآن!':''));
  } else {
    logActivity('خسرت أمام الأسطورة '+l.name);
    await saveCloud(); renderTop(); renderLeaderboard();
    toast('خسرت أمام الأسطورة '+l.name+' — قوّتك '+myPower+' مقابل '+l.power+'، جرّب مرة أخرى!');
  }
};

/* ================= v42 — 20v20 faction battle ================= */
/* ================= v100 — Quests tabs =================
   The 9 stacked sections become 8 top tabs (login reward + wheel merge
   into «مكافآت اليوم»). Same model as the v98 Leaderboard tabs:
   state.questTab sanitized on load, go() resets to the first tab on every
   open, only the active pane renders. */
window.__goQuestsTab = t=>{
  const tab = questTabMigrate(t); /* v129.23 — old deep-link ids map to the 4 merged tabs */
  if(currentScreen==='quests' && state){ state.questTab = tab; saveSoon(); renderQuests(); window.scrollTo(0,0); return; }
  pendingQuestTab = tab; go('quests');
};
window.__setQuestTab = t => { state.questTab = questTabMigrate(t); saveSoon(); renderQuests(); window.scrollTo(0,0); };
/* v129.17 (E-4) — the daily quest q4 target is dynamic: 3,000 gold at levels 1–3, 5,000 from level 4. The 5,000 target was borderline-impossible for a casual L1–3 player (~4,700 gold earnable on days 1–3) but comfortable from L4. data.js keeps target 5000 (the L4+ value); this helper is the single source of truth for display, claim and red-dot checks. For every other quest it is a pass-through. */
function dailyQuestTarget(q){ if(!q) return 0; if(q.id==='q4') return Math.max(1, Math.round(num(state&&state.level,1)))<=3 ? 3000 : 5000; return Math.max(0, Math.round(num(q.target,0))); }
function renderQuests(){
  const qRow = (q, prog, claimed, claimCall, extras)=>{
    const target = dailyQuestTarget(q);
    const pct = Math.max(0, Math.min(100, Math.round((Math.max(0, Math.round(num(prog, 0)))/target)*100)));
    const done = Math.max(0, Math.round(num(prog, 0)))>=target;
    const ex = extras || {};
    const rewardTxt = [ q.reward.gold? previewGold(q.reward.gold,'plain')+' '+goldIcon():'', q.reward.shards? q.reward.shards+' '+SHARD_GEM:'', ex.xp? '+'+previewXp(ex.xp)+' خبرة':'', ex.pass? '+'+ex.pass+' نقاط تذكرة الموسم':'' ].filter(Boolean).join(' · ');
    const chip = claimed ? '<span class="quest-chip claimed">استُلمت</span>'
      : done ? '<button class="btn small quest-claim-btn" onclick="'+claimCall+'">استلم</button>'
      : '<span class="quest-chip ongoing"></span>';
    return `<div class="quest-item"><div class="quest-top"><b>${q.name}</b>${chip}</div><div class="quest-bar"><i class="${done?'done':''}" style="width:${pct}%"></i></div><p class="quest-meta">${rewardTxt} · ${Math.min(Math.max(0, Math.round(num(prog, 0))),target)}/${target}</p>${ex.note?'<p class="muted">'+ex.note+'</p>':''}</div>`;
  };
  /* v129.23 — claimable rows first inside a section, then ongoing,
     then claimed (stable within each group). */
  const byClaimable = rows => rows.slice().sort((a,b)=>a.rank-b.rank).map(r=>r.html).join('');
  const rankOf = (prog, target, claimed)=> claimed ? 2 : (prog>=target ? 0 : 1);
  /* v129.23 — 4 tabs only (Mina: 9 tabs merged). Saved old ids migrate. */
  let tab = questTabMigrate(state && state.questTab);
  if(state) state.questTab = tab;
  const btn = (t,label)=>`<button class="btn${tab===t?' primary':''}" onclick="window.__setQuestTab('${t}')">${label}</button>`;
  const tabsHtml = screenHead('quests') + `<div class="quest-tabs">${btn('today','اليوم')}${btn('week','الأسبوع')}${btn('story','القصة')}${btn('achievements','الإنجازات')}</div>`;
  if(tab==='week'){
    const weekly = byClaimable(D.weeklyQuests.map(q=>{ const prog=weeklyProgress(q.id); const claimed=!!(state.weeklyClaimed||{})[q.id]; return { rank:rankOf(prog,q.target,claimed), html:qRow(q, prog, claimed, "window.__claimWeekly('"+q.id+"')", {xp:10}) }; }));
    const personal = byClaimable(generatePersonalQuests().map(q=>{ const prog=q.prog(); const claimed=!!((state.pquests||{}).claimed||{})[q.id]; return { rank:rankOf(prog,q.target,claimed), html:qRow(q, prog, claimed, "window.__claimPersonalQuest('"+q.id+"')") }; }));
    if(typeof bgLoad==='function' && typeof loadCouncil==='function') bgLoad(loadCouncil, 'council'); /* v129.32 — faction quest progress/claims */
    $('#screen-quests').innerHTML = tabsHtml
      + `<div class="card quest-card"><h3 class="quest-head">مهام الفصيل الأسبوعية</h3>${typeof factionQuestsHtml==='function'?factionQuestsHtml():''}</div>`
      + `<div class="card quest-card"><h3 class="quest-head">المهام الأسبوعية</h3>${weekly}</div>`
      + `<div class="card quest-card"><h3 class="quest-head">مهامك أنت</h3>${personal}</div>`
      + passCardHtml();
    return;
  }
  if(tab==='story'){
    const ss=state.seasonStory||{chapter:0, done:[]}; const storyDone=(ss.done||[]).length;
    $('#screen-quests').innerHTML = tabsHtml
      + `<div class="card"><div class="quest-top"><b>قصة الموسم</b><button class="btn small" onclick="window.__goScreen('story')">${storyDone>=4?'أكملتها':'الفصل '+(storyDone+1)+' من 4'}</button></div>${progressBarHtml(storyDone, 4, 'فصول مكتملة')}</div>`
      + `<div class="card"><h3>مهام الأسلحة الأسطورية</h3>${(D.legendChains||[]).map(ch=>{ const done=legendDoneCount(ch.id); const claimed=!!((state.legendClaimed||{})[ch.id]) || (state.inventory||[]).includes(ch.reward); state.legendQuests[ch.id]=done; return `<div style="margin:10px 0"><b>${ch.name}</b> — الجائزة: ${ch.rewardName} ${claimed?'<span class="badge">تم الاستلام</span>':''}${progressBarHtml(done, ch.stages.length, 'مراحل مكتملة')}${ch.stages.map((st,i)=>`<span>${legendStageDone(ch.id,i)?'تم ':'باقي '}${st.desc}</span>`).join('<br>')}<br>${(!claimed && done>=3)?`<button class="btn primary" onclick="window.__claimLegend('${ch.id}')">استلم ${ch.rewardName}</button>`:''}</div>`; }).join('')}</div>`;
    return;
  }
  if(tab==='achievements'){
    const rows = byClaimable(D.achievements.map(a=>{ const met=achievementMet(a.id); const claimed=!!(state.achievements||{})[a.id]; const pr=achievementProgress(a.id); return { rank:rankOf(met?1:0,1,claimed), html:`<div class="quest-item"><div class="quest-top"><b>${claimed?'تم ':''}${a.name}</b>${met&&!claimed?' <span class="quest-chip ready">جاهز للاستلام</span>':''}${claimed?'<span class="quest-chip claimed">استُلمت</span>':(met?`<button class="btn small quest-claim-btn" onclick="window.__claimAchievement('${a.id}')">استلم</button>`:'<span class="quest-chip ongoing"></span>')}</div><p class="quest-meta">${a.desc} · ${previewGold(a.reward.gold,'plain')} ${goldIcon()}${a.reward.shards?(' + '+a.reward.shards+' '+SHARD_GEM):''}</p>${progressBarHtml(pr.cur, pr.target, '')}</div>` }; }));
    $('#screen-quests').innerHTML = tabsHtml + `<div class="card"><h3>الإنجازات</h3>${rows}<p class="muted">الألقاب الدائمة — اضغط على لقب مملوك لعرضه:</p>${titlesHtml()}</div>`;
    return;
  }
  /* «اليوم» — daily quests + login rewards/wheel + active event
     section (frost while event/claims open; full moon while active). */
  const frostVisible = typeof frostQuestsVisible==='function' && frostQuestsVisible();
  if(frostVisible) loadFrostBossState(); /* q4 claimable state mirrors the server cache; loaderGate TTL, re-renders quests on change */
  const daily = byClaimable(D.dailyQuests.map(q=>{ const qv=Math.max(0, Math.round(num(state.quests[q.id], 0))); const claimed=!!(state.dailyClaimed||{})[q.id]; return { rank:rankOf(qv,dailyQuestTarget(q),claimed), html:qRow(q, qv, claimed, "window.__claimQuest('"+q.id+"')", {xp:10, pass:10, note:q.id==='q2'?('كل ضربة على زعيم الغارة التعاوني أو الكاردينال الأحمر في الساحة تُحسب هنا اليوم ('+Math.min(5,qv)+'/5). زعيم اليوم وفوز الساحة والخصم الشخصي لا يُحسب هنا.'):''}) }; }));
  $('#screen-quests').innerHTML = tabsHtml
    + ''
    + `<div class="card quest-card"><h3 class="quest-head">المهام اليومية</h3>${daily}</div>`
    + wheelCardHtml() + loginRewardHtml() + (frostVisible ? frostQuestsPaneHtml() : '') /* v129.47 daily first, frost last */
    + (isFullMoonNow() ? `<div class="card"><h3>حدث ليلة البدر</h3><p>الحدث جارٍ الآن! — طوال يوم الجمعة</p></div>` : '');
}
window.__claimQuest = async (id)=>{ const q=(D.dailyQuests||[]).find(x=>x.id===id); if(!q) return toast('مهمة غير موجودة'); if((state.dailyClaimed||{})[id]) return toast('استلمت هذه المهمة من قبل'); const qv=Math.max(0, Math.round(num(state.quests[id], 0))); if(qv<dailyQuestTarget(q)) return toast('لم تكمل هذه المهمة بعد'); if(!(await nfClaim('daily_quest','dq:'+cairoDateStr()+':'+id, q.reward.gold+goldBonusFor(q.reward.gold), q.reward.shards, 0, ()=>{ state.dailyClaimed=state.dailyClaimed||{}; state.dailyClaimed[id]=true; saveCloud(); renderQuests(); }))) return; state.dailyClaimed=state.dailyClaimed||{}; /* v129.43 */ state.dailyClaimed[id]=true; state.gold+=q.reward.gold; const dqBonus=trackGold(q.reward.gold); const dqTotal=q.reward.gold+dqBonus; state.shards+=q.reward.shards; /* v121 (Batch 3, M-09) — daily-quest claims paid 0 XP (only +10 pass XP). Now +10 XP per claim, same scale as the pass XP already granted. */ const dqXpGot=gainXp(10); /* v73 — daily challenges are one of the four Battle Pass XP sources the Top-up card lists, but claiming one awarded 0. */ awardPassXp(10); logActivity('استلمت مكافأة مهمة يومية +'+dqTotal+' ذهب، +'+dqXpGot+' خبرة'); renderTop(); renderQuests(); toast('استلمت المكافأة!'+(dqTotal>0?' +'+dqTotal+' ذهب،':'')+(q.reward.shards?' +'+q.reward.shards+' شظايا،':'')+' +'+dqXpGot+' خبرة، +10 نقاط تذكرة الموسم'); saveCloud(); };
window.__claimAchievement = async id=>{ const a=(D.achievements||[]).find(x=>x.id===id); if(!a) return toast('إنجاز غير موجود'); if((state.achievements||{})[id]) return toast('استلمت هذا الإنجاز من قبل'); if(!achievementMet(id)) return toast('لم تحقق شرط هذا الإنجاز بعد'); if(!(await nfClaim('achievement','ach:'+id, a.reward.gold+goldBonusFor(a.reward.gold), a.reward.shards, 0, ()=>{ state.achievements[id]=true; saveCloud(); renderQuests(); }))) return; state.achievements[id]=true; /* v129.43 */ state.gold+=a.reward.gold; const achBonus=trackGold(a.reward.gold); const achTotal=a.reward.gold+achBonus; state.shards+=a.reward.shards; const tt=(D.titles||[]).find(x=>x.check===id); const gotTitle=tt?grantTitle(tt.name):false; logActivity('إنجاز «'+a.name+'» +'+achTotal+' ذهب'); renderTop(); renderQuests(); saveCloud(); toast('إنجاز «'+a.name+'»!'+(achTotal>0?' +'+achTotal+' ذهب':'')+(a.reward.shards?('، +'+a.reward.shards+' شظايا'):'')+(gotTitle?' — لقب جديد: '+tt.name:'') ); };
window.__claimWeekly = async id=>{ const q=(D.weeklyQuests||[]).find(x=>x.id===id); if(!q) return toast('مهمة غير موجودة'); if((state.weeklyClaimed||{})[id]) return toast('استلمت هذه المهمة من قبل'); if(weeklyProgress(id)<q.target) return toast('لم تكمل هذه المهمة بعد'); if(!(await nfClaim('weekly_quest','wq:'+weekKey()+':'+id, q.reward.gold+goldBonusFor(q.reward.gold), q.reward.shards, 0, ()=>{ state.weeklyClaimed[id]=true; saveCloud(); renderQuests(); }))) return; state.weeklyClaimed[id]=true; /* v129.43 */ state.gold+=q.reward.gold; const wqBonus=trackGold(q.reward.gold); const wqTotal=q.reward.gold+wqBonus; state.shards+=q.reward.shards; /* v121 (Batch 3, M-09) — weekly-quest claims paid 0 XP too. Now +10 XP per claim, like the daily claims. */ const wqXpGot=gainXp(10); renderTop(); renderQuests(); saveCloud(); toast('استلمت مكافأة المهمة الأسبوعية!'+(wqTotal>0?' +'+wqTotal+' ذهب،':'')+(q.reward.shards?' +'+q.reward.shards+' شظايا،':'')+' +'+wqXpGot+' خبرة'); };
/* v62 — wheel rework: 8 segments, weighted (shards are rare — it's
   luck). Shard chance 10% total (was 50%): 5 ◆ at 7.5%, 10 ◆ jackpot
   at 2.5%. Expected shards ~0.6/day (was ~3.75). Prize is still picked
   FIRST (weighted), then the wheel rotates to it — the visual never
   shows a different prize than the one awarded. Spin stays 5 turns /
   4.2s, once per day via state.wheelDate. */
const WHEEL_PRIZES = [
  { kind:'gold', amt:100, w:20, label:'100', label2:'ذهب', color:'#D4AF37', text:'#16233F' },
  { kind:'gold', amt:200, w:20, label:'200', label2:'ذهب', color:'#16233F', text:'#F5EDD8' },
  { kind:'gold', amt:300, w:15, label:'300', label2:'ذهب', color:'#8E6B1F', text:'#F5EDD8' },
  { kind:'energy', amt:10, w:15, label:'10', label2:'طاقة', color:'#C0392B', text:'#FFFFFF' },
  { kind:'scrap', amt:5, w:10, label:'5', label2:'أحجار ظل', color:'#6C3483', text:'#FFFFFF' },
  { kind:'xp', amt:50, w:10, label:'50', label2:'خبرة', color:'#D4AF37', text:'#FFFFFF' },
  { kind:'shard', amt:5, w:7.5, label:'5', label2:'شظايا', color:'#C0392B', text:'#FFFFFF' },
  { kind:'shard', amt:10, w:2.5, label:'10', label2:'شظايا', color:'#D4AF37', text:'#FFFFFF', jackpot:true },
];
function wheelPickPrize(){
  let r = Math.random()*100, acc = 0;
  for(let i=0;i<WHEEL_PRIZES.length;i++){ acc += WHEEL_PRIZES[i].w; if(r < acc) return i; }
  return WHEEL_PRIZES.length-1;
}
function wheelPrizeText(p){
  if(p.kind==='gold') return '+'+p.amt+' ذهب';
  if(p.kind==='shard') return '+'+p.amt+' شظايا'+''+(p.jackpot?' — الجائزة الكبرى':'');
  if(p.kind==='energy') return '+'+p.amt+' طاقة';
  if(p.kind==='scrap') return '+'+p.amt+' أحجار الظل'; /* v123 — stoneIcon() markup removed: the result feeds textContent sinks (wheel result line + toast), so the icon showed as raw SVG. */
  if(p.kind==='xp') return '+'+p.amt+' خبرة';
  return '';
}
let wheelRot = 22.5, wheelSpinning = false; /* fix pass 2 — rest mid-slice, not on the seam */
/* v119 (Batch 2, M-06) — segment angles are proportional to the real
   weights now (20/20/15/15/10/10/7.5/2.5 → 72°/72°/54°/54°/36°/36°/
   27°/9°). Before this the 8 equal 45° segments implied 12.5% each
   while the 10 ◆ jackpot is really 2.5%. */
function wheelSegAngles(){
  /* v129.17 (playtest 2026-12-10 #4) — EQUAL 45° slices: the weighted
     angles (72°/72°/54°/54°/36°/36°/27°/9°) made the two shard slices so
     narrow that the pointer landed on their boundary at rest, and the
     wheel read as broken. The PICK stays weighted (jackpot 2.5%) — only
     the visual is equal now, so the pointer always has a full 45° slice
     to land on. (Trade-off, noted: the visual implies 12.5% per slice
     while the true odds differ — the v119 weighted visual was the
     opposite trade-off; the playtest asked for equal slices.) */
  return WHEEL_PRIZES.map((p,i)=>({ a0:i*45, a1:(i+1)*45 }));
}
function wheelSegMid(i){ const a=wheelSegAngles()[i]; return (a.a0+a.a1)/2; }
function wheelSvgInner(){
  const pt = (a,r)=>{ const rad=a*Math.PI/180; return [100 + r*Math.sin(rad), 100 - r*Math.cos(rad)]; };
  const angs = wheelSegAngles();
  return WHEEL_PRIZES.map((s,i)=>{
    const a0=angs[i].a0, a1=angs[i].a1, m=(a0+a1)/2;
    const [x0,y0]=pt(a0,96), [x1,y1]=pt(a1,96);
    const stroke = s.jackpot ? '#FFD700' : '#F5EDD8';
    const sw = s.jackpot ? 3 : 1.5;
    const fs = (a1-a0)<20 ? 10 : 13; /* narrow slices (jackpot 9°) get a smaller label */
    const _amt=s.kind==='gold'?s.amt+(typeof goldBonusFor==='function'?goldBonusFor(s.amt):0):s.kind==='xp'?(typeof previewXp==='function'?previewXp(s.amt):s.amt):s.amt; /* v129.56.4 playtest: slice shows total actually granted incl companion/VIP/XP multipliers (300 slice granted 367 silently) */ return `<path d="M100,100 L${x0.toFixed(1)},${y0.toFixed(1)} A96,96 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${s.color}" stroke="${stroke}" stroke-width="${sw}"/><text x="100" y="40" transform="rotate(${m} 100 100)" text-anchor="middle" fill="${s.text}" font-size="${fs}" class="wheel-seg-label">${s.label2?`<tspan x="100" dy="-0.35em">${_amt}</tspan><tspan x="100" dy="1.05em" font-size="11">${s.label2}</tspan>`:_amt}</text>`;
  }).join('') + `<circle cx="100" cy="100" r="96" fill="none" stroke="#D4AF37" stroke-width="4"/>`;
}
function wheelCardHtml(){
  /* v129.17 (playtest #4) — the rest rotation PERSISTS: the old code reset
     wheelRot = 0 on every render, so finish()'s renderQuests() rebuilt the
     wheel at rotation 0 right after the spin — the pointer ended on the
     5◆/10◆ boundary (351°) while the prize text said +300 gold. The
     spun wheel now re-renders at its final angle (wheelRot % 360), so the
     pointer stays on the prize slice; an unspun wheel renders at 0. */
  const spun = state.wheelDate===cairoDateStr();
  /* v129.3 — show the persisted prize after the rebuild (see #1): the
     v69 refresh wiped the DOM-only prize line. A prize from another day
     never shows. */
  const lastPrize = (state.wheelLastPrize && state.wheelLastPrize.date===cairoDateStr()) ? cleanStr(state.wheelLastPrize.text, '') : '';
  return `<div class="card wheel-card"><h3>عجلة الحظ اليومية</h3><p class="muted">النسب الحقيقية: ذهب 55% · طاقة 15% · أحجار 10% · خبرة 10% · 5 شظايا 7.5% · الجائزة الكبرى 10 شظايا 2.5% · أرقام الذهب والخبرة شاملة مكافآتك الحالية</p>
  <div class="wheel-wrap"><div class="wheel-pointer">▼</div>
  <svg class="wheel-svg" id="wheel-svg" viewBox="0 0 200 200" role="img" aria-label="عجلة الحظ" style="transform:rotate(${spun ? (((wheelRot%360)+360)%360) : 22.5}deg)">${wheelSvgInner()}</svg>
  <div class="wheel-hub">${SHARD_GEM}</div></div>
  <p id="wheel-result" class="wheel-result">${spun ? (lastPrize ? 'ربحت '+lastPrize+'!' : 'أدرتها اليوم') : ''}</p>
  <button class="btn" id="wheel-btn" ${(spun||wheelSpinning)?'disabled':''} onclick="window.__wheel()">أدر العجلة</button></div>`;
}
window.__wheel = async ()=>{
  if(wheelSpinning) return; wheelSpinning=true; /* v129.47 lock before await */
  if(state.wheelDate===cairoDateStr()){ wheelSpinning=false; return toast('أدرتها اليوم بالفعل'); }
  wheelRot = 22.5; /* v129.17 (playtest #4) — every spin starts from rest (mid-slice): 5 turns + delta to the prize slice centre. */
  let idx = wheelPickPrize();
  /* v119 (M-06) — an energy prize is re-rolled when energy is already
     full: before this it paid 0 while the result still said «+10 طاقة». */
  const maxE = Math.max(1, Math.round(num(state.maxEnergy, 20)));
  let guard = 0;
  while(WHEEL_PRIZES[idx].kind==='energy' && Math.max(0, Math.round(num(state.energy, 0)))>=maxE && guard++<10) idx = wheelPickPrize();
  if(WHEEL_PRIZES[idx].kind==='energy' && Math.max(0, Math.round(num(state.energy, 0)))>=maxE) idx = 0; /* still energy after 10 re-rolls: fall back to gold 100, never a 0 prize */
  const p = WHEEL_PRIZES[idx];
  if(!(await nfClaim('wheel','wheel:'+cairoDateStr(), p.kind==='gold'?p.amt+goldBonusFor(p.amt):0, p.kind==='shard'?p.amt:0, p.kind==='scrap'?p.amt:0, ()=>{ state.wheelDate=cairoDateStr(); saveCloud(); renderQuests(); }))){ wheelSpinning=false; return; } /* v129.43/47 */
  /* v129.41 L2/L3: grant + date NOW, animation only after */
  const _st = state;
  state.wheelDate = cairoDateStr();
  let wheelGoldTotal=0, wheelEnergyGot=0, wheelXpGot=0;
  if(p.kind==='gold'){ state.gold+=p.amt; wheelGoldTotal=p.amt+trackGold(p.amt); }
  else if(p.kind==='shard') state.shards+=p.amt;
  else if(p.kind==='energy'){ const eBefore=Math.max(0, Math.round(num(state.energy, 0))); state.energy=Math.min(Math.max(1, Math.round(num(state.maxEnergy, 20))), eBefore+p.amt); wheelEnergyGot=Math.max(0, Math.round(num(state.energy, 0))-eBefore); }
  else if(p.kind==='scrap') state.scrap=(state.scrap||0)+p.amt;
  else if(p.kind==='xp') wheelXpGot=gainXp(p.amt);
  const _wheelTxt = p.kind==='gold' ? '+'+wheelGoldTotal+' ذهب ('+p.amt+' أساسي'+(wheelGoldTotal>p.amt?' + '+(wheelGoldTotal-p.amt)+' مكافأة مرافق/اشتراك مميز':'')+')' : p.kind==='energy' ? '+'+wheelEnergyGot+' طاقة' : p.kind==='xp' ? '+'+wheelXpGot+' خبرة ('+p.amt+' أساسي شامل المضاعفات)' : wheelPrizeText(p); /* v129.56.10 sector total breakdown */
  state.wheelLastPrize = { date:cairoDateStr(), text:_wheelTxt };
  saveCloud();
  const btn = document.getElementById('wheel-btn'); if(btn) btn.disabled = true;
  const svg = document.getElementById('wheel-svg');
  /* Segment idx mid-angle (clockwise from top) = wheelSegMid(idx); the
     pointer sits at the top. After rotation R the segment centre is at
     (mid + R) % 360 — we want 0, so R ≡ -mid. */
  const target = (360 - wheelSegMid(idx)) % 360;
  const delta = ((target - wheelRot) % 360 + 360) % 360;
  wheelRot = wheelRot + 360*5 + delta;
  if(svg) svg.style.transform = 'rotate(' + wheelRot + 'deg)';
  let done = false;
  const finish = async ()=>{
    if(done) return; done = true; wheelSpinning = false;
    if(!state || state!==_st) return;
    const res = document.getElementById('wheel-result');
    if(res) res.textContent = 'ربحت '+_wheelTxt+'!';
    renderTop();
    if(currentScreen==='quests') renderQuests();
    toast('عجلة الحظ: '+_wheelTxt);
  };
  if(svg) svg.addEventListener('transitionend', finish, { once:true });
  setTimeout(finish, 4500);
};
/* v63 — __login deleted: it was a wrapper around __claimLoginReward that nothing called. */
window.__setTitle = async t=>{ if(!(state.titles||[]).includes(t)) return toast('لم تفتح هذا اللقب بعد — أكمل شرطه أولاً'); state.activeTitle=t; await saveCloud(); renderTop(); if(currentScreen==='character'||currentScreen==='quests') renderScreen(currentScreen); toast('لقبك الآن: '+t); };
function renderSettings(){
  const av = state.avatar||'av1';
  $('#screen-settings').innerHTML = screenHead('settings') + `
  ${/* v104 — the profile card lives here ONLY now (Mina 2026-12-06). showEdit=false: the edit controls are directly below, so no button back to Settings. */playerProfileCardHtml(false)}
  <div class="card"><h3>الاسم والصورة</h3>
    <label>اسم العرض<input id="set-name" value="${cleanStr(state.name, 'لاعب').replace(/"/g,'')}" maxlength="16"></label>
    <p class="muted">لديك: ${Math.round(num(state.nameCard, 0))} بطاقة · استخدمت هذا الموسم: ${Math.round(num(state.nameChangesThisSeason, 0))}</p>
    <details><summary>غيّر الصورة</summary><div class="avatar-grid">${D.avatars.map(a=>{ const locked = a.frostShop && !(((state.eventFrost||{}).shopBought||{}).avatar>0); return `<div class="avatar-opt ${a.id===av?'selected':''}${locked?' avatar-locked':''}" data-av="${a.id}" title="${a.name}">${avatarImg(a)}<div style="font-size:.8em">${a.name}${locked?' — من متجر حدث الصقيع':''}</div></div>`; }).join('')}</div></details>
    <button class="btn primary" id="btn-save-settings">حفظ</button>
    <label><input type="checkbox" id="set-sound" ${state.sound!==false?'checked':''} style="width:auto"> الصوت والموسيقى</label>
    <label><input type="checkbox" id="set-battle" ${state.battleAnim!==false?'checked':''} style="width:auto"> مشاهد القتال المتحركة</label>
    <button class="btn ghost" onclick="window.__tutorial()">إعادة الشرح التعليمي</button>
  </div>
  <div class="card"><h3>أكواد صناع المحتوى</h3>
    ${/* v125.1 — the invite-code line lived here AND in the combined card below (Settings showed the code twice); the code now lives ONLY in the combined «أكواد الهدايا والدعوات» card, with the copy button moved there too. This card keeps the creator stats. */''}
    <p>سجّل بكودك: <b>${Math.max(0, Math.round(num((state.creatorStats||{}).signups, 0)))}</b> لاعب · أرباحك: <b>${Math.max(0, Math.round(num((state.creatorStats||{}).earnedGold, 0)))} ${goldIcon()} + ${Math.max(0, Math.round(num((state.creatorStats||{}).earnedShards, 0)))} ${SHARD_GEM}</b></p>
  </div>
  <div class="card"><h3>أكواد الهدايا والدعوات</h3><input id="gift-code" placeholder="مثال: CODE123"><button class="btn" onclick="window.__gift()">استبدال الكود</button><p id="gift-msg" class="muted" role="alert"></p>
  <p class="muted">كود الدعوة الخاص بك: <b>${state.inviteCode}</b> <button class="btn small" onclick="window.__copyCreatorCode()">نسخ الكود</button> — صديقك يأخذ 150 ${goldIcon()} + 5 ${SHARD_GEM} عند استخدامه، وأنت تأخذ 100 ${goldIcon()} + 20 ${SHARD_GEM} عن كل صديق يسجّل بكودك.</p>
  <input id="invite-code" placeholder="أدخل كود دعوة صديق"><button class="btn" onclick="window.__redeemInvite()">استخدام كود الدعوة</button>${isOwner()?`<button class="btn" onclick="window.__goScreen('giftcodes')">إدارة أكواد الهدايا</button>`:''}</div>
  <div class="card"><h3>الإشعارات</h3>
    <p>${state.pushEnabled ? 'مفعّلة' : 'غير مفعّلة'}</p>
    <p>تنبيهات امتلاء الطاقة وبدء الحرب وليلة البدر — داخل اللعبة.</p>
    <button class="btn primary" onclick="window.__subscribePush()">${state.pushEnabled ? 'إعادة التفعيل' : 'تفعيل الإشعارات'}</button>
  </div>
  <div class="card"><h3>الشروط والخصوصية</h3><button class="btn" onclick="window.__showTerms()">شروط الاستخدام</button><button class="btn" onclick="window.__showPrivacy()">سياسة الخصوصية</button></div>
  <div class="card"><button class="btn danger" id="btn-logout">تسجيل الخروج</button></div>`;
  let pendingAvatar=null; /* v129.41 M4: no re-render, unsaved name survives */
  $$('#screen-settings .avatar-opt').forEach(el=> el.onclick=()=>{ const a=D.avatars.find(x=>x.id===el.dataset.av); if(a && a.frostShop && !(((state.eventFrost||{}).shopBought||{}).avatar>0)) return toast('صورة «ملك الصقيع» تُفتح من متجر حدث أسبوع الصقيع (120 عملة صقيع)'); pendingAvatar=el.dataset.av; $$('#screen-settings .avatar-opt').forEach(x=>x.classList.toggle('selected', x===el)); }); /* v129.18 — frost-shop avatar locked until bought */
  const _snd=$('#set-sound'); if(_snd) _snd.onchange=()=>{ state.sound=_snd.checked; saveCloud(); toast(_snd.checked?'الصوت مفعّل':'الصوت متوقف — اتحفظ'); }; const _bat=$('#set-battle'); if(_bat) _bat.onchange=()=>{ state.battleAnim=_bat.checked; saveCloud(); }; /* v129.56.9 toggles save immediately, no حفظ needed */
  $('#btn-save-settings').onclick = async ()=>{
    const newName=$('#set-name').value.trim();
    if(!newName) return toast('اكتب اسماً أولاً');
    if(newName && newName!==state.name){
      const offensive=['كلب','غبي']; if(offensive.some(w=>newName.includes(w))) return toast('هذا الاسم غير مقبول');
      if(sb && user){ try{ const {data:_dup}=await sb.from('profiles').select('id').eq('username',newName).neq('id',user.id).limit(1); if(_dup && _dup.length) return toast('هذا الاسم مستخدم — اختر اسماً آخر'); }catch(e){} }
      if(state.freeNameChangeUsed && (state.nameChangesThisSeason||0)>=1 && !(state.nameCard||0)) return toast('غيّرت اسمك هذا الموسم — تحتاج بطاقة تغيير اسم من متجر الشحن');
      if(state.freeNameChangeUsed && !(state.nameCard||0)) return toast('تحتاج بطاقة تغيير اسم من متجر الشحن (80 '+SHARD_TXT+')');
      const _idRes = await nfChangeIdentity(newName, null);
      if(_idRes==='fail') return;
      if(!state.freeNameChangeUsed){ state.freeNameChangeUsed=true; state.nameChangesThisSeason=(state.nameChangesThisSeason||0)+1; }
      else { state.nameCard--; state.nameChangesThisSeason=(state.nameChangesThisSeason||0)+1; }
      state.name=newName;
    }
    if(pendingAvatar) state.avatar=pendingAvatar;
    state.sound=$('#set-sound').checked;
    const bEl=$('#set-battle'); if(bEl) state.battleAnim=bEl.checked;
    const _ss=await saveCloud(); renderTop(); toast(_ss?'✓ تم الحفظ بنجاح!':'تعذّر الحفظ — حاول مجدداً'); renderSettings();
  };
  /* v70 (playtest #3) — logout did nothing: the handler relied on the
     native confirm(), which browsers/automation that suppress native
     dialogs auto-dismiss (confirm returns false), so signOut() never
     ran and the session survived reloads. Ask in the game's own modal
     instead — it works in every browser. */
  $('#btn-logout').onclick = ()=>{ showModal('<h3>تسجيل الخروج</h3><p>تقدّمك محفوظ في السحابة.</p><button class="btn danger" onclick="window.__confirmLogout()">نعم، سجّل خروجي</button> <button class="btn" onclick="document.getElementById(\'modal\').classList.add(\'hidden\')">إلغاء</button>'); };
}
/* v70 — the actual sign-out (called from the logout modal): the server
   sign-out is best-effort, but the local session is ALWAYS cleared and
   the login screen is ALWAYS shown, so a signOut failure can never
   leave the player stuck signed in. */
window.__confirmLogout = async ()=>{
  try{ if(sb) await sb.auth.signOut(); }catch(e){}
  try{ Object.keys(localStorage).forEach(k=>{ if(k.indexOf('sb-')===0) localStorage.removeItem(k); }); }catch(e){}
  user=null; state=null;
  try{ $('#modal').classList.add('hidden'); }catch(e){}
  showScreen('#auth-screen');
};
window.__showTerms = ()=>{ showModal('<h3>شروط الاستخدام — فصائل الظل: نايتفل</h3><p>1) الذهب والشظايا والاشتراك المميز وتذكرة الموسم محتوى رقمي داخل اللعبة فقط، وليس له أي قيمة نقدية خارج اللعبة، ولا يمكن بيعه أو استبداله بمال حقيقي.</p><p>2) لا استرداد بعد تسليم المحتوى الرقمي، إلا إذا دفعت ولم يصلك ما اشتريته خلال 14 يوماً — عندها تواصل مع الدعم لمراجعة حالتك.</p><p>3) يتم تسليم المشتريات فقط بعد تأكيد الدفع من السيرفر؛ لا تُمنح أي مكافأة قبل تأكيد الدفع.</p><p>4) هذه النسخة تجريبية: الشحن فيها محاكاة ولا يتحرك فيها مال حقيقي.</p><p>5) اللعب متاح من عمر 13 سنة، والدفع الحقيقي (عند الإطلاق) لمن هم 18 سنة فأكثر أو بموافقة ولي الأمر.</p><p>6) يمنع الغش أو استغلال الثغرات أو إساءة استخدام الأسماء؛ ويمكن إيقاف الحسابات المخالفة.</p><p>7) للدعم: تواصل معنا عبر قنوات اللعبة الرسمية — سيُعلن بريد الدعم قريباً.</p>'); };
window.__showPrivacy = ()=>{ showModal('<h3>سياسة الخصوصية — فصائل الظل: نايتفل</h3><p>1) ننشئ حسابك بالبريد الإلكتروني فقط، ونحفظ تقدّمك (المستوى، الذهب، المخزون، الفصيل) في السحابة حتى تلعب من أي جهاز.</p><p>2) لا نخزّن بيانات بطاقات الدفع أبداً؛ الدفع يتم عبر بوابة الدفع فقط، ولا تصلنا أرقام بطاقتك.</p><p>3) لا نشارك بياناتك مع أطراف ثالثة لأغراض إعلانية، ولا نبيعها.</p><p>4) يمكنك طلب حذف حسابك وبياناتك في أي وقت عبر الدعم، وسيتم حذفها خلال فترة معقولة.</p><p>5) اللعبة عربية فقط وموجهة للاعبين العرب؛ وقد نستخدم ملفات تعريف ارتباط تقنية ضرورية لعمل اللعبة.</p><p>6) للدعم والاستفسارات حول بياناتك: تواصل معنا عبر قنوات اللعبة الرسمية.</p>'); };
window.__tutorial = ()=>{ showModal('<h3>الشرح السريع</h3><p>1) أكمل عقداً من «العقود». 2) اشترِ سلاحاً من «السوق». 3) اربح أول غارة. 4) جرّب الساحة ضد لاعب حقيقي.</p>'); };
window.__enableNotif = async ()=>{ try{ const p=await Notification.requestPermission(); toast(p==='granted'?'تم تفعيل الإشعارات':'لم يتم تفعيل الإشعارات'); }catch(e){ toast('الإشعارات غير متاحة في هذا المتصفح'); } };

/* ================= v41 — 11 new features ================= */
/* --- Live faction-war map: district points come from the shared
   district_control table when it exists (districtCacheLive), otherwise
   the seeded values the game has always used. --- */
const DISTRICT_POINTS = { downtown:{ shadow:358, blood:240, void:0, tech:291 } };
let districtCache = null, districtCacheLive = false, districtCacheUpdatedAt = 0, districtCacheReady = false;
/* --- v42 — Hall of Legends: caches and seeds. --- */
let hallCache = { legends:[], live:false, loaded:false, tableMissing:false };
/* Seeded legends: the existing rival roster, enshrined as legendary
   figures of past seasons. These are fixed historical figures, NOT live
   players — the hall labels them by season, never as players online now. */
const SEEDED_LEGENDS = [
  { id:'petra', name:'بيترا هيل', title:'ملك المدينة', season:741, achievement:'توج ملكاً للمدينة في الموسم 741', avatar:'av5', power:700 },
  { id:'rook', name:'روك تاناكا', title:'بطل الدوري', season:741, achievement:'بطل دوري النقاط في الموسم 741', avatar:'av1', power:650 },
  { id:'lilith', name:'ليليث مورفين', title:'ملكة الظل', season:740, achievement:'ملكة الظل في الموسم 740', avatar:'av3', power:620 },
  { id:'mira', name:'ميرا كاستيلان', title:'صائدة الزعماء', season:740, achievement:'صائدة الزعماء في الموسم 740', avatar:'av2', power:580 },
  { id:'dario', name:'داريو فولت', title:'أسطورة الساحة', season:739, achievement:'أسطورة الساحة في الموسم 739', avatar:'av6', power:500 },
];
/* District points: fixed seeds as the base, live district_control rows
   overlaying where they exist (see districtPointsFor below). v89: when
   live rows exist for a district, they REPLACE the seeds entirely for
   that district — a stale seed must not crown a faction with zero real
   activity (downtown blood 240 beat live shadow 60 / tech 160). */
function districtPointsFor(d){
  /* v89 — live-only control: when live district_control rows exist for
     this district, decide its points from LIVE rows only (factions with
     no live row read 0 — never the seed). Districts with no live rows
     keep the seed display. Before the live cache loads
     (districtCacheLive false), seeds as before — no flicker. */
  const dp = {};
  const live = (districtCacheLive && districtCache && districtCache[d.id]) ? districtCache[d.id] : null;
  if(live && Object.keys(live).length > 0){
    D.factions.forEach(f=>{ dp[f.id] = Math.max(0, Math.round(num(live[f.id], 0))); });
    return dp;
  }
  /* v69 (playtest #2) — the fixed/hash seed is the BASE; live
     district_control values overlay it only where a row exists. The old
     code replaced the whole district with the live cache, so a partial
     table (rows for some factions only) read 0 for the missing factions
     and the bars flickered 305 → 0 → 305 between renders. */
  if(districtCacheLive){ D.factions.forEach(f=>{dp[f.id]=0;}); return dp; } /* v129.51.1 no seed display */
  const fixed = DISTRICT_POINTS[d.id];
  D.factions.forEach(f=>{ if(f.id==='void'){ dp[f.id]=0; return; } if(fixed && fixed[f.id]!=null){ dp[f.id]=fixed[f.id]; return; } let h=0; const s=d.id+f.id; for(let i=0;i<s.length;i++) h=(h*31 + s.charCodeAt(i))%997; dp[f.id]=200 + (h%200); });
  /* v70 (playtest #3) — REMOVED the old "+warPoints/10" drift for
     non-downtown districts: it made your own faction's number grow
     with every war point you earned, diverging from the server value
     between renders (a second flicker source). Your war points already
     reach the server through addDistrictPoints, so the number comes
     from one formula now: seed base + live overlay, nothing else. */
  if(districtCacheLive && districtCache && districtCache[d.id]){
    D.factions.forEach(f=>{ const v=districtCache[d.id][f.id]; if(v!=null) dp[f.id]=Math.max(0, Math.round(num(v, 0))); });
  }
  return dp;
}
/* v119 (Batch 2, H-08) — district-control bonuses are REAL now. Before
   this, all five advertised bonuses existed only in data.js and in the
   UI text; no function ever read them. districtControls() is the one
   control lookup (same dataset the UI bars show); districtControlMult()
   is the multiplier applied at the gold/XP paths. Cathedral's «+5%
   ضرر مهارات» has no skill-damage path anywhere in combat, so its
   bonus text is removed (data.js) instead of faked. v129.14 (M-13) — the cathedral now grants +5% contract XP (same kind as the plaza, no stacking). */
function districtControls(districtId){
  if(typeof districtCacheLive==='undefined'||!districtCacheLive || !(districtCache&&districtCache[districtId]&&Object.keys(districtCache[districtId]).length)) return '';
  const d = D.districts.find(x=>x.id===districtId); if(!d) return '';
  return districtControllerId(d); /* seed numbers never crown a controller; seed never crowns */
}
function districtControlMult(kind){
  if(!state || !districtCacheLive) return 1; /* v129.47 no seed bonus */
  if(kind==='contractGold') return districtControls('downtown')===state.faction ? 1.05 : 1;
  if(kind==='raidGold') return districtControls('docks')===state.faction ? 1.05 : 1;
  if(kind==='contractXp') return (districtControls('plaza')===state.faction || districtControls('cathedral')===state.faction) ? 1.05 : 1; /* v129.14 (M-13) — الكاتدرائية تعطي +5% خبرة عقود مثل الساحة (بلا تراكم إن سيطر فصيلك على الاثنتين). */
  return 1;
}
function districtBonusApplies(districtId){ return true; } /* v129.14 (M-13) — الكاتدرائية لها تعزيز الآن (+5% خبرة عقود)، فالاستثناء القديم ملغى. */
let districtControlLoading = false;
async function loadDistrictControl(){ const _done=loaderGate('districtControl'); if(!_done) return; try{ await _loadDistrictControlBody(); } finally{ _done(); } }
async function _loadDistrictControlBody(){
  if(!sb || districtControlLoading) return;
  districtControlLoading = true;
  /* v42 integrator fix — same unconditional re-render loop as
     loadFactionLeaders had (renderCityWar calls this loader on every
     render): re-render only when the district points actually changed. */
  const before = stableSig(districtCache);
  try{
    try{ await sb.rpc('district_decay_if_due'); }catch(e){} /* v129.54 weekly decay */
    const { data } = await timedQuery(sb.from('district_control').select('*'), NET_TIMEOUT_MS, 'district-control');
    if(!data){ const wasReady = districtCacheReady; districtCacheReady = true; if(!wasReady && currentScreen==='citywar') scheduleWarRerender(); return; }
    const cache = {};
    data.forEach(r=>{ if(!r.district_id || !r.faction_id) return; cache[r.district_id]=cache[r.district_id]||{}; cache[r.district_id][r.faction_id]=Math.max(0, Math.round(num(r.points, 0))); });
    districtCache = cache; districtCacheLive = true; districtCacheUpdatedAt = Date.now(); districtCacheReady = true;
    if(stableSig(districtCache)!==before && typeof renderTop==='function') renderTop(); /* fix pass 2 — metro control +1 max energy shows in-session */
    if(currentScreen==='citywar' && stableSig(districtCache)!==before) scheduleWarRerender();
  }catch(e){ /* v69 (playtest #2) — keep the last good cache: downgrading to
    the fixed seeds on a transient failure is what made the bars flicker. */
    const wasReady = districtCacheReady; districtCacheReady = true; if(!wasReady && currentScreen==='citywar') scheduleWarRerender(); }
  finally{ districtControlLoading = false; }
}
/* ================= v42 — Bounties (Wanted) + District ownership ================= */
/* --- Bounties: gold is HELD at placement (deducted at once), claimed when
   the target loses a real PvP match. Shared board in the `bounties` table
   when it exists; otherwise local-only in state.bountiesLocal with an
   honest note. Never a bot presented as a real player: the claim hook
   only fires on real PvP wins (finishPvp). --- */
let bountyCache = [], bountyTableMissing = false;
function bountyTargets(){
  const names=[];
  const add=n=>{ n=cleanStr(n,''); if(n && n!==state.name && !names.includes(n)) names.push(n); };
  /* v129.51.1 bounty only real players (friends/board), not training */
  (state.friends||[]).forEach(f=>add(f.name||f.code)); (typeof boardPlayersCache!=='undefined'?boardPlayersCache:[]).forEach(p=>add(p.username||p.name)); /* v129.54 wanted works with 2 players */
  return names;
}
function bountyListHtml(){
  const rows = [];
  (bountyCache||[]).forEach(b=>rows.push({ id:b.id, target:b.target_name, amount:b.amount, placer:b.placer_name||'لاعب', mine:!!(user && b.placer_id && String(b.placer_id)===String(user.id)) }));
  (state.bountiesLocal||[]).filter(b=>b && b.status==='active').forEach(b=>rows.push({ id:b.id, target:b.target, amount:b.amount, placer:b.placer||state.name, mine:true }));
  if(!rows.length) return '<p class="muted">لا توجد مكافآت نشطة — ضع أول مكافأة!</p>';
  return rows.map(b=>`<div class="bounty-row"><span><b>${String(b.target).replace(/</g,'&lt;')}</b> — ${Math.max(0, Math.round(num(b.amount,0)))} ${goldIcon()} <span class="muted">(وضعها: ${String(b.placer).replace(/</g,'&lt;')})</span></span>${b.mine?`<button class="btn small ghost" onclick="window.__cancelBounty('${String(b.id).replace(/'/g,'')}')">إلغاء (استرداد)</button>`:''}</div>`).join('');
}
function bountyBoardHtml(){
  const targets = bountyTargets();
  const note = !sb ? '<p class="muted">لوحة محلية فقط — المكافآت المشتركة تحتاج السحابة.</p>' : (bountyTableMissing ? '<p class="muted">مكافآتك تُحفظ محلياً.</p>' : '');
  return `<div class="card bounty-card"><details${window.__bountyOpen?' open':''} ontoggle="window.__bountyOpen=this.open"><summary><b>لوحة المطلوبين</b></summary><p>ضع مكافأة على رأس منافس — الفائز بها من يهزمه.</p>
  <div class="bounty-form"><select id="bounty-target">${targets.map(t=>`<option value="${String(t).replace(/'/g,'')}">${String(t).replace(/</g,'&lt;')}</option>`).join('')||'<option value="">لا يوجد هدف</option>'}</select>
  <input id="bounty-amount" type="number" min="100" max="10000" value="${Math.max(100, Math.min(300, Math.round(num(state.gold,0))))}" placeholder="المبلغ">
  <span class="bounty-presets">${[100,300,500,1000].map(n=>'<button class="btn small" '+(Math.round(num(state.gold,0))<n?'disabled':'')+' onclick="window.__setBountyAmount('+n+')">'+n+'</button>').join('')}</span>
  <button class="btn primary" ${Math.round(num(state.gold,0))<100?'disabled':''} onclick="window.__placeBounty()">${Math.round(num(state.gold,0))<100?'تحتاج 100 ذهب':'ضع المكافأة'}</button></div>
  ${note}<div id="bounty-list">${bountyListHtml()}</div></details></div>`;
}
async function loadBounties(){
  if(!sb){ bountyCache=[]; const el0=$('#bounty-list'); if(el0) el0.innerHTML=bountyListHtml(); return; }
  try{
    const { data } = await sb.from('bounties').select('*').eq('status','active').order('created_at',{ascending:false}).limit(20);
    bountyCache=(data||[]); bountyTableMissing=false;
  }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); bountyTableMissing=true; }
  const el=$('#bounty-list'); if(el) el.innerHTML=bountyListHtml();
}
window.__setBountyAmount = n=>{ const el=$('#bounty-amount'); if(el) el.value=n; };
window.__placeBounty = async ()=>{
  const sel = $('#bounty-target'); const inp = $('#bounty-amount');
  const target = cleanStr(sel && sel.value, '');
  let amount = Math.round(num(inp && inp.value, 0));
  if(!target) return toast('اختر هدفاً للمكافأة');
  if(target===state.name) return toast('لا يمكنك وضع مكافأة على نفسك');
  if(amount<100 || amount>10000) return toast('المكافأة بين 100 و10,000 ذهب');
  if(state.gold<amount) return toast('ذهب غير كافٍ — المكافأة تُحجز فوراً');
  window.__bountyOpen=true; toast('جارٍ وضع المكافأة على '+target+'…'); /* v129.56.10 immediate feedback */
  const _goldBefore=Math.round(num(state.gold,0));
  const entry = { id:'local-'+Date.now(), target, amount, placer:state.name, mine:true, status:'active' };
  let savedServer=false;
  if(sb && user){
    await saveCloud(); /* bounty_place debits escrow from server snapshot */
    const _bp = await nfRpcCall('bounty_place', { p_target_name:target, p_amount:amount });
    if(_bp.missing){
      try{
        const { data, error } = await sb.from('bounties').insert({ placer_id:user.id, placer_name:state.name, target_name:target, amount, status:'active' }).select('id').single();
        if(!error && data){ bountyTableMissing=false; savedServer=true; bountyCache.push({ id:data.id, placer_id:user.id, placer_name:state.name, target_name:target, amount, status:'active' }); }
      }catch(e){ bountyTableMissing=true; }
    } else if(_bp.ok){ bountyTableMissing=false; savedServer=true; bountyCache.push({ id:_bp.bounty_id, placer_id:user.id, placer_name:state.name, target_name:target, amount, status:'active' }); }
    else return toast(_bp.error==='insufficient' ? 'ذهب غير كافٍ — المكافأة تُحجز فوراً' : _bp.error==='no_target' ? 'الهدف غير موجود' : 'تعذّر وضع المكافأة — حاول لاحقاً');
  }
  state.gold-=amount;
  if(!savedServer) state.bountiesLocal.push(entry);
  logActivity('وضعت مكافأة '+amount+' ذهب على '+target);
  const _mile=Math.max(0,Math.round(num(state.gold,0))-(_goldBefore-amount)); /* v129.56.10 activity milestone explained, not silent */
  renderTop(); renderArena();
  toast('وُضعت المكافأة على '+target+': حُجز '+amount+' ذهب'+(_mile>0?'، +'+_mile+' مكافأة نشاط':'')+' — ذهبك الآن '+Math.round(num(state.gold,0))+(savedServer?'':' (محلياً)'));
  await saveCloud();
};
window.__cancelBounty = async (id)=>{
  const local = (state.bountiesLocal||[]).find(b=>b.id===id);
  if(local){
    if(local.status!=='active') return toast('هذه المكافأة لم تعد نشطة');
    const refund = Math.max(0, Math.round(num(local.amount, 0)));
    const _gb=Math.round(num(state.gold,0)); window.__bountyOpen=true;
    state.bountiesLocal = state.bountiesLocal.filter(b=>b.id!==id);
    state.gold+=refund;
    logActivity('ألغيت مكافأة على '+local.target+' — استرددت '+refund+' ذهب');
    const _mile=Math.max(0,Math.round(num(state.gold,0))-_gb-refund);
    renderTop(); renderArena();
    const _msg='ألغيت المكافأة: استرداد '+refund+' ذهب'+(_mile>0?' + '+_mile+' مكافأة نشاط = +'+(refund+_mile):'')+' — ذهبك الآن '+Math.round(num(state.gold,0));
    await saveCloud(); return toast(_msg);
  }
  const row = bountyCache.find(b=>String(b.id)===String(id));
  if(!row) return toast('المكافأة غير موجودة');
  if(row.placer_id && user && String(row.placer_id)!==String(user.id)) return toast('يمكنك إلغاء مكافآتك أنت فقط');
  if(row.status && row.status!=='active') return toast('هذه المكافأة لم تعد نشطة');
  /* v129.11 (M-5) — الإلغاء الذري: الاسترداد فقط إن أعاد التحديث الشرطي
     صفاً واحداً. إن استلم شخص المكافأة بين قراءة الصف والنقر يعيد
     التحديث 0 صفوف فلا استرداد ولا تغيير حالة. */
  if(sb){
    let cancelled = false;
    const _bc = await nfRpcCall('bounty_cancel', { p_bounty_id:id });
    if(_bc.missing){
      try{
        const { data:upd, error:updErr } = await sb.from('bounties').update({ status:'cancelled' }).eq('id', id).eq('status','active').select('id');
        cancelled = !updErr && Array.isArray(upd) && upd.length===1;
      }catch(e){ return toast('تعذّر الإلغاء — حاول لاحقاً'); }
    } else cancelled = !!_bc.ok; /* server refunded escrow; local mirror below */
    if(!cancelled) return toast('هذه المكافأة لم تعد نشطة — ربما استلمها شخص للتو');
  }
  const refund = Math.max(0, Math.round(num(row.amount, 0)));
  const _gb=Math.round(num(state.gold,0)); window.__bountyOpen=true;
  state.gold+=refund;
  bountyCache = bountyCache.filter(b=>String(b.id)!==String(id));
  logActivity('ألغيت مكافأة على '+row.target_name+' — استرددت '+refund+' ذهب');
  const _mile=Math.max(0,Math.round(num(state.gold,0))-_gb-refund); /* v129.56.10 refund+milestone breakdown (was unexplained +500) */
  renderTop(); renderArena();
  toast('ألغيت المكافأة: استرداد '+refund+' ذهب'+(_mile>0?' + '+_mile+' مكافأة نشاط = +'+(refund+_mile):'')+' — ذهبك الآن '+Math.round(num(state.gold,0)));
  await saveCloud();
};
/* Claim every active bounty on the defeated target (server rows + local).
   Called only from the real-win path: finishPvp (board challenge).
   v118 (Batch 1, C-01) — a bounty YOU placed can never be claimed by
   you: self-bounties were a risk-free gold printer (place 10,000 🪙 on
   a weak player, win, collect your own bounty + bonuses; a loss refunded
   in full). Your own bounties stay active for OTHER players to claim.
   Bounty claims also no longer pass through trackGold (no companion/VIP
   bonus, no gold-quest progress) — a bounty is someone else's escrow,
   not earned gold. Local bounties are always mine (state.bountiesLocal
   only ever holds placements I made), so they are never claimable here. */
async function claimBountyFor(targetName){
  targetName = cleanStr(targetName, '');
  if(!targetName) return;
  let claimed = 0;
  if(sb && !bountyTableMissing){
    try{
      const { data } = await sb.from('bounties').select('*').eq('target_name', targetName).eq('status','active');
      const claimedIds = [];
      for(const row of (data||[])){
        /* v118 — skip bounties I placed myself. */
        if(row.placer_id && user && String(row.placer_id)===String(user.id)) continue;
        /* v129.11 (M-5) — الاستلام الذري لكل صف على حدة: لا يُجمع المبلغ
           إلا إن أعاد التحديث الشرطي صفاً واحداً. لاعب آخر استلم الصف
           نفسه في النافذة بين القراءة والتحديث يعيد 0 صفوف فيُتخطى. */
        let took = false, tookAmt = Math.max(0, Math.round(num(row.amount, 0)));
        const _bc = await nfRpcCall('bounty_claim', { p_bounty_id:row.id });
        if(_bc.missing){
          try{
            const { data:upd, error:updErr } = await sb.from('bounties').update({ status:'claimed' }).eq('id', row.id).eq('status','active').select('id');
            took = !updErr && Array.isArray(upd) && upd.length===1;
          }catch(e){ took = false; }
        } else if(_bc.ok){ took = true; tookAmt = Math.max(0, Math.round(num(_bc.gold, tookAmt))); }
        if(!took) continue;
        claimed += tookAmt;
        claimedIds.push(row.id);
      }
      if(claimedIds.length) bountyCache = bountyCache.filter(b=>!claimedIds.some(id=>String(b.id)===String(id)));
    }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); bountyTableMissing=true; }
  }
  if(claimed>0){
    state.gold+=claimed;
    logActivity('طالبت بمكافأة على '+targetName+' +'+claimed+' ذهب');
    toast('طالبت بمكافأة «'+targetName+'»! +'+claimed+' ذهب');
  }
}

/* --- District ownership: buy a whole district, collect a daily tax, or
   challenge its owner in a labelled challenge duel (power comparison — never
   a live PvP match). Owners live in the `district_owners` table when it
   exists; otherwise in state.districtOwned (local-only, honest note). --- */
let districtOwnersCache = {}, districtOwnersLive = false;
function districtPrice(idx){ return 2000 + 500*Math.max(0, Math.round(num(idx, 0))) + 100*Math.max(1, Math.round(num(state.level, 1))); }
function districtTax(idx){ return 300 + 100*Math.max(0, Math.round(num(idx, 0))); }
function districtOwnerOf(d){
  const live = districtOwnersCache[d.id];
  if(live) return live;
  const mine = (state.districtOwned||{})[d.id];
  if(mine) return { owner_id:null, owner_name:mine.ownerName||state.name, faction_id:mine.faction||state.faction, owner_power:totalPower(), last_tax:mine.lastTax||'' };
  return null;
}
function districtOwnerHtml(d, idx){
  const o = districtOwnerOf(d);
  const price = districtPrice(idx), tax = districtTax(idx);
  const fName = fid=>{ const f=D.factions.find(x=>x.id===fid); return f?f.name:'—'; };
  const localNote = districtOwnersLive ? '' : '<p class="muted">الملكية محلية الآن.</p>';
  if(!o) return `<div class="district-own"><p>المالك: <b>بلا مالك</b></p><p class="muted">اشترِ هذا الحي واحصل على ضرائب يومية.</p><p class="muted">السعر يزيد 100 ${goldIcon()} مع كل مستوى — مستواك ${Math.max(1, Math.round(num(state.level, 1)))}.</p>${Math.round(num(state.gold,0))<price?`<button class="btn" disabled>تحتاج ${fmt(price)} ذهب (لديك ${fmt(Math.round(num(state.gold,0)))})</button>`:`<button class="btn primary" onclick="window.__buyDistrict('${d.id}',${idx})">اشترِ الحي · ${fmt(price)} ${goldIcon()}</button>`}${localNote}</div>`;
  const mine = (user && o.owner_id && String(o.owner_id)===String(user.id)) || (!o.owner_id && (state.districtOwned||{})[d.id]);
  if(mine){
    const lastTax = o.last_tax || ((state.districtOwned||{})[d.id]||{}).lastTax || '';
    const canTax = lastTax!==todayStr();
    return `<div class="district-own"><p>المالك: <b>${String(o.owner_name||state.name).replace(/</g,'&lt;')} (${fName(o.faction_id)}) — أنت</b></p><p class="muted">ضريبة يومية: ${tax} ${goldIcon()} ${canTax?'— جاهزة للجمع':'— جُمعت اليوم'}</p><button class="btn primary" ${canTax?'':'disabled'} onclick="window.__collectDistrictTax('${d.id}',${idx})">اجمع الضرائب · ${previewGold(tax,'plain')} ${goldIcon()}</button>${localNote}</div>`;
  }
  /* v125 — watchtower: when built, the open district details show the
     owner's power and the challenge win chance (same formula as the
     challenge confirm). Informational only — no economy impact. */
  const watchLvl = hideoutRoomLvl('watch');
  let watchLine = '';
  if(watchLvl>=1){
    const op = Math.max(0, Math.round(num(o.owner_power, 0)));
    if(op>0){ const myPowPrev = Math.round(calcPower()*(typeof warCommanderPowerMult==='function'?warCommanderPowerMult():1)); const p = Math.max(0.2, Math.min(0.8, 0.5 + (myPowPrev-op)/2000)); watchLine = `<p class="gold">${hideoutRoomName('watch')}: قوة المالك ${op} · فرصة فوزك ${Math.round(p*100)}%</p>`; }
    else watchLine = `<p class="muted">${hideoutRoomName('watch')}: قوة المالك غير معروفة بعد.</p>`;
  }
  const _sameFac=o.faction_id===state.faction; return `<div class="district-own"><p>المالك: <b>${String(o.owner_name||'لاعب').replace(/</g,'&lt;')} (${fName(o.faction_id)})</b></p><p class="muted">مبارزة تحدٍّ على الحي — ليست مبارزة حقيقية. الشراء والضريبة لمالك الحي فقط — تحدَّه لتأخذه.</p>${watchLine}<button class="btn" ${(_sameFac||Math.round(num(state.gold,0))<1000)?'disabled':''} onclick="window.__challengeDistrict('${d.id}',${idx})">${_sameFac?'المالك من فصيلك':(Math.round(num(state.gold,0))<1000?'تحتاج 1,000 ذهب':'تحدَّ المالك · 1,000 '+goldIcon())}</button></div>`; /* v129.49 E-L6 */
}
let districtOwnersLoading = false;
async function loadDistrictOwners(){ const _done=loaderGate('districtOwners'); if(!_done) return; try{ await _loadDistrictOwnersBody(); } finally{ _done(); } }
async function _loadDistrictOwnersBody(){
  if(!sb || districtOwnersLoading) return;
  districtOwnersLoading = true;
  try{
    const { data } = await timedQuery(sb.from('district_owners').select('*'), NET_TIMEOUT_MS, 'district-owners');
    const next = {};
    (data||[]).forEach(r=>{ if(!r.district_id) return; next[r.district_id]={ owner_id:r.owner_id, owner_name:r.owner_name, faction_id:r.faction_id, owner_power:Math.max(0, Math.round(num(r.owner_power, 0))), last_tax:r.last_tax ? String(r.last_tax).slice(0,10) : '' }; });
    const changed = stableSig(next)!==stableSig(districtOwnersCache);
    districtOwnersCache = next; districtOwnersLive = true;
    /* Drop stale local ownership the live table contradicts (someone else
       bought it on the server while this save still thought it was mine). */
    Object.keys(state.districtOwned||{}).forEach(id=>{ const o=next[id]; if(o && o.owner_id && user && String(o.owner_id)!==String(user.id)) delete state.districtOwned[id]; });
    /* v129 (audit N-F2) — re-upload ownership bought offline: the buy
       upsert only runs when the cloud is reachable, so an offline-bought
       district had no server row at all — invisible to challengers and
       lost the moment someone else bought it. Re-upload ONLY rows that
       are missing or ownerless; never overwrite another player's row. */
    if(user && sb){
      for(const id of Object.keys(state.districtOwned||{})){
        const row = next[id];
        if(row && row.owner_id) continue;
        const _rr = await nfRpcCall('district_register_offline', { p_district_id:id, p_owner_power:calcPower() });
        if(_rr.ok){
          districtOwnersCache[id]={ owner_id:user.id, owner_name:state.name, faction_id:state.faction, owner_power:calcPower(), last_tax:'' };
        } else if(_rr.missing){
          try{
            const { error:_ue } = await sb.from('district_owners').upsert({ district_id:id, owner_id:user.id, owner_name:state.name, faction_id:state.faction, owner_power:calcPower(), bought_at:new Date().toISOString(), last_tax:null }, { onConflict:'district_id' });
            if(!_ue) districtOwnersCache[id]={ owner_id:user.id, owner_name:state.name, faction_id:state.faction, owner_power:calcPower(), last_tax:'' };
          }catch(e){}
        }
      }
    }
    if(changed && currentScreen==='citywar') scheduleWarRerender();
  }catch(e){ districtOwnersLive=false; }
  finally{ districtOwnersLoading = false; }
}
window.__buyDistrict = async (districtId, idx)=>{
  const d = D.districts.find(x=>x.id===districtId); if(!d) return;
  const o = districtOwnerOf(d);
  if(o){
    const mine = (user && o.owner_id && String(o.owner_id)===String(user.id)) || (!o.owner_id && (state.districtOwned||{})[districtId]);
    return toast(mine ? 'أنت تملك هذا الحي بالفعل' : 'هذا الحي مملوك — تحدَّ مالكه بدلاً من الشراء المباشر');
  }
  const price = districtPrice(idx);
  if(state.gold<price) return toast('ذهب غير كافٍ — تحتاج '+price);
  /* v129.11 (L-14) — إعادة قراءة المالك من الخادم قبل الخصم: الكاش المحلي
     قد يكون قديماً ومشترٍ آخر سبق في النافذة. الذهب لا يُخصم إلا بعد
     نجاح الكتابة الشرطية. */
  if(sb && user){
    let curOwner = null, curRow = false;
    try{
      const { data:cur } = await sb.from('district_owners').select('owner_id').eq('district_id', districtId).maybeSingle();
      curRow = !!cur; curOwner = cur ? cur.owner_id : null;
    }catch(e){}
    if(curOwner) return toast('هذا الحي مملوك الآن — تحدَّ مالكه بدلاً من الشراء المباشر');
    /* v129.47 SQL30: claim_ownerless inserts-or-claims and debits the
       price server-side; flush first so its balance check sees the
       real snapshot. Direct insert only while the RPC is missing. */
    let wrote = false;
    await saveCloud();
    const _br = await nfRpcCall('district_claim_ownerless', { p_district_id:districtId, p_owner_name:state.name, p_faction_id:state.faction, p_owner_power:totalPower() });
    if(_br.missing && !curRow){
      try{ const { error:insErr } = await sb.from('district_owners').insert({ district_id:districtId, owner_id:user.id, owner_name:state.name, faction_id:state.faction, owner_power:totalPower(), bought_at:new Date().toISOString(), last_tax:null }); wrote = !insErr; }catch(e){ wrote = false; }
    } else wrote = !!_br.ok;
    if(!wrote){ districtOwnersLive=false; return toast('سبقك مشترٍ آخر لهذا الحي — لم يُخصم منك شيء'); }
    districtOwnersLive=true;
  }
  state.gold-=price;
  state.districtOwned = state.districtOwned||{};
  state.districtOwned[districtId]={ ownerName:state.name, faction:state.faction, lastTax:'' };
  districtOwnersCache[districtId]={ owner_id:(user&&user.id)||null, owner_name:state.name, faction_id:state.faction, owner_power:totalPower(), last_tax:'' };
  logActivity('اشتريت حي «'+d.name+'» بـ '+price+' ذهب');
  await saveCloud(); renderTop(); renderCityWar();
  loaderInvalidate('districtOwners');
  toast('اشتريت حي «'+d.name+'»! اجمع ضرائبه كل يوم');
};
window.__collectDistrictTax = async (districtId, idx)=>{
  const d = D.districts.find(x=>x.id===districtId); if(!d) return toast('حي غير موجود');
  const o = districtOwnerOf(d);
  /* Same ownership check as the display (districtOwnerHtml): the live server
     row (owner_id === user.id) OR the local record. The old code checked the
     local record only, so an owner whose row lived on the server but not in
     local state was shown «المالك: أنت» yet refused at the collect button. */
  const liveMine = !!(o && user && o.owner_id && String(o.owner_id)===String(user.id));
  let mine = (state.districtOwned||{})[districtId];
  if(!liveMine && !mine) return toast('أنت لا تملك هذا الحي');
  /* Self-heal: ownership exists on the server but the local record is
     missing — rebuild it from the live row before the daily check, so lastTax
     tracking works and the record never goes missing again. */
  if(liveMine && !mine){
    state.districtOwned = state.districtOwned||{};
    mine = state.districtOwned[districtId] = { ownerName:o.owner_name||state.name, faction:o.faction_id||state.faction, lastTax:o.last_tax||'' };
  }
  const today = todayStr();
  /* Once-per-day guard on BOTH records: the local lastTax and the live row's
     last_tax (both in todayStr() format) — collecting twice in one day stays
     impossible, even after a reload rebuilds the cache from the server rows. */
  const liveLastTax = (districtOwnersCache[districtId]||{}).last_tax || '';
  if(mine.lastTax===today || liveLastTax===today) return toast('جمعت ضرائب هذا الحي اليوم بالفعل');
  /* v129.14 (L-2) — التحصيل ذري عبر RPC: الخادم يقفل صف الحي، يفحص
     last_tax بتاريخ القاهرة، ويعيد الضريبة — فلا يجمع تبويبان مفتوحان
     مرتين، ولا يُمنح الذهب قبل تأكيد الخادم. (الكود القديم كان يمنح
     أولاً ثم يكتب last_tax كطابع زمني ISO بينما الحارس يقارن تاريخاً —
     فلم يمنع التكرار حياً أبداً.) */
  if(sb && user){
    try{
      const { data, error } = await sb.rpc('district_collect_tax', { p_district_id: districtId });
      if(error) throw error;
      if(data && data.ok){
        const tax = Math.max(0, Math.round(num(data.tax, 0)));
        state.gold+=tax; const taxBonus=trackGold(tax); const taxTotal=tax+taxBonus;
        mine.lastTax = today;
        if(districtOwnersCache[districtId]) districtOwnersCache[districtId].last_tax = today;
        logActivity('جمعت ضرائب حي «'+d.name+'» +'+taxTotal+' ذهب');
        await saveCloud(); renderTop(); renderCityWar();
        toast('جمعت ضرائب «'+d.name+'»: +'+taxTotal+' ذهب');
        return;
      }
      if(data && data.error==='already_collected'){ mine.lastTax=today; await saveCloud(); return toast('جمعت ضرائب هذا الحي اليوم بالفعل'); }
      return toast('تعذّر جمع الضرائب — حاول لاحقاً');
    }catch(e){ if(!rpcMissingErr(e)) return toast('تعذّر جمع الضرائب — حاول لاحقاً'); /* RPC غير منشور بعد — المسار المحلي القديم أدناه */ }
  }
  return toast('جمع الضرائب يحتاج اتصالاً بالسحابة'); /* v129.41 L6: no offline local grant */
};
window.__challengeDistrict = async (districtId, idx)=>{
  const d = D.districts.find(x=>x.id===districtId); if(!d) return toast('حي غير موجود');
  toast('جارٍ التحقق من مالك الحي…'); /* v129.53 feedback */
  const o = districtOwnerOf(d);
  if(!o) return toast('هذا الحي بلا مالك — اشترِه مباشرة');
  const mine = (user && o.owner_id && String(o.owner_id)===String(user.id)) || (!o.owner_id && (state.districtOwned||{})[districtId]);
  if(mine) return toast('أنت تملك هذا الحي بالفعل');
  /* v69 (playtest #2) — no same-faction challenges, and no silent 1000 🪙
     deduction: confirm first, with the owner's name and the price. */
  if(o.faction_id && o.faction_id===state.faction) return toast('مالك هذا الحي من فصيلك — لا يمكنك تحديه');
  if(state.gold<1000) return toast('تحتاج 1000 ذهب لتحدي المالك');
  /* v119 (Batch 2, H-04) — the defense is the owner's CURRENT power from
     their live profile snapshot (calcPower scale, same as yours), not the
     frozen buy-time totalPower stored in district_owners (pre-v119 rows
     like Kiras's 108/211 are the old scale and would make every
     challenge a near-certain win). If the snapshot can't load, the
     challenge is blocked instead of guessing — the old `|| 400`
     fallback invented a power out of nothing. */
  const myPower = Math.round(calcPower()*(typeof warCommanderPowerMult==='function'?warCommanderPowerMult():1)); /* v129.7 — war commander +10% power in district challenges (the confirm dialog prints myPower, the same number the roll uses) */
  let ownerPower = 0;
  if(o.owner_id && sb){
    try{
      const { data } = await sb.from('profiles').select('snapshot').eq('id', o.owner_id).maybeSingle();
      const s = (data && data.snapshot && typeof data.snapshot==='object') ? data.snapshot : null;
      if(s && s.stats) ownerPower = calcPowerFor(s);
    }catch(e){}
  }
  /* v129 (audit N-F2) — fall back to the owner's STORED power (written at
     buy time) when the live snapshot cannot load: a district bought
     offline used to be unchallengeable forever behind a misleading
     "try later" toast. Only refuse when neither source has a power. */
  if(!ownerPower) ownerPower = Math.max(0, Math.round(num(o.owner_power, 0)));
  if(!ownerPower) return toast('تعذّر تحميل قوة المالك — حاول لاحقاً');
  /* v129.11 (L-14) — إعادة قراءة المالك من الخادم بعد التأكيد وقبل الخصم:
     إن تغيّر المالك منذ عرض البطاقة (بيع/تحدٍّ آخر) يُرفض التحدي بلا خصم. */
  if(sb && user){
    let curOwner = null;
    try{
      const { data:cur } = await timedQuery(sb.from('district_owners').select('owner_id').eq('district_id', districtId).maybeSingle(), NET_TIMEOUT_MS, 'district-owner');
      curOwner = cur ? cur.owner_id : null;
    }catch(e){}
    if(!curOwner || String(curOwner)!==String(o.owner_id)) return toast('تغيّر مالك هذا الحي — أعد تحميل المدينة وحاول مجدداً');
  }
  const p = Math.max(0.2, Math.min(0.8, 0.5 + (myPower-ownerPower)/2000));
  if(!(await nfConfirm('تحدي مالك الحي', 'تحدَّ '+escHtml(o.owner_name||'مالك الحي')+' على حي «'+d.name+'» مقابل 1,000 ذهب؟<br>قوتك '+myPower+' · قوة المالك '+ownerPower+' · فرصة الفوز '+Math.round(p*100)+'%<br>الفوز يمنحك الحي وضريبته اليومية، والخسارة تخسر المبلغ و10 صحة.', 'تحدَّ الآن'))) return toast('أُلغي التحدي — لم يُخصم شيء');
  state.gold-=1000;
  let win = Math.random()<p; let _serverRolled=false;
  if(sb && user){
    /* v129.49 C-4: server rolls (SQL34) + cooldown; stake debited there, mirrored here. */
    try{
      const { data, error } = await sb.rpc('district_challenge_transfer', { p_district_id:districtId, p_expected_owner:o.owner_id, p_owner_name:state.name, p_faction_id:state.faction, p_owner_power:myPower });
      if(error) throw error;
      if(data && data.ok===true && typeof data.won==='boolean'){ _serverRolled=true; win=data.won; }
      else if(data && data.error==='cooldown'){ state.gold+=1000; return toast('تحديت هذا الحي اليوم — المحاولة التالية بعد 24 ساعة'); }
      else if(data && data.error==='owner_changed'){ state.gold+=1000; loaderInvalidate('districtOwners'); return toast('تغيّر مالك الحي أثناء التحدي — استرددت الـ 1000 ذهب'); }
      else if(!data || data.ok!==true){ state.gold+=1000; return toast('تعذّر التحدي — استرددت الـ 1000 ذهب، حاول مجدداً'); }
    }catch(e){ state.gold+=1000; return toast('تعذّر التحدي — تحقق من الاتصال'); }
  }
  if(win){
    /* v129.46.3 (Mina bug) — نقل الملكية عبر RPC خادمي ذري: التحديث
       المباشر لصف مالك آخر كانت RLS (SQL17: تحديث صفك فقط) تصفّيه إلى
       0 صفوف بصمت، فبدا كل فوز كأنه «تغيّر المالك» واستُرد الذهب ولم
       ينتقل الحي أبداً. الـ RPC يقفل الصف ويتحقق أن المالك ما زال
       المتوقع؛ owner_changed الحقيقي وحده يسترد، وأي خطأ آخر رسالته
       صادقة مختلفة. */
    let wrote = true, ownerChanged = false;
    if(_serverRolled){ wrote=true; }
    else if(sb && user){
      wrote = false;
      try{
        const { data, error } = await sb.rpc('district_challenge_transfer', { p_district_id:districtId, p_expected_owner:o.owner_id, p_owner_name:state.name, p_faction_id:state.faction, p_owner_power:myPower });
        if(error) throw error;
        wrote = !!(data && data.ok===true);
        ownerChanged = !!(data && data.error==='owner_changed');
      }catch(e){ console.error('[district] challenge transfer failed:', e && e.message ? e.message : e); wrote = false; }
    }
    if(!wrote){
      state.gold+=1000;
      await saveCloud(); renderTop(); renderCityWar();
      loaderInvalidate('districtOwners');
      return toast(ownerChanged ? 'تغيّر مالك الحي أثناء التحدي — استرددت الـ 1000 ذهب' : 'تعذّر نقل ملكية الحي — استرددت الـ 1000 ذهب، حاول مجدداً');
    }
    state.districtOwned = state.districtOwned||{};
    state.districtOwned[districtId]={ ownerName:state.name, faction:state.faction, lastTax:'' };
    districtOwnersCache[districtId]={ owner_id:(user&&user.id)||null, owner_name:state.name, faction_id:state.faction, owner_power:myPower, last_tax:'' };
    logActivity('تحديت مالك حي «'+d.name+'» وفزت — الحي لك الآن');
    renderTop(); renderCityWar(); saveOrWarn();
    loaderInvalidate('districtOwners');
    toast('فزت بتحدي الحي! «'+d.name+'» أصبح ملكك');
  } else {
    state.health = Math.max(1, state.health-10);
    logActivity('خسرت تحدي حي «'+d.name+'» — خسرت 1000 ذهب و10 صحة');
    await saveCloud(); renderTop(); renderCityWar();
    toast('خسرت التحدي — خسرت 1000 ذهب و10 صحة');
  }
};
let districtRateLimitToastAt = 0; /* v129.56.2 — throttle the rate-limit toast */
async function addDistrictPoints(districtId, factionId, pts){ /* v129.56.7 — يرجع true/false بنجاح RPC؛ المستدعون القدامى يتجاهلون القيمة فلا كسر */
  if(!pts) return false;
  if(!sb || !user) return false;
  /* v129.11 (L-18) — زيادة ذرية عبر RPC على غرار clan_add_war_points:
     لا قراءة للنقاط ولا كتابة قيمة مطلقة. الكاش المحلي للعرض فقط ويُحدَّث
     بعد نجاح الخادم، لا قبله. */
  let ok = false, rpcError = '';
  try{
    /* v129.13 (audit HIGH-1) — المعامل الثالث اسمه p_pts في توقيع الدالة
       الحية district_add_points(p_district_id, p_faction_id, p_pts int):
       p_points كان يرجع 404 PGRST202 فتُفقد كل نقاط الأحياء بصمت منذ
       v129.11 — صفر نقطة سيطرة وصلت الخادم (فحص حي: p_points ← 404،
       p_pts ← 200 not_signed_in). */
    const { data, error } = await sb.rpc('district_add_points', { p_district_id:districtId, p_faction_id:factionId, p_pts:Math.max(0, Math.round(num(pts, 0))) });
    if(error) throw error;
    ok = !!(data && data.ok===true); if(!ok) rpcError = (data && data.error) ? String(data.error) : 'unknown'; if(ok && typeof markWarAction==='function') markWarAction(); /* v129.51.1 district points = participation */
    if(ok && data.pts) pts = Math.max(0, Math.round(num(data.pts, pts))); /* v129.44 — الخادم ضاعف نقاط الحي المستهدف */
  }catch(e){
    /* v129.13 (audit HIGH-1) — سجّل الخطأ الحقيقي بدل ابتلاعه: النسخة
       الحية لم تكن تسجّل شيئاً، فبدا كأن النقاط «تُفقد بصمت». وإن كانت
       الدالة غير مشغَّلة فعلاً (PGRST202) يبقى الرجوع الهادئ بلا كتابة
       مباشرة احتياطية — لكن مسجَّلاً الآن. */
    console.error('[district] addDistrictPoints failed:', e && e.message ? e.message : e);
    if(rpcMissingErr(e)){ return false; }
    return false;
  }
  if(!ok){
    /* v129.56.2 — a server rate limit (SQL36) used to swallow district
       points silently while personal points were granted. Tell the
       player, throttled to once per 10 minutes; other !ok codes
       should never happen legitimately, so log them for diagnosis. */
    if(rpcError === 'rate_limited'){
      if(Date.now() - districtRateLimitToastAt > 10*60*1000){
        districtRateLimitToastAt = Date.now();
        toast('وصلت حد نقاط سيطرة الأحياء مؤقتاً — نقاط الحي لم تُضف هذه المرة');
      }
    } else {
      console.error('[district] addDistrictPoints rejected:', rpcError);
    }
    return false;
  }
  /* v129.29 — district flip feeds the war ticker (leader before vs after) */
  let flipFrom = null;
  if(districtCacheLive && districtCache && districtCache[districtId]){
    const before = districtCache[districtId];
    flipFrom = D.factions.reduce((a,b)=> (Math.max(0, Math.round(num(before[b.id],0))) > Math.max(0, Math.round(num(before[a.id],0))) ? b : a), D.factions[0]).id;
  }
  if(districtCacheLive && districtCache){ districtCache[districtId]=districtCache[districtId]||{}; districtCache[districtId][factionId]=Math.max(0, Math.round(num(districtCache[districtId][factionId], 0)))+pts; }
  if(flipFrom && flipFrom!==factionId && districtCache[districtId]){
    const after = districtCache[districtId];
    const leadAfter = D.factions.reduce((a,b)=> (Math.max(0, Math.round(num(after[b.id],0))) > Math.max(0, Math.round(num(after[a.id],0))) ? b : a), D.factions[0]).id;
    if(leadAfter===factionId) postWarEvent('district_flip', { faction:factionId, targetFaction:flipFrom, district:districtId });
  }
  loaderInvalidate('districtControl');
  if(typeof renderTop==='function') renderTop(); /* fix pass 2 — metro boost */
  return true; /* v129.56.7 */
}
function liveWarMapHtml(){
  const live = districtCacheLive;
  const updated = districtCacheUpdatedAt ? new Date(districtCacheUpdatedAt).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}) : '';
  const fColor = { shadow:'#8B5CF6', tech:'#22D3EE', blood:'#E63956', void:'#A5B4FC' }; /* v129.15 — same remap as renderWarCity (blood red, shadow deep purple, void glowing violet, tech cyan) */
  /* v70 — same loading gate as the district cards: never show seed
     numbers before the first server load resolves. */
  const rows = (!sb || districtCacheReady) ? D.districts.map(d=>{
    const dp = districtPointsFor(d);
    const ctrl = D.factions.reduce((a,b)=> dp[b.id]>dp[a.id]?b:a, D.factions[0]);
    const ctrlPct = (warSharePcts(dp).find(r=>r.f.id===ctrl.id)||{pct:0}).pct; /* v129.35 — % only */
    return `<div class="live-district-row"><span>${d.name}</span><div class="bar-track district-bar"><i class="bar-fill" style="width:${ctrlPct}%;background:${fColor[ctrl.id]}"></i></div><b>${FACTION_ICONS[ctrl.id]} ${ctrl.name} · ${ctrlPct}%</b></div>`;
  }).join('') : '<p class="muted">جارٍ تحميل السيطرة…</p>';
  /* v82 — no paragraph: title + live dot + rows only. The "(وضع محلي)"
     span in the title already says the map is local; the update time
     stays as a small muted span next to it. */
  return `<h3 class="city-part-title">خريطة الحرب المباشرة ${live?'<span class="live-dot">مباشر</span>':'<span class="muted">(وضع محلي)</span>'}${live&&updated?` <span class="muted" style="font-size:.8em">${updated}</span>`:''}</h3>${rows}`;
}
/* --- Co-op raids: weekly rotating boss with a shared HP pool. When the
   table is missing the raid runs in clearly-labelled solo TRAINING mode
   with a smaller local HP pool — never fake shared damage. --- */
let raidCache = { total:0, boss:null, week:'', live:false, loaded:false, updatedAt:0, contributors:0, frozenMaxHp:0, frozenWeek:'' };
function raidBossOfWeek(){
  const wk = weekKey();
  const bs = D.raidBosses||[];
  if(!bs.length) return null;
  let h=0; for(let i=0;i<wk.length;i++) h=(h*31 + wk.charCodeAt(i))%997;
  return bs[h % bs.length];
}
function raidContributors(){ return Math.max(1, Math.round(num(raidCache.contributors, 0))); }
/* v121 (Batch 3, H-07) — live raid HP scales to the population. The old
   50k–70k base (×4 = 224k–313k HP at L7) needed ~1,200 solo hits, so
   the weekly boss was unkillable with 2 real players and every hit was
   worth zero if it survived the week. Now live HP = training scale ×
   rotation × (1 + 0.75 × (contributors−1)): ~25–35 hits per contributor
   per week at any population, converging to the old scale near ~50
   players. The count is the distinct hitters in raid_contributions
   this week (server rows); unknown = 1 (solo scale). */
function raidMaxHp(boss){
  /* v129.6 (#9) — the max HP is FROZEN per player per week at the first
     live load: the old formula recomputed from the live contributor
     count on every render, so one hit (which inserts the player's own
     contribution row) jumped the max 9120 → 15960 mid-fight. The freeze
     is persisted in state so it survives reloads; a new week re-freezes
     from the then-current contributor count. */
  const lvl=Math.max(1, Math.round(num(state.level,1)));
  if(!boss) return 1000;
  const wk=weekKey();
  if(raidCache.frozenWeek===wk && raidCache.frozenMaxHp>0) return raidCache.frozenMaxHp;
  const st=state && state.raidMaxHp;
  if(st && st.week===wk && Math.round(num(st.hp,0))>0){ raidCache.frozenMaxHp=Math.round(num(st.hp,0)); raidCache.frozenWeek=wk; return raidCache.frozenMaxHp; }
  const training=(1500 + lvl*100)*4;
  if(!raidCache.live) return training;
  const rot=Math.max(0.5, Math.min(2, num(boss.baseHp, 50000)/50000));
  const v=Math.round(training * rot * (1 + 0.75*(raidContributors()-1)));
  raidCache.frozenMaxHp=v; raidCache.frozenWeek=wk;
  if(state){ state.raidMaxHp={week:wk, hp:v}; saveSoon(); }
  return v;
}
async function loadRaidState(){
  const boss = raidBossOfWeek();
  const wk = weekKey();
  raidCache.boss = boss; raidCache.week = wk;
  /* v42 integrator fix — same unconditional re-render loop as
     loadFactionLeaders had (renderArena calls this loader on every
     render): with no cloud the old code recursed synchronously, with a
     live cloud it re-rendered forever. Re-render only when the raid
     total / live flag actually changed. */
  const sig = ()=> [raidCache.total, raidCache.live, raidCache.week, raidCache.contributors].join('|');
  const before = sig();
  const maybeRender = ()=>{ if(currentScreen==='arena' && sig()!==before) renderArena(); };
  if(!sb){ raidCache.live=false; raidCache.loaded=true; raidCache.total=Math.max(0, Math.round(num(state.raidContrib && state.raidContrib.week===wk ? state.raidContrib.dmg : 0, 0))); maybeRender(); return; }
  try{
    const { data } = await sb.from('raid_contributions').select('damage, player_id').eq('week_key', wk);
    raidCache.total = (data||[]).reduce((a,r)=>a+Math.max(0, Math.round(num(r.damage, 0))), 0);
    raidCache.contributors = new Set((data||[]).map(r=>String(r.player_id||'')).filter(x=>x)).size; /* v121 (H-07) — distinct hitters this week, for the population-scaled HP. */
    raidCache.live = true; raidCache.loaded=true; raidCache.updatedAt = Date.now();
  }catch(e){ raidCache.live=false; raidCache.loaded=true; raidCache.total=Math.max(0, Math.round(num(state.raidContrib && state.raidContrib.week===wk ? state.raidContrib.dmg : 0, 0))); }
  maybeRender();
}
function raidCardHtml(){
  const boss = raidBossOfWeek();
  if(!boss) return '';
  const maxHp = raidMaxHp(boss);
  const total = Math.max(0, Math.round(num(raidCache.total, 0)));
  const left = Math.max(0, maxHp - total);
  const pct = Math.max(0, Math.min(100, Math.round((total/maxHp)*100)));
  const myDmg = Math.max(0, Math.round(num(state.raidContrib && state.raidContrib.week===weekKey() ? state.raidContrib.dmg : 0, 0)));
  const dead = left<=0;
  const claimed = state.raidContrib && state.raidContrib.claimedWeek===weekKey();
  return `<div class="card raid-card"><h3>غارة تعاونية أسبوعية — ${boss.name}</h3>${imgTag(boss.img,'item-img',boss.name)}<p>${boss.desc}</p>
  <p>${raidCache.live?'صحة مشتركة مع كل اللاعبين · تتكيف مع عدد المشاركين هذا الأسبوع ('+raidContributors()+')':(raidCache.loaded?'وضع تدريب — ضررك أنت فقط':'جارٍ تحميل صحة الزعيم…')}</p>
  <p>كل ضربة: <b>+${previewGold(15,'plain')} ${goldIcon()} +1 ${stoneIcon()} +${previewXp(5)} خبرة</b></p>
  <div class="bar-track raid-bar"><i class="bar-fill" style="width:${pct}%"></i></div>
  <p>ضرر اللاعبين: ${Math.min(total,maxHp)}/${maxHp}${total>maxHp?' (اكتمل الضرر — سقط الزعيم)':''}</p>
  <p>ضررك هذا الأسبوع: ${myDmg}</p>
  ${dead ? (claimed ? '<p><b>استلمت مكافأتك من الغارة.</b></p>' : (Math.round(num(state.raidContrib&&state.raidContrib.dmg,0))<=0 ? '<button class="btn" disabled>لم تساهم في الغارة — لا مكافأة</button>' : `<button class="btn primary" onclick="window.__claimRaidReward()">استلم مكافأة الغارة</button>`)) : `<button class="btn primary" ${Math.round(num(state.energy,0))<3?'disabled':''} onclick="window.__attackRaid()">${Math.round(num(state.energy,0))<3?'تحتاج 3 طاقة':'اهجم على الزعيم (3 '+energyIcon()+')'}</button>`}
  <p class="muted">المكافأة حسب مساهمتك. قتل الزعيم يمنح +10 نقاط حرب (قبل المضاعفات) و+3 نقاط دوري و+5 نقاط موسم.</p></div>`;
}
window.__attackRaid = async ()=>{
  if(Math.max(0,Math.round(num(raidCache.total,0)))>=raidMaxHp(raidBossOfWeek())) return toast('سقط زعيم الغارة بالفعل');
  if(state.energy<3) return toast('طاقة غير كافية (تحتاج 3)');
  const _raidWk = weekKey();
  const _raidDmgCap = Math.max(5, Math.round(totalPower()*0.8 + 35));
  const _raidDmg = Math.min(Math.max(5, Math.round(totalPower()*0.8 + 10 + Math.random()*25)), _raidDmgCap);
  let _raidDmgFinal = _raidDmg;
  if(sb && user){
    const _rh = await nfRpcCall('raid_hit', { p_damage:_raidDmg });
    if(_rh.missing){
      try{ const { error } = await sb.from('raid_contributions').insert({ player_id:user.id, player_name:state.name, week_key:_raidWk, damage:_raidDmg }); if(error) throw error; }catch(e){ return toast('تعذّر تسجيل ضربتك — لم تُخصم طاقة'); }
    } else if(!_rh.ok) return toast('تعذّر تسجيل ضربتك — لم تُخصم طاقة');
    else _raidDmgFinal = Math.max(1, Math.round(num(_rh.damage, _raidDmg)));
  }
  state.energy-=3;
  frostCount('bossHits'); /* v129.10 — event quest q5 counts every boss hit while the event is live */
  const dmg = _raidDmgFinal;
  /* v121 (Batch 3, H-07) — per-hit rewards (Cardinal parity): a hit is
     never worth zero even if the boss survives the week. +15 gold and
     +1 stone per hit, +5 XP — at 5 gold per energy this is a token, not
     a farm (contracts pay ~20× more gold per energy). */
  state.gold+=15; const raidHitBonus=trackGold(15); const raidHitTotal=15+raidHitBonus; state.scrap=(state.scrap||0)+1; const raidHitXpGot=gainXp(5);
  const wk = weekKey();
  if(!state.raidContrib || state.raidContrib.week!==wk) state.raidContrib={ week:wk, dmg:0, hits:0, claimedWeek:'' };
  state.raidContrib.dmg = Math.max(0, Math.round(num(state.raidContrib.dmg, 0)))+dmg;
  state.raidContrib.hits = Math.max(0, Math.round(num(state.raidContrib.hits, 0)))+1;
  /* v118 (Batch 1, C-02) — the solo raid handler (__raid) has zero call
     sites, so raidWins could never increase: legendary chain 1, w13,
     the void-path «النصل» stage, 3 quests and 1 achievement were all
     stuck at 0 forever. Every 5th hit on the weekly co-op boss now
     counts as ONE raid win (one shared rule for the daily q2, the
     weekly wq2 and chain 1). Kill-based alone was rejected: it caps at
     1 win/week and could never finish the daily «اربح غارة واحدة» quest
     or the weekly «اربح 5 غارات» quest. 5 hits = 15 ⚡, so a daily raid
     session earns the daily quest and ~3 wins/week earns the weekly one. */
  state.quests=state.quests||{}; state.quests.q2=Math.max(0,Math.round(num(state.quests.q2,0)))+1; /* v129.56.12 every raid hit counts toward the daily 5, like Cardinal hits */
  let raidWinEarned = false;
  if(state.raidContrib.hits % 5 === 0){
    state.raidWins = Math.max(0, Math.round(num(state.raidWins, 0)))+1;
    state.raidWinsWeek = Math.max(0, Math.round(num(state.raidWinsWeek, 0)))+1; /* v129 — weekly counter for wq2. */
    raidWinEarned = true;
  }
  raidCache.total = Math.max(0, Math.round(num(raidCache.total, 0)))+dmg;
  logActivity('ضربت زعيم الغارة الأسبوعي — '+dmg+' ضرر، +'+raidHitTotal+' ذهب، +'+raidHitXpGot+' خبرة');
  await saveCloud(); renderTop(); renderArena();
  toast('ضربت زعيم الغارة بـ '+dmg+' ضرر! +'+raidHitTotal+' ذهب، +1 أحجار، +'+raidHitXpGot+' خبرة · مهمة «دم في الشوارع» '+Math.min(5,state.quests.q2)+'/5 · ضربات الغارة الأسبوعية '+(raidWinEarned?'5/5 — غارة محسوبة ('+state.raidWins+')':(state.raidContrib.hits%5)+'/5 للغارة التالية'));
};
window.__claimRaidReward = async ()=>{
  const boss = raidBossOfWeek();
  if(!boss) return toast('لا زعيم غارة هذا الأسبوع');
  const wk = weekKey();
  const maxHp = raidMaxHp(boss);
  const total = Math.max(0, Math.round(num(raidCache.total, 0)));
  if(total < maxHp) return toast('الزعيم ما زال حياً — واصلوا الهجوم!');
  if(state.raidContrib && state.raidContrib.claimedWeek===wk) return toast('استلمت مكافأتك من الغارة بالفعل');
  const myDmg = (state.raidContrib && state.raidContrib.week===wk) ? Math.max(0, Math.round(num(state.raidContrib.dmg, 0))) : 0; /* v119 (H-01) — the week-checked form, same as the raid card: last week's damage is not this week's participation. */
  /* v119 (Batch 2, H-01) — free riders get nothing: before this a
     0-damage claim paid the flat 100 gold, the shard floor of 1, 60 XP
     and the «دم الزعيم» legendary material. */
  if(myDmg<=0) return toast('شارك في الهجوم أولاً — اضرب الزعيم قبل استلام المكافأة');
  const share = total>0 ? Math.min(1, myDmg/total) : 0;
  const gold = Math.round((100 + share*boss.gold)*bossEventMult()*districtControlMult('raidGold'));
  const shards = Math.max(1, Math.round(share*boss.shards*bossEventMult()));
  let _raidGold = gold, _raidShards = shards;
  const _rcl = (sb && user) ? await nfRpcCall('raid_claim_reward', {}) : { missing:true };
  if(_rcl.missing){
    if(!(await nfClaim('raid_claim','raid:'+wk, gold+goldBonusFor(gold), shards, 0, ()=>{ state.raidContrib=state.raidContrib||{week:wk,dmg:myDmg,hits:0}; state.raidContrib.claimedWeek=wk; saveCloud(); renderArena(); }))) return;
  } else if(!_rcl.ok){
    if(_rcl.error==='already_claimed'){ state.raidContrib=state.raidContrib||{week:wk,dmg:myDmg,hits:0}; state.raidContrib.claimedWeek=wk; await saveCloud(); renderArena(); return toast('استلمتها من قبل'); }
    return toast('تعذّر استلام مكافأة الغارة — حاول لاحقاً');
  } else { _raidGold = Math.max(0, Math.round(num(_rcl.gold, gold))); _raidShards = Math.max(0, Math.round(num(_rcl.shards, shards))); }
  state.gold+=_raidGold; const raidClaimBonus=trackGold(_raidGold); const raidClaimTotal=_raidGold+raidClaimBonus; state.shards+=_raidShards; const raidClaimXpGot=gainXp(60);
  /* v129 (audit N-F1) — the co-op raid paid ZERO ranking points while the
     league card (v128) promises +3 per raid-boss kill. Wire the dead
     __raid handler's numbers: +10 war (same declared/sanctum/potion
     mults as the PvP win and the PvP-points claim), +5 season, +3
     league — the v128 promise is now true. */
  const raidWpGain = Math.round(10*warPointsMult(null,'docks'));
  state.warPoints = Math.max(0, Math.round(num(state.warPoints, 0))) + raidWpGain;
  trackWarToday(raidWpGain); addDistrictPoints('docks', state.faction, 10); /* v129.54 docks source */
  state.seasonPoints = Math.max(0, Math.round(num(state.seasonPoints, 0))) + 5;
  state.tournamentPoints = Math.max(0, Math.round(num(state.tournamentPoints, 0))) + 3;
  if(!state.raidContrib) state.raidContrib={ week:wk, dmg:0, hits:0, claimedWeek:'' };
  state.raidContrib.claimedWeek=wk;
  logActivity('مكافأة الغارة التعاونية +'+raidClaimTotal+' ذهب، +'+_raidShards+' '+SHARD_TXT+'، +'+raidClaimXpGot+' خبرة');
  await saveCloud(); renderTop(); renderArena();
  toast('مكافأة الغارة: +'+raidClaimTotal+' ذهب، +'+_raidShards+' شظايا، +'+raidClaimXpGot+' خبرة (مساهمتك '+Math.round(share*100)+'%)، +'+raidWpGain+' نقاط حرب، +3 نقاط دوري');
};
/* --- Endless Tower: 100 floors, progress persists across weeks (v121), 3 energy per attempt. --- */
function towerBossHp(floor){
  const lvl=Math.max(1, Math.round(num(state.level,1)));
  return Math.round((150 + floor*25) * (1 + (lvl-1)*0.05))*4; /* v119 (H-18) — ×4 with the one-power rescale. v121 (Batch 3, M-12) — growth +45 → +25 per floor (see the sanitizeState note: floor 100 needed ~14,000 ⚡ in one week). */
}
function towerBossName(floor){
  if(floor>=100) return 'سيد البرج الأعظم';
  if(floor%10===0) return 'حارس الطابق '+floor;
  return 'حارس الظل — طابق '+floor;
}
function ensureTowerBoss(){
  const tw = state.tower;
  if(!tw.bossHp || tw.bossHp<=0){ const hp=towerBossHp(tw.floor); tw.bossHp=hp; tw.bossMaxHp=hp; }
  return tw;
}
function renderTower(){
  const twPre = state.tower;
  const topLocked = Math.max(1, Math.min(100, Math.round(num(twPre.floor, 1))))>=100 && twPre.cleared100Week===cairoWeekKey();
  if(topLocked){ $('#screen-tower').innerHTML = screenHead('tower') + `<h2>الطابق 100/100</h2>
  <div class="card tower-card">${imgTag('tower-guardian','item-img','حارس البرج')}<h3>${towerBossName(100)}</h3><p><b>أكملت البرج هذا الأسبوع!</b></p><p class="muted">عُد الأسبوع القادم لتطهير الطابق 100 مجدداً.</p>
  <button class="btn" disabled>أكملت البرج — عُد الأسبوع القادم</button></div>
  <div class="card"><h3>تقدّمك</h3><p>أعلى طابق: <b>${Math.max(0, Math.round(num(twPre.best, 0)))}/100</b></p></div>`; return; }
  const tw = ensureTowerBoss();
  const floor = Math.max(1, Math.min(100, Math.round(num(tw.floor, 1))));
  const pct = Math.max(0, Math.min(100, Math.round((tw.bossHp/tw.bossMaxHp)*100)));
  const isBossFloor = floor%5===0;
  $('#screen-tower').innerHTML = screenHead('tower') + `<h2>الطابق ${floor}/100</h2>
  <div class="card tower-card">${imgTag('tower-guardian','item-img','حارس البرج')}<h3>${towerBossName(floor)}</h3>${isBossFloor?'<p>طابق زعيم — المكافأة مضاعفة!</p>':''}
  <p>صحة الحارس: ${tw.bossHp}/${tw.bossMaxHp}</p>
  <p class="muted">اختر أسلوبك: هجوم متوازن، ضربة ثقيلة (ضرر أكبر ورد أقوى)، فخ ظل (ضرر مضمون ورد أضعف)، أو نهب (ذهب أكثر وضرر أقل).</p>
  <button class="btn primary" ${Math.round(num(state.energy,0))<3?'disabled':''} onclick="window.__attackTower('normal')">${Math.round(num(state.energy,0))<3?'تحتاج 3 طاقة':'اهجم (3 '+energyIcon()+')'}</button>
  <button class="btn" onclick="window.__attackTower('heavy')">ضربة ثقيلة</button>
  <button class="btn" onclick="window.__attackTower('trap')">فخ ظل</button>
  <button class="btn" onclick="window.__attackTower('loot')">نهب</button></div>
  <div class="card"><h3>تقدّمك</h3><p>أعلى طابق: <b>${Math.max(Math.max(0, Math.round(num(tw.best, 0))), Math.max(1, Math.round(num(floor, 1))))}/100</b></p></div>`;
}
window.__attackTower = async (kind)=>{ kind=kind||'normal';
  if(state.energy<3) return toast('طاقة غير كافية (تحتاج 3)');
  const tw = ensureTowerBoss();
  if(Math.max(1, Math.min(100, Math.round(num(tw.floor, 1))))>=100 && tw.cleared100Week===cairoWeekKey()) return toast('أكملت البرج هذا الأسبوع — عُد الأسبوع القادم');
  state.energy-=3;
  frostCount('bossHits'); /* v129.14 (L-11) — ضربات حارس البرج تُحسب في مهمة صياد الزعماء q5 */
  const _km={normal:1,heavy:1.5,trap:0.8,loot:0.6}[kind]||1; const dmg = Math.max(5, Math.round((totalPower()*0.8 + 10 + Math.random()*25)*_km));
  tw.bossHp = Math.max(0, tw.bossHp - dmg); if(tw.bossHp>0 && kind!=='trap'){ const _ctr=Math.round((4+Math.min(100,Math.round(num(tw.floor,1))))*(kind==='heavy'?1.6:1)); state.health=Math.max(1,Math.round(num(state.health,100))-_ctr); } if(kind==='loot'){ const _lg=20+Math.min(100,Math.round(num(tw.floor,1)))*2; state.gold+=_lg; trackGold(_lg); }
  if(tw.bossHp<=0){
    const floor = Math.max(1, Math.min(100, Math.round(num(tw.floor, 1))));
    const isBossFloor = floor%5===0;
    const gold = Math.round((50 + floor*10) * (isBossFloor?2:1) * legacyMult());
    state.gold+=gold; const towerBonus=trackGold(gold); const towerTotal=gold+towerBonus;
    state.scrap=(state.scrap||0)+1;
    if(isBossFloor) state.shards+=5;
    const towerXpGot=gainXp(20);
    tw.best = Math.max(Math.max(0, Math.round(num(tw.best, 0))), floor); addDistrictPoints('subway', state.faction, 5); /* v129.54 subway source */
    let extra='';
    if(floor===25 && grantTitle('فاتح البرج')) extra=' — لقب جديد: فاتح البرج'; /* v123 — ic('medal') removed: extra feeds a toast() textContent sink, so the icon showed as raw SVG. */
    if(floor>=100){ tw.cleared100Week=cairoWeekKey(); logActivity('أكملت برج الظل — الطابق 100!'); await saveCloud(); renderTop(); renderTower(); toast('أكملت البرج كله! +'+towerTotal+' ذهب، +'+towerXpGot+' خبرة'+extra); return; }
    tw.floor = floor+1;
    const hp=towerBossHp(tw.floor); tw.bossHp=hp; tw.bossMaxHp=hp;
    logActivity('صعدت إلى الطابق '+tw.floor+' في برج الظل +'+towerTotal+' ذهب، +'+towerXpGot+' خبرة');
    await saveCloud(); renderTop(); renderTower();
    toast('هزمت حارس الطابق '+floor+'! +'+towerTotal+' ذهب'+(isBossFloor?'، +5 '+SHARD_TXT+'':'')+', +1 أحجار، +'+towerXpGot+' خبرة'+extra);
  } else {
    logActivity('ضربت حارس البرج — '+dmg+' ضرر');
    await saveCloud(); renderTop(); renderTower();
    toast('ضربت الحارس بـ '+dmg+' ضرر! بقي '+tw.bossHp+' من صحته');
  }
};
/* v129.8 — combat-choice unit for the daily dungeon: every choice
   multiplies the SAME base damage formula, so the choice changes pace
   and energy, never the reward. Trap: once per room per day. */
const COMBAT_CHOICES = [
  { kind:'balanced', name:'ضربة متوازنة', mult:1.00, energy:2, xp:5, hint:'ضرر عادي' },
  { kind:'power', name:'ضربة قوية', mult:1.35, energy:3, xp:7, hint:'×1.35 ضرر · تباين أعلى' },
  { kind:'quick', name:'ضربة سريعة', mult:0.50, energy:1, xp:2, hint:'×0.5 ضرر · أوفر طاقة' },
  { kind:'trap', name:'فخ الظل', mult:1.80, energy:3, xp:7, hint:'×1.8 ضرر · مرة/غرفة' },
];
function combatChoice(kind){ return COMBAT_CHOICES.find(c=>c.kind===kind) || COMBAT_CHOICES[0]; }
function combatChoiceDmg(kind, baseDmg){ const c=combatChoice(kind); return { dmg:Math.max(1, Math.round(baseDmg*c.mult)), energy:c.energy, xp:c.xp, kind:c.kind }; }
function choiceEnergy(kind){ return combatChoice(kind).energy; }
function choiceXp(kind){ return combatChoice(kind).xp; }
function dungeonTrapUsed(roomIdx){ const dg = state && state.dungeon; return !!(dg && Math.round(num(dg.trapRoom, 0)) === Math.round(num(roomIdx, 0))+1); }
function combatChoicesHtml(trapUsed, callPrefix){
  return `<div class="combat-choices">` + COMBAT_CHOICES.map(c=>{
    if(c.kind==='trap' && trapUsed) return `<button class="btn" disabled><b>فخ الظل</b><br><small>استُخدم في هذه الغرفة</small></button>`; /* v129.56.12 once per room, not per day */
    return `<button class="btn primary" onclick="${callPrefix}'${c.kind}')"><b>${c.name} (${c.energy} ${energyIcon()})</b><br><small>${c.hint}</small></button>`;
  }).join('') + `</div>`;
}
/* --- Daily dungeon: date-seeded, 5 rooms, 1 free entry/day. --- */
const DUNGEON_ROOMS = [
  { name:'غرفة الظلال', img:'cp3-shadow-wolf', desc:'ذئاب الظل تحرس المدخل.' },
  { name:'غرفة النار', img:'av3-blood-witch', desc:'ساحرة نار تحرق كل من يقترب.' },
  { name:'غرفة النيون', img:'av6-neon-warrior', desc:'حارس مدرّع بدروع النيون.' },
  { name:'غرفة الملكة', img:'av5-night-queen', desc:'ملكة الليل تنتظر تحديك.' },
  { name:'غرفة العدم', img:'av4-void-lord', desc:'سيد العدم — الزعيم الأخير للزنزانة.' },
];
function dungeonRoomHp(room){
  const lvl=Math.max(1, Math.round(num(state.level,1)));
  return Math.round((100 + room*60) * (1 + (lvl-1)*0.05))*2; /* v129.55 playtest: ×4 made rooms 4-5 mathematically unwinnable at low level (1496 HP vs ~150/hit, counter 18-22) */
}
/* v118 (Batch 1, C-03) — dungeon room HP persists across attempts (same
   pattern as the tower: bossHp/bossMaxHp on state). Before this, a room
   cleared only on a one-shot and partial damage was discarded, so rooms
   2–5 were mathematically unwinnable at every level and the failure
   toast («ضربت بـ X ضرر من Y — حاول مرة أخرى») implied cumulative
   damage that did not exist. HP formulas are unchanged; only the damage
   is now stored. */
function ensureDungeonRoom(){
  const dg = state.dungeon;
  if(!dg || dg.done || dg.rooms>=5) return dg;
  if(!dg.roomHp || dg.roomHp<=0){ const hp=Math.round(dungeonRoomHp(Math.max(1, Math.min(5, Math.round(num(dg.rooms, 0)))+1))*(num(dg.nextMult,1)||1)); dg.roomHp=hp; dg.roomMaxHp=hp; }
  return dg;
}

/* v129.53 dungeon redesign (Mina approved): each room a real choice —
   fight / disarm trap / treasure / secret door — affecting the next
   room; loot pools pending, continue-vs-exit risk, lose half on fall.
   Room 5 = mini-boss fight only. Rewards bounded (pool caps in
   sanitize; external delta caps server-side stay the honest bound). */
function dungeonChoiceHtml(i){
  if(i>=4) return '<p><b>زعيم مصغر — قتال فقط!</b></p>' + combatChoicesHtml(dungeonTrapUsed(i), `window.__fightDungeonRoom(${i},`);
  return `<div class="dungeon-choices">
    <p><b>اختر طريقك في هذه الغرفة:</b></p>
    ${combatChoicesHtml(dungeonTrapUsed(i), `window.__fightDungeonRoom(${i},`)}
    <button class="btn" onclick="window.__dungeonChoice('trap')">فكّ الفخ (مخاطرة: أحجار أو جرح، والوحش التالي أضعف)</button>
    <button class="btn" onclick="window.__dungeonChoice('treasure')">افتح الكنز (ذهب وأحجار، وحارس الغرفة التالية أقوى)</button>
    <button class="btn" onclick="window.__dungeonChoice('secret')">باب سري (تخطَّ الغرفة، غنائم التالية ×2)</button>
  </div>`;
}
function dungeonRoomCleared(roomIdx, gold, stones, note){
  const dg=state.dungeon;
  if(!dg.secretNext) dg.lootMult=1; /* v129.55 multiplier applies to one room only (secret keeps it for next) */
  dg.lootGold=Math.round(num(dg.lootGold,0))+Math.max(0,Math.round(gold));
  dg.lootStones=Math.round(num(dg.lootStones,0))+Math.max(0,Math.round(stones));
  dg.rooms=roomIdx+1; dg.roomHp=0; dg.roomMaxHp=0;
  if(typeof frostDailyCount==='function') frostDailyCount('d6',1);
  const dgXpGot=gainXp(15);
  if(roomIdx>=4){ dungeonFinish(true, false, dgXpGot); return; }
  dg.decision=true;
  renderTop(); renderDungeon();
  toast(note+' +'+dgXpGot+' خبرة. الغنائم المعلقة: '+previewGold(dg.lootGold,'plain')+' ذهب (شاملة المكافأة)، '+dg.lootStones+' أحجار — أكمل أو اخرج بها.');
  saveOrWarn();
}
function dungeonFinish(complete, fell, roomXpGot){
  const dg=state.dungeon;
  let gold=Math.round(num(dg.lootGold,0)), stones=Math.round(num(dg.lootStones,0));
  if(fell){ gold=Math.floor(gold/2); stones=Math.floor(stones/2); }
  if(complete){ state.shards+=10; }
  state.gold+=gold; const b=trackGold(gold); state.scrap=(state.scrap||0)+stones;
  dg.lootGold=0; dg.lootStones=0; dg.decision=false; dg.done=true; dg.outcome=complete?'complete':(fell?'fell':'exit'); /* v129.55 honest outcome label */
  if(complete){ markVoidLordDone(); addDistrictPoints('cathedral', state.faction, 10); } /* v129.54 cathedral source */
  /* rare gear chance on full clear */
  let gearNote='';
  if(complete && Math.random()<0.10){
    const pool=(D.items||[]).filter(it=>it && it.level && it.level<=Math.max(1,Math.round(num(state.level,1)))+5 && !(state.inventory||[]).includes(it.id) && it.price>0);
    if(pool.length){ const it=pool[Math.floor(Math.random()*pool.length)]; state.inventory.push(it.id); gearNote=' ووجدت عتاداً نادراً: '+it.name+'!'; }
  }
  renderTop(); renderDungeon();
  toast((fell?'سقطت في الزنزانة — خرجت بنصف الغنائم: ':complete?'أكملت الزنزانة! خرجت بـ':'خرجت من الزنزانة بـ')+(gold+b)+' ذهب، '+stones+' أحجار'+(complete?'، +10 شظايا':'')+(roomXpGot?'، +'+roomXpGot+' خبرة الغرفة الأخيرة':'')+gearNote);
  logActivity('زنزانة: '+(gold+b)+' ذهب، '+stones+' أحجار');
  saveOrWarn(); checkVoidPath();
}
window.__dungeonContinue=()=>{ const dg=state.dungeon; if(!dg.decision) return; dg.decision=false; if(dg.secretNext){ dg.secretNext=false; } else dg.lootMult=Math.min(3,(num(dg.lootMult,1)||1)*1.25); /* v129.55 secret ×2 not ×2.5 */ renderDungeon(); toast('تكمل أعمق — غنائم الغرفة التالية أكبر، والخطر أكبر.'); saveOrWarn(); };
window.__dungeonExit=()=>{ const dg=state.dungeon; if(!dg.entries||dg.done) return; dungeonFinish(false); }; /* v129.56.9 exit anytime mid-run */
window.__dungeonChoice=async (action)=>{
  const dg=state.dungeon; const roomIdx=Math.round(num(dg.rooms,0));
  if(!dg.entries || dg.done || dg.decision || roomIdx>=4) return toast('اختر داخل غرفة أولاً');
  if(state.energy<2) return toast('طاقة غير كافية (تحتاج 2)');
  state.energy-=2; dg.path=(dg.path||'')+action[0];
  const lm=num(dg.lootMult,1)||1;
  if(action==='trap'){
    if(Math.random()<0.6){ dg.nextMult=0.7; dungeonRoomCleared(roomIdx, Math.round(30*lm), 2, 'فككت الفخ بمهارة! الوحش التالي أضعف.'); }
    else { const hurt=Math.max(5,Math.round(num(state.maxHealth,100)*0.12)); state.health=Math.max(1,Math.round(num(state.health,100))-hurt); dg.nextMult=0.85;
      if(state.health<=1){ dungeonFinish(false,true); return; }
      dungeonRoomCleared(roomIdx, 0, 1, 'انطلق الفخ! جرحك بـ'+hurt+' صحة لكنك عبرت.'); }
  } else if(action==='treasure'){
    dg.nextMult=1.15; /* v129.55 was 1.35: mini-boss HP/retaliation impossible at low level */
    const gearRoll=Math.random()<0.04;
    dungeonRoomCleared(roomIdx, Math.round((90+roomIdx*40)*lm*(1)), 1+(Math.random()<0.4?1:0), 'فتحت الكنز!'+(gearRoll?' لمع شيء نادر بين الغنائم…':'')+' حارس الغرفة التالية أقوى.');
    if(gearRoll){ const pool=(D.items||[]).filter(it=>it && it.level && it.level<=Math.max(1,Math.round(num(state.level,1)))+3 && !(state.inventory||[]).includes(it.id) && it.price>0);
      if(pool.length){ const it=pool[Math.floor(Math.random()*pool.length)]; state.inventory.push(it.id); toast('عتاد نادر من الكنز: '+it.name); saveOrWarn(); } }
  } else if(action==='secret'){
    dg.lootMult=Math.min(3,lm*2); dg.nextMult=0.9; dg.secretNext=true;
    dungeonRoomCleared(roomIdx, 0, 0, 'باب سري! تخطيت الغرفة — لا ذهب الآن، وغنائم الغرفة التالية ×2.');
  }
};
function renderDungeon(){
  const dg = state.dungeon;
  const entered = dg.entries>0;
  if(entered && !dg.done) ensureDungeonRoom();
  const roomsHtml = DUNGEON_ROOMS.map((r,i)=>{
    const cleared = i < dg.rooms;
    const current = entered && !dg.done && i===dg.rooms;
    const hp = current ? dg.roomHp : dungeonRoomHp(i+1);
    return `<div class="card dungeon-room${cleared?' cleared':''}${current?' current':''}">${imgTag(r.img,'item-img',r.name)}<h3>الغرفة ${i+1}: ${r.name}</h3><p>${r.desc}</p><p>صحة العدو: ${hp}${current&&dg.roomMaxHp?' من '+dg.roomMaxHp:''}</p>${current&&dg.roomMaxHp?'<div class="bar-track"><i class="bar-fill health" style="width:'+Math.max(0,Math.min(100,Math.round(hp/dg.roomMaxHp*100)))+'%"></i></div>':''}${cleared?'<p><b>تم تطهيرها</b></p>':current?(dg.decision?'':dungeonChoiceHtml(i)):'<p class="muted">مقفلة</p>'}</div>`;
  }).join('');
  $('#screen-dungeon').innerHTML = screenHead('dungeon') + `
  <div class="card dungeon-head">${imgTag('dungeon-entrance','item-img','مدخل الزنزانة')}<p>دخولك اليوم: ${dg.entries} · الغرف المطهّرة: ${dg.rooms}/5 ${dg.done?(dg.outcome==='fell'?'سقطت عند '+dg.rooms+'/5 اليوم':dg.outcome==='exit'?'خرجت بالغنائم اليوم':'أكملتها اليوم!'):''}</p>
  ${!entered ? `<button class="btn primary" onclick="window.__enterDungeon()">ادخل الزنزانة (مجاني)</button>` : (dg.done ? ((dg.extraDate===todayStr() && dg.extraEntries>=1) ? `<button class="btn" disabled>الدخول الإضافي مستخدم اليوم</button>` : `<button class="btn" onclick="window.__enterDungeon(true)">دخول إضافي · 5 ${SHARD_GEM} (مرة/يوم) — غنائم كاملة</button>`) : '')}</div>
  ${entered&&!dg.done?`<div class="card dungeon-loot"><h3>غنائمك المعلقة</h3>${dg.secretNext?'<p><b>باب سري!</b> غنائم الغرفة التالية ×2.</p>':''}<p><b>${previewGold(Math.round(num(dg.lootGold,0)),'plain')} ذهب (شاملة مكافأة المرافق/الاشتراك المميز) · ${Math.round(num(dg.lootStones,0))} أحجار ظل</b> — تخرج بها الآن، أو تكمل وتخاطر بنصفها لو سقطت.</p>${dg.decision?`<button class="btn primary" onclick="window.__dungeonContinue()">أكمل للغرفة التالية (مخاطرة)</button> `:''}<button class="btn primary" onclick="window.__dungeonExit()">اخرج بالغنائم</button></div>`:''}
  ${entered?roomsHtml:''}`;
}
window.__enterDungeon = async (extra)=>{
  const dg = state.dungeon;
  if(Math.round(num(state.health,100)) < Math.max(20, Math.round(num(state.maxHealth,100)*0.25))) return toast('صحتك منخفضة ('+Math.round(num(state.health,100))+') — عالج نفسك أولاً حتى لا تسقط من أول ضربة'); /* v129.55 */
  if(extra){
    if(state.shards<5) return toast('شظايا غير كافية (تحتاج 5)');
    if(!dg.done) return toast('أكمل جولتك الحالية أولاً — الدخول الإضافي بعد إكمال الزنزانة');
    if(dg.extraDate===todayStr() && dg.extraEntries>=1) return toast('استخدمت دخولك الإضافي اليوم — عُد غداً');
    dg.done=false; dg.rooms=0; dg.roomHp=0; dg.roomMaxHp=0; dg.lootGold=0; dg.lootStones=0; dg.decision=false; dg.nextMult=1; dg.lootMult=1; dg.path=''; dg.extra=true; dg.extraEntries=Math.max(0, Math.round(num(dg.extraEntries, 0)))+1; dg.extraDate=todayStr(); state.shards-=5; dg.entries++;
    /* v129.11 (M-01 + L-09) — trapRoom لا يُصفَّر هنا عمداً: الفخ مرة/غرفة/يوم. */
  }
  else { if(dg.entries>0) return toast('دخلت الزنزانة اليوم بالفعل — الدخول الإضافي 5 '+SHARD_TXT+''); dg.entries=1; dg.rooms=0; dg.done=false; dg.roomHp=0; dg.roomMaxHp=0; dg.trapRoom=null; dg.extra=false; dg.lootGold=0; dg.lootStones=0; dg.decision=false; dg.nextMult=1; dg.lootMult=1; dg.path=''; }
  renderTop(); renderDungeon(); toast(extra?('دخول إضافي −5 شظايا — رصيدك '+Math.round(num(state.shards,0))+' — بالتوفيق!'):'دخلت الزنزانة — بالتوفيق!'); if(extra && typeof logActivity==='function') logActivity('دخول زنزانة إضافي −5 شظايا'); saveOrWarn();
};
window.__fightDungeonRoom = async (roomIdx, kind)=>{
  const dg = state.dungeon;
  if(!dg.entries || dg.done) return toast('ادخل الزنزانة أولاً');
  if(dg.rooms!==roomIdx) return toast('أكمل الغرف بالترتيب');
  const c = combatChoice(kind); /* v129.8 — combat choices: one shared unit, same base formula. */
  if(c.kind==='trap' && dungeonTrapUsed(roomIdx)) return toast('استخدمت فخ الظل في هذه الغرفة — يعود في الغرفة التالية');
  if(state.energy<c.energy) return toast('طاقة غير كافية (تحتاج '+c.energy+')');
  state.energy-=c.energy;
  const r = DUNGEON_ROOMS[roomIdx];
  ensureDungeonRoom();
  const hp = Math.max(1, Math.round(num(dg.roomHp, 0)));
  const baseDmg = Math.max(5, Math.round(totalPower()*0.9 + 10 + Math.random()*30));
  const dmg = combatChoiceDmg(c.kind, baseDmg).dmg;
  if(c.kind==='trap') dg.trapRoom = roomIdx+1;
  dg.roomHp = Math.max(0, hp - dmg);
  const counter = dg.roomHp>0 ? Math.max(2, Math.round((3+roomIdx*2)*(num(dg.nextMult,1)||1))) : 0; /* v129.55 counter halved with HP */
  if(counter) state.health=Math.max(0, Math.round(num(state.health,100))-counter);
  if(state.health<=0){ state.health=1; dungeonFinish(false,true); return; }
  if(dg.roomHp<=0){
    const gold = Math.round((40 + (roomIdx+1)*20) * legacyMult() * (1) * (num(dg.lootMult,1)||1)); /* v129.53 pool, claimed on exit/complete */
    dg.nextMult=1; dg.lootMult=1; dg.secretNext=false;
    dungeonRoomCleared(roomIdx, gold, 1+rollStoneBonus(), 'طهّرت «'+r.name+'»!');
  } else {
    renderTop(); renderDungeon();
    toast('ضربت عدو الغرفة بـ '+dmg+' ضرر — بقي '+dg.roomHp+' من '+dg.roomMaxHp+' — حاول مرة أخرى ('+c.energy+' طاقة)'); saveOrWarn();
  }
  checkVoidPath();
};
/* --- Global chat + friends. Chat polls every 15s while the Community
   screen is open (see the boot interval); missing table = honest note. --- */
let chatLoadedAt = 0, chatTableMissing = false;
async function loadGlobalChat(){
  const box=$('#chat-box'); if(!box) return;
  if(!sb){ chatTableMissing=true; box.innerHTML='<p class="muted">الدردشة العالمية تحتاج الاتصال بالسحابة.</p>'; return; }
  try{
    const { data } = await timedQuery(sb.from('global_chat').select('*').order('created_at',{ascending:false}).limit(50), NET_TIMEOUT_MS, 'chat');
    chatTableMissing=false;
    chatLoadedAt=Date.now();
    const box2=$('#chat-box'); if(!box2) return;
    box2.innerHTML = (data||[]).reverse().map(m=>`<p class="chat-msg"><b>${String(m.author_name||'لاعب').replace(/</g,'&lt;')}:</b> ${String(m.text||'').replace(/</g,'&lt;')}</p>`).join('') || '<p class="muted">لا رسائل بعد.</p>';
  }catch(e){ chatTableMissing=true; console.warn('[v83] global chat table missing — run schema.sql:', e && e.message); const box2=$('#chat-box'); if(box2) box2.innerHTML='<p class="muted">تعذّر تحميل الدردشة — حاول لاحقاً.</p><button class="btn small" onclick="window.__retryChat()">حاول مجدداً</button>'; }
}
function communityHtml(){
  const friends = state.friends||[];
  return `
  <div class="card"><h3>الدردشة العالمية</h3><div id="chat-box"><p class="muted">جارٍ التحميل…</p></div>
  <div class="chat-send"><input id="chat-input" placeholder="اكتب رسالتك…" maxlength="200"><button class="btn primary" onclick="window.__postGlobalChat()">إرسال</button></div>
  </div>
  <div class="card"><h3>أصدقائي (${friends.length})</h3>
  ${friends.length ? friends.map(fr=>`<div class="friend-row"><span>${String(fr.name||fr.code).replace(/</g,'&lt;')} <span class="muted">(${String(fr.code||'').replace(/</g,'&lt;')})</span></span><span><button class="btn small" onclick="window.__challengeFriend('${String(fr.code||'').replace(/'/g,'')}')">تحدَّ</button> <button class="btn small ghost" onclick="window.__removeFriend('${String(fr.code||'').replace(/'/g,'')}')">إزالة</button></span></div>`).join('') : '<p class="muted">لا أصدقاء بعد.</p>'}
  <div class="chat-send"><input id="friend-code" placeholder="كود دعوة صديق"><button class="btn" onclick="window.__addFriend()">إضافة صديق</button></div></div>`;
}
function renderCommunity(){ if(state) state.arenaTab='chat'; renderArena(); } /* v129.45 legacy alias */
/* v92 — friendship is MUTUAL with no new server table: adding a friend only
   wrote to the adder's own snapshot, so the other side never saw anything
   and their «أضف صديقاً واحداً» quest stayed 0/1. On every Community visit,
   scan public profiles (the same read the leaderboard and __addFriend already
   use) for players whose saved friends list contains MY invite code, and add
   them to MY list (my own row — allowed by RLS). The other side sees me the
   same way on their next visit. No SQL delta needed. */
let _friendsSyncAt = 0;
async function syncIncomingFriends(){
  if(!sb || !user || !state || !state.inviteCode) return;
  if(Date.now()-_friendsSyncAt < 30000) return; /* once per 30s at most */
  _friendsSyncAt = Date.now();
  try{
    /* v129.11 (L-13) — فلتر على الخادم: اللاعبون الذين أضافوني في قائمة
       أصدقائهم (snapshot->friends مصفوفة JSON تحوي {code}). إن رفض
       PostgREST معامل cs على هذا المسار يُرجع إلى limit(200) — لا يُكسر الإصلاح. */
    let data = null;
    try{
      const r1 = await timedQuery(sb.from('profiles').select('username, snapshot').filter('snapshot->friends', 'cs', JSON.stringify([{ code: state.inviteCode }])), NET_TIMEOUT_MS, 'friends:sync');
      if(r1.error) throw r1.error;
      data = r1.data;
    }catch(e){
      try{ const r2 = await timedQuery(sb.from('profiles').select('username, snapshot').limit(200), NET_TIMEOUT_MS, 'friends:sync2'); data = r2.data; }catch(e2){ data = null; }
    }
    const mine = (state.friends||[]).map(f=>f.code);
    let added = false;
    (data||[]).forEach(p=>{
      const snap = (p.snapshot&&typeof p.snapshot==='object') ? p.snapshot : {};
      const theirCode = cleanStr(snap.inviteCode, '');
      if(!theirCode || theirCode===state.inviteCode) return;
      const fr = snap.friends;
      if(!Array.isArray(fr) || !fr.some(f=>f && f.code===state.inviteCode)) return;
      if(mine.indexOf(theirCode)>=0) return;
      state.friends = state.friends||[];
      state.friends.push({ code:theirCode, name:cleanStr(p.username, theirCode) });
      mine.push(theirCode);
      added = true;
    });
    if(added){
      await saveCloud();
      if(currentScreen==='arena' && state.arenaTab==='chat') renderArena();
    }
  }catch(e){}
}
window.__postGlobalChat = async ()=>{
  const inp=$('#chat-input'); if(!inp) return;
  const text=(inp.value||'').trim(); if(!text) return toast('اكتب رسالة أولاً');
  if(!sb || !user) return toast('الدردشة تحتاج السحابة');
  try{ const { error } = await sb.from('global_chat').insert({ author_id:user.id, author_name:state.name, text }); if(error) throw error; }catch(e){ return toast('تعذّر إرسال الرسالة'); }
  inp.value=''; loadGlobalChat();
};
window.__addFriend = async ()=>{
  const _fc=$('#friend-code'); if(!_fc) return; const code=((_fc.value||'').trim().toUpperCase());
  if(!code) return toast('اكتب كود الدعوة');
  if(code===state.inviteCode) return toast('هذا كودك أنت');
  if((state.friends||[]).some(f=>f.code===code)) return toast('هذا الصديق مضاف بالفعل');
  let name=code;
  /* v129.11 (L-13) — فلتر على الخادم على snapshot->>inviteCode. نحتاج username فقط. */
  if(!sb) return toast('إضافة الأصدقاء تحتاج السحابة');
  try{ const { data, error } = await sb.from('profiles').select('username').eq('snapshot->>inviteCode', code).maybeSingle(); if(error) throw error; if(data) name=cleanStr(data.username, code); else return toast('لم نجد لاعباً بهذا الكود'); }catch(e){ return toast('تعذّر التحقق من الكود — حاول لاحقاً'); }
  state.friends=state.friends||[]; state.friends.push({ code, name });
  await saveCloud(); renderArena(); toast('أضفت '+name+' إلى أصدقائك');
};
window.__removeFriend = async code=>{ state.friends=(state.friends||[]).filter(f=>f.code!==code); await saveCloud(); renderArena(); toast('حذفت الصديق'); };
/* v63 — real friendly duel: vs the friend's real saved power from their
   profile snapshot (base stats + equipped gear, same formula as calcPower:
   4 x stat sum + 12 x level). Clearly a «مباراة ودية»: no rating change,
   never presented as ranked or real-time PvP. Costs 2 energy; a win pays
   +100 gold + 10 XP. If the profile can't be loaded, no energy is charged
   and the player is told honestly. */
/* v116 — the board's opponent power IS the opponent's true power: score the
   snapshot with the exact same calcPowerFor() the live game uses (gear via
   effPower incl. enhancements, companion bonuses, hideout security, crit
   derivation). The old body summed only items' `stats` pairs, which
   understated geared opponents by up to 196 (shard weapons have no stats
   pairs). A missing/empty snapshot still scores a fresh player (base 5s,
   level 1 → 112), exactly as before. Event multipliers (companions day)
   are evaluated live, as the live calcPower() would for that player now. */
function powerFromSnapshot(s){
  return calcPowerFor((s && typeof s==='object') ? s : {});
}
/* v121 (Batch 3, M-11) — the inner clamp is gone: the old formula capped
   the power term at ±0.2, so p could never leave [0.30, 0.70] (a player
   20× stronger still lost 30% of friendly duels) and the outer [0.1, 0.9]
   clamp was dead code. Now p spans the outer [0.1, 0.9] as the code's
   shape always implied. The v118 H-14 cap (3 duels/day per friend, wins
   and losses count, blocked before energy is spent) is untouched. */
function friendDuelWinChance(myPower, friendPower){ return Math.max(0.1, Math.min(0.9, 0.5 + (Math.max(0, Math.round(num(myPower, 0)))-Math.max(0, Math.round(num(friendPower, 0))))/2000)); }
window.__challengeFriend = async (code)=>{
  const fr=(state.friends||[]).find(f=>f.code===code); if(!fr) return toast('هذا الصديق غير موجود');
  /* v118 (Batch 1, H-14) — friendly duels were an uncapped gold farm
     (+100 🪙 per win, repeatable forever against the same weak friend,
     ~750–1,041 🪙/hour). Now 3 duels per friend per day; past the cap
     the duel is blocked before any energy is spent. Wins and losses
     both count toward the cap. Elo and realPvpWins are untouched (duels
     never touched them). */
  state.friendDuelDay = state.friendDuelDay||{};
  const duelToday = todayStr();
  const duelRec = state.friendDuelDay[code];
  const duelsUsed = (duelRec && duelRec.date===duelToday) ? Math.max(0, Math.round(num(duelRec.count, 0))) : 0;
  if(duelsUsed>=3) return toast('وصلت للحد اليومي مع هذا الصديق — عُد غداً');
  if(state.energy<2) return toast('طاقة غير كافية (تحتاج 2)');
  let fPower=null, fAvatar='av1';
  /* v129.11 (L-13) — فلتر على الخادم على snapshot->>inviteCode. نحتاج snapshot كاملة (القوة والأفاتار). */
  if(sb){ try{ const { data, error } = await sb.from('profiles').select('snapshot').eq('snapshot->>inviteCode', code).maybeSingle(); if(error) throw error; if(data && data.snapshot){ fPower=powerFromSnapshot(data.snapshot||{}); fAvatar=cleanStr((data.snapshot||{}).avatar,'av1'); } }catch(e){} }
  if(fPower==null) return toast('تعذّر تحميل بيانات '+fr.name+' — حاول لاحقاً');
  state.energy-=2;
  /* v97 — animated combat (same toast-buffer pattern as finishPvp). */
  const useScene = battleAnimOn();
  if(useScene) battleToastBuffer = [];
  const duelChance = friendDuelWinChance(calcPower(), fPower);
  const chanceTxt = ' · فرصة الفوز كانت '+Math.round(duelChance*100)+'%';
  const win=Math.random()<duelChance;
  state.friendDuelDay[code]={ date:duelToday, count:duelsUsed+1 };
  /* v129.6 (#8) — same timing as ranked PvP/Nemesis: the duel is counted
     now, but the win rewards land only at the result (applyDuelOutcome),
     with a pending record saved first so a tab closed mid-animation
     still pays on the next boot (applyPendingFight). A loss grants
     nothing, so it needs no pending record. */
  if(win) state.duelPending = { date: duelToday, win:true, gold:100, shards:0, xp:10 };
  let duelRewardsApplied=false;
  const applyDuelOutcome = async ()=>{
    if(duelRewardsApplied) return; duelRewardsApplied=true;
    if(win){
      const pend = state.duelPending; state.duelPending = null;
      state.gold+=100; const frBonus=trackGold(100); const xpGot=gainXp(10);
      logActivity('فزت في مباراة ودية ضد '+fr.name+' +'+(100+frBonus)+' ذهب');
      toast('فزت في مباراة ودية ضد '+fr.name+'! +'+(100+frBonus)+' ذهب، +'+xpGot+' خبرة — مباراة ودية، لا تغيّر تصنيفك'+chanceTxt);
    } else {
      toast('خسرت المباراة الودية ضد '+fr.name+' — مباراة ودية، لا تغيّر تصنيفك'+chanceTxt);
    }
    saveCloud(); renderTop(); renderCommunity();
  };
  if(useScene) await saveCloud(); /* persist the pending + duel count before the scene */
  if(useScene){
    try{
      await playBattleScene({ title:'مباراة ودية', meName:state.name, meAvatar:avatarImg(D.avatars.find(a=>a.id===(state.avatar||'av1'))), mePower:calcPower(), oppName:fr.name, oppAvatar:battleAvatarFor({ avatar:fAvatar }), oppPower:fPower, win, plan:battlePlan(calcPower(), fPower, win, state.maxHealth), lines:[], onResult: async ()=>{ await applyDuelOutcome(); } });
    }catch(e){ if(!duelRewardsApplied) await applyDuelOutcome(); }
    if(!duelRewardsApplied) await applyDuelOutcome();
    const rest = battleToastBuffer || []; battleToastBuffer = null; rest.forEach(l=>toast(l));
  } else {
    await applyDuelOutcome();
  }
};
/* --- Seasonal story: 4 chapters vs the Red Cardinal. --- */
function storyReqMet(ch){
  if(ch.req==='contracts') return Math.max(0, Math.round(num(state.contractsDone, 0)))>=ch.reqN;
  if(ch.req==='raids') return Math.max(0, Math.round(num(state.raidWins, 0)))>=ch.reqN;
  if(ch.req==='boss'){ const b=ensureBossToday(); return !!b.done; }
  if(ch.req==='cardinal'){ const wb=state.weeklyBoss||{}; return !!wb.dead; }
  return false;
}
/* v129.38 — real story-stage progress from player state. */
function storyReqProgress(ch){
  const n=v=>Math.max(0, Math.round(num(v, 0)));
  if(ch.req==='contracts') return { cur:Math.min(ch.reqN, n(state.contractsDone)), target:ch.reqN };
  if(ch.req==='raids') return { cur:Math.min(ch.reqN, n(state.raidWins)), target:ch.reqN };
  if(ch.req==='boss'){ const b=ensureBossToday(); return { cur:b.done?1:0, target:1 }; }
  if(ch.req==='cardinal'){ const wb=state.weeklyBoss||{}; return { cur:wb.dead?1:0, target:1 }; }
  return { cur:0, target:Math.max(1, ch.reqN||1) };
}
function storyBossHp(chIdx){
  const lvl=Math.max(1, Math.round(num(state.level,1)));
  return Math.round((250 + chIdx*250) * (1 + (lvl-1)*0.05))*4; /* v119 (H-18) — ×4 with the one-power rescale. */
}
/* v118 (Batch 1, C-03) — story-boss HP persists per chapter across
   attempts, like the tower. Before this, a chapter boss cleared only on
   a one-shot, so all 4 chapters were unwinnable at every level. */
function ensureStoryBoss(chIdx){
  const ss = state.seasonStory||{chapter:0, done:[]};
  ss.bossHp = ss.bossHp||{}; ss.bossMaxHp = ss.bossMaxHp||{};
  if(!ss.bossHp[chIdx] || ss.bossHp[chIdx]<=0){ const hp=storyBossHp(chIdx); ss.bossHp[chIdx]=hp; ss.bossMaxHp[chIdx]=hp; }
  return ss;
}
function renderStory(){
  const ss = state.seasonStory||{chapter:0, done:[]};
  const done = ss.done||[];
  const allDone = done.length>=4;
  $('#screen-story').innerHTML = screenHead('story') + `
  <div class="card story-villain">${imgTag(D.seasonStory.villainImg,'item-img',D.seasonStory.villain)}<h3>${D.seasonStory.villain}</h3><p>اهزم أتباعه فصلاً بعد فصل حتى تواجهه.</p>${allDone?'<p><b>أكملت قصة الموسم! لقب «بطل الموسم» بانتظارك.</b></p>':''}${progressBarHtml(done.length, 4, 'فصول مكتملة')}</div>
  ${D.seasonStory.chapters.map((ch,i)=>{
    const isDone = done.includes(i);
    const unlocked = i===0 || done.includes(i-1);
    const reqMet = storyReqMet(ch);
    const fightable = !isDone && unlocked && reqMet;
    const bhp = fightable ? ensureStoryBoss(i).bossHp[i] : null;
    const bmax = fightable ? ensureStoryBoss(i).bossMaxHp[i] : null;
    const rp = storyReqProgress(ch);
    return `<div class="card story-chapter${isDone?' done':''}"><h3>${ch.title}</h3><p>${ch.text}</p><p class="muted">الشرط: ${ch.reqText} ${reqMet?'تم':''}</p>${isDone?progressBarHtml(1,1,''):progressBarHtml(rp.cur, rp.target, '')}${fightable?progressBarHtml(bhp, bmax, 'صحة الزعيم المتبقية'):''}${isDone?'<p><b>أكملت هذا الفصل</b></p>':unlocked?(reqMet?`<button class="btn primary" onclick="window.__fightStoryBoss(${i},'normal')">${ic('swords')} قاتل (3 ${energyIcon()})</button> <button class="btn" onclick="window.__fightStoryBoss(${i},'heavy')">ثقيلة</button> <button class="btn" onclick="window.__fightStoryBoss(${i},'trap')">فخ</button> <button class="btn" onclick="window.__fightStoryBoss(${i},'loot')">نهب</button>`:''):''}</div>`;
  }).join('')}
  <div class="card"><h3>فصول مدينتك — جزء من قصة الموسم</h3><p><b>${(D.chapters[Math.min(6, Math.floor(state.level/2)+1)-1]||{}).title||''}</b> (فصل ${Math.min(6, Math.floor(state.level/2)+1)} من 6)</p><p>${(D.chapters[Math.min(6, Math.floor(state.level/2)+1)-1]||{}).text||''}</p><p class="muted">أكمل العقود والمعارك لفتح الفصول الجديدة.</p>
  ${((state.readChapters||{})[Math.min(6, Math.floor(state.level/2)+1)] ? '<button class="btn" disabled>قرأت هذا الفصل ✓</button>' : '<button class="btn" onclick="window.__readChapter()">اقرأ هذا الفصل</button>')}</div>`;
}
window.__fightStoryBoss = async (chIdx,kind)=>{ kind=kind||'normal';
  const ss = state.seasonStory||{chapter:0, done:[]};
  if((ss.done||[]).includes(chIdx)) return toast('أكملت هذا الفصل بالفعل');
  if(chIdx>0 && !(ss.done||[]).includes(chIdx-1)) return toast('أكمل الفصل السابق أولاً');
  const ch = D.seasonStory.chapters[chIdx];
  if(!storyReqMet(ch)) return toast('أكمل شرط الفصل أولاً: '+ch.reqText);
  if(state.energy<3) return toast('طاقة غير كافية (تحتاج 3)');
  state.energy-=3;
  ensureStoryBoss(chIdx);
  const hp = Math.max(1, Math.round(num(ss.bossHp[chIdx], 0)));
  const _km={normal:1,heavy:1.5,trap:0.8,loot:0.6}[kind]||1; const dmg = Math.max(5, Math.round((totalPower()*0.9 + 10 + Math.random()*30)*_km));
  ss.bossHp[chIdx] = Math.max(0, hp - dmg); if(ss.bossHp[chIdx]>0 && kind!=='trap'){ state.health=Math.max(1,Math.round(num(state.health,100))-Math.round(8*(kind==='heavy'?1.6:1))); } if(kind==='loot'){ state.gold+=60; trackGold(60); }
  if(ss.bossHp[chIdx]<=0){
    delete ss.bossHp[chIdx]; delete ss.bossMaxHp[chIdx];
    const gold = Math.round((200 + chIdx*150) * legacyMult());
    state.gold+=gold; const storyBossBonus=trackGold(gold); const storyBossTotal=gold+storyBossBonus; state.shards+=5; const storyXpGot=gainXp(50);
    ss.done.push(chIdx); ss.chapter=Math.max(ss.chapter, chIdx+1);
    let extra='';
    if(chIdx===3){
      grantTitle('بطل الموسم');
      if(!(state.cosmeticsOwned||[]).includes('frame-blood')) state.cosmeticsOwned.push('frame-blood');
      extra=' — لقب جديد: بطل الموسم + إطار دموي (فعّله من التخصيص)';
    }
    logActivity('أكملت «'+ch.title+'» +'+storyBossTotal+' ذهب، +'+storyXpGot+' خبرة');
    await saveCloud(); renderTop(); renderStory();
    toast('أكملت «'+ch.title+'»! +'+storyBossTotal+' ذهب، +5 شظايا، +'+storyXpGot+' خبرة'+extra);
  } else {
    await saveCloud(); renderTop(); renderStory();
    toast('ضربت زعيم الفصل بـ '+dmg+' ضرر — بقي '+ss.bossHp[chIdx]+' من '+ss.bossMaxHp[chIdx]+' — حاول مرة أخرى (3 طاقة)');
  }
};
/* --- Paid cosmetics (shards, simulated top-up). --- */
function cosmeticsHtml(){
  const owned = state.cosmeticsOwned||[];
  const cos = state.cosmetics||{};
  /* v109 — hero skins are faction-filtered: the store lists ONLY the
     skins of the player's CURRENT faction (Mina: 3 fixed characters; a
     skin must be a variant of the faction's own hero). The filter used
     to also pass factionless skins (!s.faction) — none remain, so the
     pass-through is removed. */
  const frameBtn = f=> owned.includes('frame-'+f.id)
    ? `<button class="btn small" onclick="window.__applyCosmetic('frame','${f.id}')">${cos.frame===f.id?'إلغاء التفعيل':'تفعيل'}</button>`
    : `<button class="btn primary small" ${Math.round(num(state.shards,0))<f.price?'disabled':''} onclick="window.__buyCosmetic('frame','${f.id}')">${Math.round(num(state.shards,0))<f.price?'تحتاج '+f.price+' شظية':'شراء · '+f.price+' '+SHARD_GEM}</button>`;
  const skinBtn = s=> owned.includes('skin-'+s.id)
    ? `<button class="btn small" onclick="window.__applyCosmetic('skin','${s.id}')">${cos.skin===s.id?'إلغاء التفعيل':'تفعيل'}</button>`
    : `<button class="btn primary small" ${Math.round(num(state.shards,0))<s.price?'disabled':''} onclick="window.__buyCosmetic('skin','${s.id}')">${Math.round(num(state.shards,0))<s.price?'تحتاج '+s.price+' شظية':'شراء · '+s.price+' '+SHARD_GEM}</button>`;
  const themeBtn = t=> owned.includes('theme-'+t.id)
    ? `<button class="btn small" onclick="window.__applyCosmetic('hideoutTheme','${t.id}')">${cos.hideoutTheme===t.id?'إلغاء التفعيل':'تفعيل'}</button>`
    : `<button class="btn primary small" ${Math.round(num(state.shards,0))<t.price?'disabled':''} onclick="window.__buyCosmetic('hideoutTheme','${t.id}')">${Math.round(num(state.shards,0))<t.price?'تحتاج '+t.price+' شظية':'شراء · '+t.price+' '+SHARD_GEM}</button>`;
  return `<div class="card cosmetic-card"><h3>إطارات الصورة</h3>${D.cosmetics.frames.map(f=>`<div class="cosmetic-row"><span class="frame-demo frame-${f.id}">${ic('person')}</span><span>${f.name}</span>${frameBtn(f)}</div>`).join('')}</div>
  <div class="card cosmetic-card"><h3>سكنات البطل</h3>${D.cosmetics.skins.filter(s=>s.faction===state.faction).map(s=>`<div class="cosmetic-row">${imgTag(s.img,'cosmetic-thumb',s.name)}<span>${s.name}</span>${skinBtn(s)}</div>`).join('')}</div>
  <div class="card cosmetic-card"><h3>ثيمات المخبأ</h3>${D.cosmetics.hideoutThemes.map(t=>`<div class="cosmetic-row"><span class="theme-demo theme-${t.id}"></span><span>${t.name}</span>${themeBtn(t)}</div>`).join('')}</div>`;
}
window.__buyCosmetic = async (kind,id)=>{ const lists={frame:D.cosmetics.frames, skin:D.cosmetics.skins, hideoutTheme:D.cosmetics.hideoutThemes}; const list=lists[kind]; if(!list) return toast('غير موجود'); const def=list.find(x=>x.id===id); if(!def) return toast('غير موجود'); const price=Math.max(0,Math.round(num(def.price,0)));
  const key = kind==='frame'?'frame-'+id:kind==='skin'?'skin-'+id:'theme-'+id;
  if((state.cosmeticsOwned||[]).includes(key)) return toast('تملكها بالفعل');
  if(kind==='skin' && def.faction && def.faction!==state.faction) return toast('هذا المظهر حصري لفصيل آخر');
  if(Math.round(num(state.shards,0))<price) return toast('شظايا غير كافية');
  state.shards=Math.round(num(state.shards,0))-price; state.cosmeticsOwned=state.cosmeticsOwned||[]; state.cosmeticsOwned.push(key);
  await window.__applyCosmetic(kind, id);
}; /* v129.41 C2 */
window.__applyCosmetic = async (kind,id)=>{
  const key = kind==='frame'?'frame-'+id:kind==='skin'?'skin-'+id:'theme-'+id;
  if(!(state.cosmeticsOwned||[]).includes(key)) return toast('اشترِها أولاً من التخصيص');
  /* v58 — cannot equip a faction skin of another faction (e.g. owned before a faction change). */
  if(kind==='skin'){ const def = D.cosmetics.skins.find(x=>x.id===id); if(def && def.faction && def.faction!==state.faction) return toast('هذا المظهر حصري لفصيل آخر'); }
  state.cosmetics = state.cosmetics||{};
  if(kind==='frame') state.cosmetics.frame = state.cosmetics.frame===id ? '' : id;
  if(kind==='skin') state.cosmetics.skin = state.cosmetics.skin===id ? '' : id;
  if(kind==='hideoutTheme') state.cosmetics.hideoutTheme = state.cosmetics.hideoutTheme===id ? '' : id;
  await saveCloud(); renderTop();
  if(currentScreen==='topup' || currentScreen==='market') renderMarket();
  if(currentScreen==='character') renderCharacter();
  if(currentScreen==='hideout') renderHideout();
  toast('تم التخصيص!');
};
/* --- Real push notifications plumbing. The PUBLIC key below is safe
   to ship in client code; the PRIVATE key lives only in the Netlify
   env var VAPID_PRIVATE_KEY (see v41-summary.md). Without the env
   vars, the scheduled digest function exits quietly and the app
   falls back to in-app notifications only. --- */
const VAPID_PUBLIC_KEY = 'BLJNKsJ1XhIDXIUXUyYmFyGSqkFjKRlBfT35W2KRcNNBrwgRyCKc_kEuipFB98-pXxBAwsZYJ73UTYemG2k2Vt8';
function urlBase64ToUint8Array(base64String){
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for(let i=0;i<rawData.length;++i) outputArray[i]=rawData.charCodeAt(i);
  return outputArray;
}
window.__subscribePush = async ()=>{
  try{
    if(!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return toast('الإشعارات غير مدعومة في هذا المتصفح');
    const perm = await Notification.requestPermission();
    if(perm!=='granted') return toast('لم يتم تفعيل الإشعارات');
    if(!VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY.indexOf('__')===0) return toast('مفتاح الإشعارات غير مضبوط بعد — سيُفعَّل مع النشر القادم');
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:urlBase64ToUint8Array(VAPID_PUBLIC_KEY) });
    if(sb){ try{ const {error:_pe}=await sb.from('push_subscriptions').upsert({ player_id:user.id, subscription:sub.toJSON(), updated_at:new Date().toISOString() }); if(_pe) throw _pe; state.pushEnabled=true; await saveCloud(); renderSettings(); return toast('تم تفعيل الإشعارات الحقيقية!'); }catch(e){ return toast('تعذّر حفظ الاشتراك — حاول لاحقاً'); } }
    return toast('الإشعارات تحتاج السحابة');
  }catch(e){ return toast('تعذّر تفعيل الإشعارات: '+(e && e.message ? e.message : 'خطأ غير معروف')); }
};
window.__copyCreatorCode = async ()=>{
  const code = cleanStr(state.inviteCode, '');
  try{ await navigator.clipboard.writeText(code); toast('تم نسخ كودك: '+code); }
  catch(e){ showModal('<h3>كود صناع المحتوى</h3><p>'+code+'</p>'); }
};

/* ---------- v76 — Gift codes (أكواد هدايا) + owner page. ----------
   Player side: a redeem box in the top-up store. The code is validated
   SERVER-side by the SECURITY DEFINER RPC redeem_gift_code() (same
   pattern as the v71 founder RPC): the client never lists codes and
   grants the reward ONLY after the RPC confirms. One redemption per
   player per code, enforced by the gift_code_redemptions PK.
   Owner side: a manage screen visible ONLY to Mina's account
   (OWNER_ID = her player_id "Meno"). Non-owners never see the button
   or the screen. The owner creates codes (reward shards/gold/stones,
   amount, max uses, expiry), toggles them active/stopped, and deletes
   them. v79 — a third reward type: أحجار الظل 🪨 (state.scrap).
   Without the v76 SQL delta the redeem box shows an honest
   "not enabled yet" message and nothing else breaks. --- */
const OWNER_ID = '579eb2b8-0941-4a28-932b-ea83025b49ee';
function isOwner(){ return !!(user && user.id===OWNER_ID); }
/* Normalize exactly like the SQL function: upper-case, Latin
   letters/digits only (spaces/dashes stripped). */
function normGiftCode(s){ return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,''); }
function randomGiftCode(){
  const chars='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* no 0/O/1/I — no confusion */
  let c=''; for(let i=0;i<8;i++) c+=chars[Math.floor(Math.random()*chars.length)];
  return c;
}
const GIFT_ERROR_MSGS = { not_found:'الكود غير صحيح', inactive:'الكود متوقف', expired:'الكود انتهت صلاحيته', exhausted:'انتهت كل استخدامات هذا الكود', already_redeemed:'استخدمت هذا الكود من قبل' };
let giftCache = { codes:[], loaded:false, tableMissing:false };
function giftSig(){ return [giftCache.codes.map(c=>c.code+':'+c.uses_count+':'+(c.active?'1':'0')).join(','), giftCache.loaded, giftCache.tableMissing].join('|'); }
function giftMaybeRerender(before){ if(currentScreen==='giftcodes' && giftSig()!==before) renderGiftCodes(); }
async function loadGiftCodes(){
  const before = giftSig();
  if(!sb || !isOwner()){ giftCache.codes=[]; giftCache.loaded=true; giftCache.tableMissing=false; giftMaybeRerender(before); return; }
  try{
    const { data, error } = await sb.from('gift_codes').select('*').order('created_at',{ascending:false}).limit(100);
    if(error) throw error;
    giftCache.codes=data||[]; giftCache.loaded=true; giftCache.tableMissing=false;
  }catch(e){ console.warn('[v83] table missing — run schema.sql:', e && e.message); giftCache.tableMissing=true; giftCache.loaded=true; }
  giftMaybeRerender(before);
}
function giftRewardText(code, plain){
  const amt=Math.max(0, Math.round(num(code.reward_amount, 0)));
  if(code.reward_type==='gold') return amt+(plain?' ذهب':' '+goldIcon());
  if(code.reward_type==='stones') return amt+' '+stoneIcon()+' أحجار ظل';
  return amt+(plain?' شظايا':' '+SHARD_GEM); /* v106 — HTML rows get the drawn gem, the stored log line gets the word «شظايا» · v119 — no ◆ anywhere in the UI */
}
function giftUsesText(code){
  const used=Math.max(0, Math.round(num(code.uses_count, 0)));
  return code.max_uses==null ? used+'/∞' : used+'/'+Math.max(0, Math.round(num(code.max_uses, 0)));
}
function giftExpiryText(code){
  if(!code.expires_at) return 'بلا انتهاء';
  try{
    /* The stored instant is end-of-day in the creator's local time; format
       from its ISO date part in UTC so the shown date is always the date
       that was picked, whatever the viewer's timezone is (a Cairo viewer
       would otherwise see Jan 1 for a Dec-31 23:59:59Z code). */
    const ymd=String(code.expires_at).slice(0,10);
    const p=ymd.split('-');
    const y=+p[0], m=+p[1], d=+p[2];
    if(!y||!m||!d) return '';
    return new Date(Date.UTC(y,m-1,d,12)).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  }catch(e){ return ''; }
}
function renderGiftCodes(){
  const el = $('#screen-giftcodes'); if(!el) return;
  if(!isOwner()){ el.innerHTML = screenHead('giftcodes') + `<div class="card"><p>هذه الصفحة غير متاحة.</p></div>`; return; }
  if(!giftCache.loaded) loadGiftCodes();
  if(giftCache.tableMissing){
    el.innerHTML = screenHead('giftcodes') + `<div class="card"><h3>أكواد الهدايا غير متاحة حالياً</h3></div>`;
    return;
  }
  if(!giftCache.loaded){
    el.innerHTML = screenHead('giftcodes') + `<div class="card"><p class="muted">جارٍ تحميل أكوادك…</p></div>`;
    return;
  }
  const codes = giftCache.codes||[];
  const rows = codes.length ? codes.map(c=>{
    const code=String(c.code||'').replace(/</g,'&lt;');
    return `<div class="gc-row"><span class="gc-row-text"><b dir="ltr" class="gc-code">${code}</b> <span class="muted">· ${giftRewardText(c)} · ${giftUsesText(c)} · ${giftExpiryText(c)} · ${c.active?'مفعّل':'متوقف'}</span></span><span><button class="btn small" onclick="window.__toggleGiftCode('${code}')">${c.active?'إيقاف':'تفعيل'}</button> <button class="btn small" onclick="window.__deleteGiftCode('${code}')">حذف</button></span></div>`;
  }).join('') : '<p class="muted">لا أكواد بعد.</p>';
  el.innerHTML = screenHead('giftcodes') + `
  <div class="card"><h3>إنشاء كود هدية</h3><p class="muted">يُستبدل مرة واحدة لكل لاعب.</p>
    <div class="gc-form">
    <label class="gc-field"><span>الكود</span><span class="gc-code-row"><input id="gc-code-input" dir="ltr" placeholder="CODE123" maxlength="16" style="text-transform:uppercase"><button class="btn" onclick="window.__randomGiftCode()">توليد عشوائي</button></span></label>
    <label class="gc-field"><span>نوع المكافأة</span><select id="gc-reward-type"><option value="shards">شظايا</option><option value="gold">ذهب</option><option value="stones">أحجار ظل</option></select></label>
    <label class="gc-field"><span>الكمية</span><input id="gc-amount-input" type="number" min="1" inputmode="numeric" placeholder="مثال: 100"></label>
    <label class="gc-field"><span>مرات الاستخدام (فارغ = بلا حد)</span><input id="gc-maxuses-input" type="number" min="1" inputmode="numeric" placeholder="مثال: 50"></label>
    <label class="gc-field"><span>تاريخ الانتهاء (اختياري)</span><input id="gc-expiry-input" type="date" lang="ar-EG" dir="ltr"></label>
    </div>
    <button class="btn primary" onclick="window.__createGiftCode()">إنشاء الكود</button></div>
  <div class="card"><h3>أكوادك (${codes.length})</h3>${rows}</div>`;
}
window.__randomGiftCode = ()=>{ const el=$('#gc-code-input'); if(el) el.value=randomGiftCode(); };
window.__createGiftCode = async ()=>{
  if(!isOwner()) return;
  if(!sb) return toast('أكواد الهدايا تحتاج السحابة');
  const code=normGiftCode((($('#gc-code-input')||{}).value||''));
  if(code.length<4 || code.length>16) return toast('الكود من 4 إلى 16 حرفاً أو رقماً');
  if((giftCache.codes||[]).some(c=>c.code===code)) return toast('هذا الكود موجود بالفعل');
  const rawType=String((($('#gc-reward-type')||{}).value||'')).trim();
  const rewardType=(rawType==='gold'||rawType==='stones')?rawType:'shards';
  const amount=Math.max(0, Math.round(num((($('#gc-amount-input')||{}).value||''), 0)));
  if(amount<=0) return toast('اكتب كمية المكافأة');
  const maxRaw=String((($('#gc-maxuses-input')||{}).value||'')).trim();
  const maxUses=maxRaw==='' ? null : Math.max(1, Math.round(num(maxRaw, 0)));
  const expRaw=String((($('#gc-expiry-input')||{}).value||'')).trim();
  let expiresAt=null;
  if(expRaw){ const d=new Date(expRaw+'T23:59:59'); if(isNaN(d.getTime())) return toast('تاريخ الانتهاء غير صحيح'); expiresAt=d.toISOString(); }
  try{
    const { error } = await sb.from('gift_codes').insert({ code, reward_type:rewardType, reward_amount:amount, max_uses:maxUses, expires_at:expiresAt, active:true, created_by:(user&&user.id)||null });
    if(error) throw error;
    const { data:back } = await sb.from('gift_codes').select('code').eq('code', code).maybeSingle();
    if(!back) throw new Error('code not saved');
  }catch(e){
    const msg=String((e && e.message)||'');
    if(msg.indexOf('duplicate')>=0 || msg.indexOf('23505')>=0) return toast('هذا الكود موجود بالفعل');
    /* v79 — a stones code cannot be created until the v79 delta widens
       the reward_type check; the table itself is fine in that case, so
       do NOT flag it missing. Shard/gold codes only need the v76 delta. */
    if(rewardType==='stones' && (msg.indexOf('check')>=0 || msg.indexOf('23514')>=0)) return toast('هذا الكود غير متاح حالياً');
    giftCache.tableMissing=true; console.warn('[v83] gift codes table missing — run schema-v76-gift-codes-delta.sql:', e && e.message); renderGiftCodes();
    return toast('تعذّر إنشاء الكود — حاول لاحقاً.');
  }
  logActivity('أنشأت كود هدية «'+code+'» ('+giftRewardText({reward_type:rewardType, reward_amount:amount}, true)+')');
  await loadGiftCodes(); renderGiftCodes(); toast('تم إنشاء الكود «'+code+'»');
};
window.__toggleGiftCode = async (code)=>{
  if(!isOwner() || !sb) return;
  const row=(giftCache.codes||[]).find(c=>c.code===code); if(!row) return;
  try{
    const { data:upd, error } = await sb.from('gift_codes').update({ active:!row.active }).eq('code', code).select('code');
    if(error || !Array.isArray(upd) || upd.length===0) throw error || new Error('no rows');
  }catch(e){ return toast('تعذّر تغيير حالة الكود — حاول لاحقاً'); }
  await loadGiftCodes(); renderGiftCodes(); toast(row.active?'تم إيقاف الكود «'+code+'»':'تم تفعيل الكود «'+code+'»');
};
window.__deleteGiftCode = async (code)=>{
  if(!isOwner() || !sb) return;
  if(!confirm('حذف الكود «'+code+'» نهائياً؟')) return;
  try{
    const { data:del, error } = await sb.from('gift_codes').delete().eq('code', code).select('code');
    if(error || !Array.isArray(del) || del.length===0) throw error || new Error('no rows');
  }catch(e){ return toast('تعذّر حذف الكود — حاول لاحقاً'); }
  await loadGiftCodes(); renderGiftCodes(); toast('تم حذف الكود «'+code+'»');
};
/* ---------- Boot ---------- */
if('serviceWorker' in navigator){
  /* v70 (playtest #3) — the old tab stayed on v68 after a reopen: the
     browser may serve sw.js itself from its HTTP cache for up to 24h,
     so the update check saw no byte change and the old worker kept
     serving the old cache. updateViaCache:'none' forces a fresh
     network fetch of sw.js on every update check, and the worker is
     re-checked every 5 minutes while the game is open (not only on
     load), so a long-open tab picks up a deploy without a reload. */
  window.addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js', { updateViaCache:'none' }).then(reg=>{ reg.update().catch(()=>{}); setInterval(()=>{ try{ reg.update().catch(()=>{}); }catch(e){} }, 5*60*1000); }).catch(()=>{}); });
  /* v40 — auto-reload on update: Mina's phone kept running stale cached
     versions because nothing ever reloaded when a new SW took over.
     Reload once per session when the new worker activates. */
  navigator.serviceWorker.addEventListener('controllerchange', ()=>{ try{ const v='nf-sw-'+(window.__NF_VERSION||'129.50'); if(sessionStorage.getItem(v)) return; sessionStorage.setItem(v,'1'); const wait=async()=>{ if(saveTimer||__saveInFlight>0){ setTimeout(wait,1000); return; } try{ if(state && user && typeof saveCloud==='function') await saveCloud(); }catch(e){} location.reload(); }; setTimeout(wait,300); }catch(e){} }); /* v129.49 version key + never reload mid-save; v129.56 flush pending state before reload (health/XP mismatch) */
}
// Energy regen + in-app notifications while open.
/* v73 — regen is level-aware. The v69 flat 1-per-2-minutes stays for
   level 6+, where the economy needs it: at 1/min an active player
   earned ~9,000 🪙/day from contracts and the whole gold market
   (40,050 🪙) took ~4.5 days — halving the regen halves contract
   income and stretches the gold market to ~9 days. But a level-1
   player has 23 max energy and a contract costs 3–8, so ~4 actions
   emptied the bar and a full refill took 46 minutes — new players got
   bored and left before the game could hook them.
   v129 (audit N2) REVERSED the halving: it made levelling up a
   punishment (daily energy 1,440 -> 720 at L6) — the economy already
   has its sinks (exponential training), and a punished L6 player
   quits. The 60s tick now grants every tick at every level (1/min);
   the "energy full" notification is unchanged. */
setInterval(()=>{ if(!state) return; let changed=false; if(state.energy<state.maxEnergy){ state.energy=Math.min(state.maxEnergy, state.energy+(Math.max(1,Math.round(num(state.level,1)))<=5?2:1)); changed=true; if(state.energy===state.maxEnergy) notify('الطاقة ممتلئة','طاقتك عادت كاملة — عُد للعب!'); } if(state.health<state.maxHealth){ state.health++; changed=true; } /* fix pass 2 — HP regen +1/min, same cadence as energy */ if(changed){ saveSoon(); renderTop(); } }, 60000);
// Timed-contract countdown: updates #contract-timer every second; re-renders
// the contracts screen only when the timer hits 0.
setInterval(()=>{
  const wc=document.querySelector('#war-countdown'); if(wc) wc.textContent=nextFridayCountdown();
  /* v41 — global chat polls every 15s while the Community screen is open. */
  if(currentScreen==='arena' && state && state.arenaTab==='chat' && Date.now()-chatLoadedAt>15000) loadGlobalChat();
  if(!state || !state.activeContract || currentScreen!=='contracts') return;
  const el=document.querySelector('#contract-timer'); if(!el) return;
  const left=Math.max(0, state.activeContract.endsAt-Date.now());
  if(left<=0){ el.textContent='انتهى الوقت!'; if(currentScreen==='contracts' && !document.querySelector('button[onclick="window.__claimContract()"]')) renderContracts(); }
  else el.textContent=Math.ceil(left/1000)+' ثانية';
}, 1000);
/* v129.5 — boot runs behind the splash; the start button appears when
   boot is done and reveals the screen boot already reached. */
/* v129.13 (audit HIGH-2c) — إشارة إقلاع لمراقب index.html: تُضبط هنا في
   نهاية التنفيذ المتزامن الأولي للملف، قبل استدعاء splashBoot() مباشرة
   (حتى يبقى splashBoot() آخر سطر في الـ IIFE كما يفحص الهاشنز) — فإن
   فشل تحليل/تحميل app.js لا تُضبط أبداً فيظهر حارس الإقلاع رسالة إعادة
   التحميل. */
/* v129.47 — global double-tap guard (tester B-H1/F-2): every async
   window.__ handler locks by name+args until it settles; a second tap
   during the await is ignored instead of double-charging/granting.
   Sync handlers get a short same-button click guard. */
(function(){
  Object.keys(window).forEach(k=>{
    if(k.indexOf('__')!==0 || typeof window[k]!=='function') return;
    const orig=window[k];
    window[k]=function(){
      const _money=/^__(buy|sell|claim|topup|vip|pass|quick|trainDuel|enhance|craft|exchange|finish|challenge|collect|donate|flash|merchant)/.test(k); const key=_money?k:k+':'+Array.prototype.map.call(arguments,a=>{ try{return JSON.stringify(a);}catch(e){return String(a);} }).join(','); /* v129.49 F-M7 args-key non-money */
      if(__nfBusy[key]) return;
      __nfBusy[key]=1;
      let r;
      try{ r=orig.apply(this,arguments); }catch(e){ delete __nfBusy[key]; throw e; }
      if(r && typeof r.then==='function') return r.then(v=>{ delete __nfBusy[key]; return v; },e=>{ delete __nfBusy[key]; throw e; });
      setTimeout(()=>{ delete __nfBusy[key]; }, 350);
      return r;
    };
  });
  document.addEventListener('click',e=>{
    const b=e.target && e.target.closest ? e.target.closest('button') : null;
    if(!b || b.disabled) return;
    if(b.dataset.nfTap && Date.now()-Number(b.dataset.nfTap)<600){ e.preventDefault(); e.stopPropagation(); return; }
    b.dataset.nfTap=String(Date.now());
  },true);
})();
window.__nightfallBooted = true;
splashBoot();
})();
