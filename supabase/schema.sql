-- Shadow Factions: Nightfall — Supabase schema (operator only, run ONCE in the
-- Supabase SQL Editor). Players never see this. The game code reads/writes
-- only the player's own row (RLS: auth.uid() = id).
-- Project: https://ewdfqngdbuvmxyllfbjh.supabase.co

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  faction text,
  level int default 1,
  xp int default 0,
  gold int default 0,
  shards int default 0,
  energy int default 20,
  health int default 100,
  stats jsonb,
  inventory jsonb,
  snapshot jsonb,
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile select" on public.profiles;
create policy "own profile select" on public.profiles for select using (auth.uid() = id);
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- Real PvP matchmaking queue (standalone build). One row per waiting player.
create table if not exists public.pvp_queue (
  player_id uuid primary key references auth.users(id) on delete cascade,
  level int default 1,
  elo int default 1000,
  created_at timestamptz default now()
);
alter table public.pvp_queue enable row level security;
drop policy if exists "pvp queue all" on public.pvp_queue;
create policy "pvp queue all" on public.pvp_queue for all using (auth.uid() = player_id) with check (auth.uid() = player_id);
-- NOTE: for matchmaking, the client also needs to READ other waiting players.
-- If your RLS blocks that, add a second SELECT policy limited to this table,
-- or run matchmaking through a Netlify Function with the service key (server only).
