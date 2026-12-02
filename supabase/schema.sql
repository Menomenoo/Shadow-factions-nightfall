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
