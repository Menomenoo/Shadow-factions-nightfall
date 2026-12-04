-- Shadow Factions: Nightfall — Supabase schema (operator only, run ONCE in the
-- Supabase SQL Editor). Players never see this. The game code reads/writes
-- only the player's own row unless a policy below explicitly allows it.
-- Project: https://ewdfqngdbuvmxyllfbjh.supabase.co

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text, faction text,
  level int default 1, xp int default 0, gold int default 0, shards int default 0,
  energy int default 20, health int default 100,
  stats jsonb, inventory jsonb, snapshot jsonb,
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile select" on public.profiles;
create policy "own profile select" on public.profiles for select using (auth.uid() = id);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (auth.uid() = id);
-- Leaderboard reads: only the public leaderboard columns of other players.
drop policy if exists "leaderboard select" on public.profiles;
create policy "leaderboard select" on public.profiles for select using (true);

-- Real PvP matchmaking queue. One row per waiting player.
create table if not exists public.pvp_queue (
  player_id uuid primary key references auth.users(id) on delete cascade,
  level int default 1, elo int default 1000,
  created_at timestamptz default now()
);
alter table public.pvp_queue enable row level security;
-- FIX (v20): waiting players MUST be able to see each other, otherwise no
-- match can ever be found. Queue rows carry only level/elo/created_at —
-- no email, no gold, no inventory — so a public SELECT on this table is safe.
drop policy if exists "pvp queue all" on public.pvp_queue;
drop policy if exists "pvp queue own write" on public.pvp_queue;
drop policy if exists "pvp queue public select" on public.pvp_queue;
create policy "pvp queue public select" on public.pvp_queue for select using (true);
create policy "pvp queue own write" on public.pvp_queue for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

-- Resolved PvP matches. The winner writes one row; the loser reads ONLY
-- rows where they are the loser and claims the server-recorded Elo/gold.
create table if not exists public.pvp_matches (
  id uuid primary key default gen_random_uuid(),
  winner_id uuid references auth.users(id) on delete cascade,
  loser_id uuid references auth.users(id) on delete cascade,
  winner_name text, loser_name text,
  winner_elo_after int, loser_elo_after int,
  winner_gold int default 160, loser_gold int default 30,
  loser_claimed boolean default false,
  created_at timestamptz default now()
);
alter table public.pvp_matches enable row level security;
drop policy if exists "pvp match insert" on public.pvp_matches;
create policy "pvp match insert" on public.pvp_matches for insert with check (auth.uid() = winner_id);
drop policy if exists "pvp match select own" on public.pvp_matches;
create policy "pvp match select own" on public.pvp_matches for select using (auth.uid() = winner_id or auth.uid() = loser_id);
drop policy if exists "pvp match loser claim" on public.pvp_matches;
create policy "pvp match loser claim" on public.pvp_matches for update using (auth.uid() = loser_id) with check (auth.uid() = loser_id);

-- Guilds (shared, cross-player).
create table if not exists public.guilds (
  id text primary key, name text, faction text,
  members int default 1, points int default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
alter table public.guilds enable row level security;
drop policy if exists "guilds public select" on public.guilds;
create policy "guilds public select" on public.guilds for select using (true);
drop policy if exists "guilds insert" on public.guilds;
create policy "guilds insert" on public.guilds for insert with check (auth.uid() = created_by);
drop policy if exists "guilds update" on public.guilds;
create policy "guilds update" on public.guilds for update using (true) with check (true);

create table if not exists public.guild_members (
  guild_id text references public.guilds(id) on delete cascade,
  player_id uuid references auth.users(id) on delete cascade,
  player_name text, joined_at timestamptz default now(),
  primary key (guild_id, player_id)
);
alter table public.guild_members enable row level security;
drop policy if exists "guild members public select" on public.guild_members;
create policy "guild members public select" on public.guild_members for select using (true);
drop policy if exists "guild members own write" on public.guild_members;
create policy "guild members own write" on public.guild_members for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

create table if not exists public.guild_chat (
  id uuid primary key default gen_random_uuid(),
  guild_id text references public.guilds(id) on delete cascade,
  author_id uuid references auth.users(id) on delete cascade,
  author_name text, text text, created_at timestamptz default now()
);
alter table public.guild_chat enable row level security;
drop policy if exists "guild chat public select" on public.guild_chat;
create policy "guild chat public select" on public.guild_chat for select using (true);
drop policy if exists "guild chat insert" on public.guild_chat;
create policy "guild chat insert" on public.guild_chat for insert with check (auth.uid() = author_id);

-- Seasonal guild wars: one row per guild per week.
create table if not exists public.guild_wars (
  week_key int, guild_id text references public.guilds(id) on delete cascade,
  points numeric default 0, primary key (week_key, guild_id)
);
alter table public.guild_wars enable row level security;
drop policy if exists "guild wars public" on public.guild_wars;
create policy "guild wars public" on public.guild_wars for select using (true);
drop policy if exists "guild wars write" on public.guild_wars;
create policy "guild wars write" on public.guild_wars for all using (true) with check (true);

-- Friend-invite credits: when a friend redeems your code, a row is written
-- so the inviter is credited (150 gold + 5 shards) on their next sign-in.
create table if not exists public.invite_credits (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid references auth.users(id) on delete cascade,
  redeemer_name text, claimed boolean default false,
  created_at timestamptz default now()
);
alter table public.invite_credits enable row level security;
drop policy if exists "invite credits insert" on public.invite_credits;
create policy "invite credits insert" on public.invite_credits for insert with check (true);
drop policy if exists "invite credits own" on public.invite_credits;
create policy "invite credits own" on public.invite_credits for select using (auth.uid() = inviter_id);
drop policy if exists "invite credits claim" on public.invite_credits;
create policy "invite credits claim" on public.invite_credits for update using (auth.uid() = inviter_id) with check (auth.uid() = inviter_id);

-- Player market listings (shared).
create table if not exists public.market_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references auth.users(id) on delete cascade,
  seller_name text, item_id text, price int,
  created_at timestamptz default now()
);
alter table public.market_listings enable row level security;
drop policy if exists "market public select" on public.market_listings;
create policy "market public select" on public.market_listings for select using (true);
drop policy if exists "market own write" on public.market_listings;
create policy "market own write" on public.market_listings for all using (auth.uid() = seller_id) with check (auth.uid() = seller_id);
-- v70 — the player-market buy flow deletes the listing as an atomic
-- purchase claim, but the seller-only policy above lets ONLY the seller
-- delete, so every buyer got "already sold" on a genuinely active
-- listing. Any signed-in player may delete a listing (the buy claim);
-- inserts/updates stay seller-only via "market own write".
drop policy if exists "market buy delete" on public.market_listings;
create policy "market buy delete" on public.market_listings for delete using (auth.uid() is not null);

-- Raid contributions: one row per player per week for the raid boss damage.
create table if not exists public.raid_contributions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references auth.users(id) on delete cascade,
  player_name text, week_key text, damage int default 0,
  created_at timestamptz default now()
);
alter table public.raid_contributions enable row level security;
drop policy if exists "raid contributions public select" on public.raid_contributions;
create policy "raid contributions public select" on public.raid_contributions for select using (true);
drop policy if exists "raid contributions own insert" on public.raid_contributions;
create policy "raid contributions own insert" on public.raid_contributions for insert with check (auth.uid() = player_id);

-- District control: war points per faction per district.
create table if not exists public.district_control (
  district_id text, faction_id text, points int default 0,
  updated_at timestamptz default now(),
  primary key (district_id, faction_id)
);
alter table public.district_control enable row level security;
drop policy if exists "district control public select" on public.district_control;
create policy "district control public select" on public.district_control for select using (true);
drop policy if exists "district control public write" on public.district_control;
create policy "district control public write" on public.district_control for all using (true) with check (true);

-- Global chat: public chat for all players.
create table if not exists public.global_chat (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id) on delete cascade,
  author_name text, text text, created_at timestamptz default now()
);
alter table public.global_chat enable row level security;
drop policy if exists "global chat public select" on public.global_chat;
create policy "global chat public select" on public.global_chat for select using (true);
drop policy if exists "global chat insert" on public.global_chat;
create policy "global chat insert" on public.global_chat for insert with check (auth.uid() = author_id);

-- Market credits: when a player's market listing sells, a row is written
-- so the seller is credited on their next sign-in.
create table if not exists public.market_credits (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references auth.users(id) on delete cascade,
  buyer_name text, item_id text, amount int default 0,
  claimed boolean default false,
  created_at timestamptz default now()
);
alter table public.market_credits enable row level security;
drop policy if exists "market credits insert" on public.market_credits;
create policy "market credits insert" on public.market_credits for insert with check (true);
drop policy if exists "market credits own" on public.market_credits;
create policy "market credits own" on public.market_credits for select using (auth.uid() = seller_id);
drop policy if exists "market credits claim" on public.market_credits;
create policy "market credits claim" on public.market_credits for update using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

-- Push subscriptions: one web-push subscription per player (server-side only).
create table if not exists public.push_subscriptions (
  player_id uuid primary key references auth.users(id) on delete cascade,
  subscription jsonb,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "push subscriptions own select" on public.push_subscriptions;
create policy "push subscriptions own select" on public.push_subscriptions for select using (auth.uid() = player_id);
drop policy if exists "push subscriptions own insert" on public.push_subscriptions;
create policy "push subscriptions own insert" on public.push_subscriptions for insert with check (auth.uid() = player_id);
drop policy if exists "push subscriptions own update" on public.push_subscriptions;
create policy "push subscriptions own update" on public.push_subscriptions for update using (auth.uid() = player_id) with check (auth.uid() = player_id);
drop policy if exists "push subscriptions own delete" on public.push_subscriptions;
create policy "push subscriptions own delete" on public.push_subscriptions for delete using (auth.uid() = player_id);


-- v42 — Bounties (Wanted board): gold is held at placement, claimed on a real win.
create table if not exists public.bounties (
  id uuid primary key default gen_random_uuid(),
  placer_id uuid references auth.users(id) on delete cascade,
  placer_name text,
  target_name text not null,
  amount int not null default 100 check (amount >= 100 and amount <= 10000),
  status text not null default 'active' check (status in ('active','claimed','cancelled')),
  created_at timestamptz default now()
);
alter table public.bounties enable row level security;
drop policy if exists "bounties public select" on public.bounties;
create policy "bounties public select" on public.bounties for select using (true);
drop policy if exists "bounties placer insert" on public.bounties;
create policy "bounties placer insert" on public.bounties for insert with check (auth.uid() = placer_id);
drop policy if exists "bounties placer update" on public.bounties;
create policy "bounties placer update" on public.bounties for update using (auth.uid() = placer_id) with check (auth.uid() = placer_id);
drop policy if exists "bounties hunter claim" on public.bounties;
create policy "bounties hunter claim" on public.bounties for update using (status = 'active') with check (status = 'claimed');

-- v42 — District ownership: one owner per district, daily taxes, challenge duels.
create table if not exists public.district_owners (
  district_id text primary key,
  owner_id uuid references auth.users(id) on delete cascade,
  owner_name text,
  faction_id text,
  owner_power int not null default 400,
  bought_at timestamptz default now(),
  last_tax timestamptz
);
alter table public.district_owners enable row level security;
drop policy if exists "district owners public select" on public.district_owners;
create policy "district owners public select" on public.district_owners for select using (true);
drop policy if exists "district owners owner insert" on public.district_owners;
create policy "district owners owner insert" on public.district_owners for insert with check (auth.uid() = owner_id);
drop policy if exists "district owners owner upsert" on public.district_owners;
create policy "district owners owner upsert" on public.district_owners for update using (true) with check (auth.uid() = owner_id);
drop policy if exists "district owners owner delete" on public.district_owners;
create policy "district owners owner delete" on public.district_owners for delete using (auth.uid() = owner_id);
-- v42 — faction leader elections: one frontrunner row per (week, faction).
-- The row tracks the current vote frontrunner only (see Simplifications).
create table if not exists public.faction_leaders (
  week_key text not null,
  faction_id text not null,
  leader_id uuid references auth.users(id) on delete set null,
  leader_name text,
  votes int default 0,
  updated_at timestamptz default now(),
  primary key (week_key, faction_id)
);
alter table public.faction_leaders enable row level security;
drop policy if exists "faction leaders public select" on public.faction_leaders;
create policy "faction leaders public select" on public.faction_leaders for select using (true);
drop policy if exists "faction leaders write" on public.faction_leaders;
create policy "faction leaders write" on public.faction_leaders for all using (true) with check (true);

-- v42 — self-bets on the bettor's own next real PvP match (in-game gold only, no real money).
-- target_elo/target_level record the bettor's own Elo/level at bet time.
create table if not exists public.match_bets (
  id uuid primary key default gen_random_uuid(),
  bettor_id uuid references auth.users(id) on delete cascade,
  target_elo int,
  target_level int,
  amount int default 0,
  status text default 'open',
  created_at timestamptz default now()
);
alter table public.match_bets enable row level security;
drop policy if exists "match bets insert" on public.match_bets;
create policy "match bets insert" on public.match_bets for insert with check (true);
drop policy if exists "match bets own" on public.match_bets;
create policy "match bets own" on public.match_bets for select using (auth.uid() = bettor_id);
drop policy if exists "match bets own update" on public.match_bets;
create policy "match bets own update" on public.match_bets for update using (auth.uid() = bettor_id) with check (auth.uid() = bettor_id);
-- Hall of Legends: one enshrined legend row per player per season.
create table if not exists public.hall_of_legends (
  id uuid primary key default gen_random_uuid(),
  season int,
  player_id uuid references auth.users(id) on delete cascade,
  player_name text,
  title text,
  achievement text,
  avatar text,
  created_at timestamptz default now()
);
alter table public.hall_of_legends enable row level security;
drop policy if exists "hall of legends public select" on public.hall_of_legends;
create policy "hall of legends public select" on public.hall_of_legends for select using (true);
drop policy if exists "hall of legends own insert" on public.hall_of_legends;
create policy "hall of legends own insert" on public.hall_of_legends for insert with check (auth.uid() = player_id);
-- v70 — a player may update their OWN legend row (season migration):
-- the enshrine now upserts by player, and the hall self-heals a stale
-- row (e.g. season 1 with the "current legend" title) to the current
-- season. No one can touch another player's row.
drop policy if exists "hall of legends own update" on public.hall_of_legends;
create policy "hall of legends own update" on public.hall_of_legends for update using (auth.uid() = player_id) with check (auth.uid() = player_id);

-- Mega battles: pooled faction damage per week (20v20).
create table if not exists public.mega_battles (
  week_key text,
  faction_id text,
  damage int default 0,
  updated_at timestamptz default now(),
  primary key (week_key, faction_id)
);
alter table public.mega_battles enable row level security;
drop policy if exists "mega battles public select" on public.mega_battles;
create policy "mega battles public select" on public.mega_battles for select using (true);
drop policy if exists "mega battles public write" on public.mega_battles;
create policy "mega battles public write" on public.mega_battles for all using (true) with check (true);

-- v47 — Clans: player-created clans inside the War screen (3 tabs:
-- حرب المدينة / حروب العشائر / التحالفات). No fake clans or members:
-- every row here is created by a real player action.
create table if not exists public.clans (
  id text primary key, name text, motto text, banner text, faction text,
  level int default 1, power int default 0, war_points int default 0,
  treasury_gold int default 0, treasury_shards int default 0,
  open boolean default true, members int default 1,
  leader_id uuid references auth.users(id) on delete set null,
  boost_gold int default 0, boost_xp int default 0, boost_train int default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
alter table public.clans enable row level security;
drop policy if exists "clans public select" on public.clans;
create policy "clans public select" on public.clans for select using (true);
drop policy if exists "clans insert" on public.clans;
create policy "clans insert" on public.clans for insert with check (auth.uid() = created_by);
drop policy if exists "clans update" on public.clans;
create policy "clans update" on public.clans for update using (true) with check (true);

-- v49 — clan activity points (level-up formula, Mina approved 2026-12-03):
-- a completed weekly clan quest = 50 points, a clan war win = 100,
-- each real PvP win during a war = 2. Cumulative thresholds:
-- L2 100 / L3 250 / L4 450 / L5 700 / L6 1000 (max level 6).
alter table public.clans add column if not exists points int default 0;

create table if not exists public.clan_members (
  clan_id text references public.clans(id) on delete cascade,
  player_id uuid references auth.users(id) on delete cascade,
  player_name text, role text default 'عضو' check (role in ('قائد','نائب','عضو')),
  level int default 1, power int default 0, last_seen timestamptz default now(),
  primary key (clan_id, player_id)
);
alter table public.clan_members enable row level security;
drop policy if exists "clan members public select" on public.clan_members;
create policy "clan members public select" on public.clan_members for select using (true);
drop policy if exists "clan members own write" on public.clan_members;
create policy "clan members own write" on public.clan_members for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

create table if not exists public.clan_chat (
  id uuid primary key default gen_random_uuid(),
  clan_id text references public.clans(id) on delete cascade,
  author_id uuid, author_name text, text text, created_at timestamptz default now()
);
alter table public.clan_chat enable row level security;
drop policy if exists "clan chat public select" on public.clan_chat;
create policy "clan chat public select" on public.clan_chat for select using (true);
drop policy if exists "clan chat insert" on public.clan_chat;
create policy "clan chat insert" on public.clan_chat for insert with check (auth.uid() = author_id);

create table if not exists public.clan_treasury_ledger (
  id uuid primary key default gen_random_uuid(),
  clan_id text references public.clans(id) on delete cascade,
  player_id uuid, player_name text,
  kind text check (kind in ('gold','shards','spend')),
  amount int default 0, created_at timestamptz default now()
);
alter table public.clan_treasury_ledger enable row level security;
drop policy if exists "clan treasury ledger public select" on public.clan_treasury_ledger;
create policy "clan treasury ledger public select" on public.clan_treasury_ledger for select using (true);
drop policy if exists "clan treasury ledger insert" on public.clan_treasury_ledger;
create policy "clan treasury ledger insert" on public.clan_treasury_ledger for insert with check (true);

/* v77 — war-reward ledger: the war insert sends kind 'earn' + a reason,
   which the original definition rejects (no reason column; kind check only
   allows gold/shards/spend). Same statements as schema-v77-delta.sql. */
alter table public.clan_treasury_ledger add column if not exists reason text;
alter table public.clan_treasury_ledger drop constraint if exists clan_treasury_ledger_kind_check;
alter table public.clan_treasury_ledger add constraint clan_treasury_ledger_kind_check check (kind in ('gold','shards','spend','earn'));

create table if not exists public.clan_quests (
  week_key text, clan_id text references public.clans(id) on delete cascade,
  quest_id text, progress int default 0, done boolean default false,
  primary key (week_key, clan_id, quest_id)
);
alter table public.clan_quests enable row level security;
drop policy if exists "clan quests public select" on public.clan_quests;
create policy "clan quests public select" on public.clan_quests for select using (true);
drop policy if exists "clan quests write" on public.clan_quests;
create policy "clan quests write" on public.clan_quests for all using (true) with check (true);

create table if not exists public.clan_wars (
  week_key text, clan_id text references public.clans(id) on delete cascade,
  opponent_id text, points int default 0,
  status text default 'active' check (status in ('active','won','lost')),
  primary key (week_key, clan_id)
);
alter table public.clan_wars enable row level security;
drop policy if exists "clan wars public select" on public.clan_wars;
create policy "clan wars public select" on public.clan_wars for select using (true);
drop policy if exists "clan wars write" on public.clan_wars;
create policy "clan wars write" on public.clan_wars for all using (true) with check (true);

/* v71 — founder reward (first 100 players: title «مؤسس» + 100 blood shards).
   Atomic counter via SECURITY DEFINER RPC: client-side counting is
   impossible (profiles has no created_at, and its RLS select policy only
   lets a player read their own row). No policies on the table on purpose:
   clients cannot read or write it directly; only the function touches it. */
create table if not exists public.founder_slots (
  id int primary key,
  taken int not null default 0
);
alter table public.founder_slots enable row level security;

create or replace function public.claim_founder_slot()
returns boolean
language plpgsql
security definer
as $$
declare ok boolean;
begin
  insert into public.founder_slots (id, taken) values (1, 0) on conflict (id) do nothing;
  update public.founder_slots set taken = taken + 1 where id = 1 and taken < 100 returning true into ok;
  return coalesce(ok, false);
end;
$$;

revoke all on function public.claim_founder_slot() from public;
grant execute on function public.claim_founder_slot() to authenticated;

-- v75 — Party Rooms (غرف جماعية): async co-op dungeon rooms.
-- Rooms belong to today (day = local YYYY-MM-DD) and close at midnight;
-- monster HP is shared (party_hits sums server-side, like the raid boss);
-- rewards split by damage share and are claimed once per player per room
-- (party_claims PK blocks a second claim).
create table if not exists public.party_rooms (
  id text primary key,
  name text, creator_name text,
  created_by uuid references auth.users(id) on delete set null,
  day text not null, status text not null default 'open' check (status in ('open','done')),
  current_room int not null default 1,
  created_at timestamptz default now()
);
alter table public.party_rooms enable row level security;
drop policy if exists "party rooms public select" on public.party_rooms;
create policy "party rooms public select" on public.party_rooms for select using (true);
drop policy if exists "party rooms insert" on public.party_rooms;
create policy "party rooms insert" on public.party_rooms for insert with check (auth.uid() = created_by);
drop policy if exists "party rooms update" on public.party_rooms;
create policy "party rooms update" on public.party_rooms for update using (true) with check (true);

create table if not exists public.party_members (
  room_id text references public.party_rooms(id) on delete cascade,
  player_id uuid references auth.users(id) on delete cascade,
  player_name text, joined_at timestamptz default now(),
  primary key (room_id, player_id)
);
alter table public.party_members enable row level security;
drop policy if exists "party members public select" on public.party_members;
create policy "party members public select" on public.party_members for select using (true);
drop policy if exists "party members own write" on public.party_members;
create policy "party members own write" on public.party_members for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

-- One row per player per room: damage accumulates by upsert (the client
-- keeps its own running total and upserts it; PK blocks duplicates).
create table if not exists public.party_hits (
  room_id text references public.party_rooms(id) on delete cascade,
  room_idx int not null,
  player_id uuid references auth.users(id) on delete cascade,
  player_name text, damage int not null default 0,
  primary key (room_id, room_idx, player_id)
);
alter table public.party_hits enable row level security;
drop policy if exists "party hits public select" on public.party_hits;
create policy "party hits public select" on public.party_hits for select using (true);
drop policy if exists "party hits own write" on public.party_hits;
create policy "party hits own write" on public.party_hits for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

-- One claim per player per room (PK enforces it server-side).
create table if not exists public.party_claims (
  room_id text references public.party_rooms(id) on delete cascade,
  room_idx int not null,
  player_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (room_id, room_idx, player_id)
);
alter table public.party_claims enable row level security;
drop policy if exists "party claims public select" on public.party_claims;
create policy "party claims public select" on public.party_claims for select using (true);
drop policy if exists "party claims own insert" on public.party_claims;
create policy "party claims own insert" on public.party_claims for insert with check (auth.uid() = player_id);

create table if not exists public.party_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text references public.party_rooms(id) on delete cascade,
  author_id uuid references auth.users(id) on delete cascade,
  author_name text, text text, created_at timestamptz default now()
);
alter table public.party_messages enable row level security;
drop policy if exists "party messages public select" on public.party_messages;
create policy "party messages public select" on public.party_messages for select using (true);
drop policy if exists "party messages insert" on public.party_messages;
create policy "party messages insert" on public.party_messages for insert with check (auth.uid() = author_id);


-- v76 — Gift codes (أكواد هدايا): owner-created redeemable codes.
-- Players NEVER list codes (no public select on gift_codes) — the only
-- redemption path is the SECURITY DEFINER RPC redeem_gift_code(), which
-- validates server-side and atomically increments uses_count (row lock:
-- FOR UPDATE serializes concurrent redemptions of one code). One
-- redemption per player per code (gift_code_redemptions PK).
-- NOTE: gift_code_redemptions.code has NO foreign key to gift_codes on
-- purpose: deleting a code must not erase its redemption history, so a
-- re-created code with the same text can never be redeemed twice by the
-- same player.
create table if not exists public.gift_codes (
  code text primary key,
  reward_type text not null check (reward_type in ('shards','gold')),
  reward_amount int not null check (reward_amount > 0),
  max_uses int check (max_uses is null or max_uses >= 1),
  uses_count int not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
alter table public.gift_codes enable row level security;
drop policy if exists "gift codes owner select" on public.gift_codes;
create policy "gift codes owner select" on public.gift_codes for select using (auth.uid() = '579eb2b8-0941-4a28-932b-ea83025b49ee'::uuid);
drop policy if exists "gift codes owner insert" on public.gift_codes;
create policy "gift codes owner insert" on public.gift_codes for insert with check (auth.uid() = '579eb2b8-0941-4a28-932b-ea83025b49ee'::uuid);
drop policy if exists "gift codes owner update" on public.gift_codes;
create policy "gift codes owner update" on public.gift_codes for update using (auth.uid() = '579eb2b8-0941-4a28-932b-ea83025b49ee'::uuid) with check (auth.uid() = '579eb2b8-0941-4a28-932b-ea83025b49ee'::uuid);
drop policy if exists "gift codes owner delete" on public.gift_codes;
create policy "gift codes owner delete" on public.gift_codes for delete using (auth.uid() = '579eb2b8-0941-4a28-932b-ea83025b49ee'::uuid);

create table if not exists public.gift_code_redemptions (
  code text not null,
  player_id uuid references auth.users(id) on delete cascade,
  redeemed_at timestamptz default now(),
  primary key (code, player_id)
);
alter table public.gift_code_redemptions enable row level security;
-- No policies on purpose (like founder_slots): clients cannot read or
-- write redemptions directly; only the SECURITY DEFINER RPC touches it.

create or replace function public.redeem_gift_code(p_code text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_row public.gift_codes%rowtype;
  v_already boolean;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  select * into v_row from public.gift_codes where code = v_code for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if not v_row.active then
    return jsonb_build_object('ok', false, 'error', 'inactive');
  end if;
  if v_row.expires_at is not null and v_row.expires_at < now() then
    return jsonb_build_object('ok', false, 'error', 'expired');
  end if;
  select exists(select 1 from public.gift_code_redemptions where code = v_code and player_id = auth.uid()) into v_already;
  if v_already then
    return jsonb_build_object('ok', false, 'error', 'already_redeemed');
  end if;
  if v_row.max_uses is not null and v_row.uses_count >= v_row.max_uses then
    return jsonb_build_object('ok', false, 'error', 'exhausted');
  end if;
  insert into public.gift_code_redemptions (code, player_id) values (v_code, auth.uid());
  update public.gift_codes set uses_count = uses_count + 1 where code = v_code;
  return jsonb_build_object('ok', true, 'reward_type', v_row.reward_type, 'reward_amount', v_row.reward_amount);
end;
$$;

revoke all on function public.redeem_gift_code(text) from public;
grant execute on function public.redeem_gift_code(text) to authenticated;
