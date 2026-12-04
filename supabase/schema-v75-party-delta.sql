-- v75 — Party Rooms (غرف جماعية): async co-op dungeon rooms.
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → paste → Run).
-- Safe to run twice. Without it, the party rooms feature shows an honest
-- "not enabled yet" note and nothing else breaks — the rest of the game
-- keeps working. Run it BEFORE opening v75, or the rooms list stays empty.
-- Design: rooms belong to today (day = local YYYY-MM-DD) and close at
-- midnight; monster HP is shared (party_hits sums server-side, like the
-- raid boss); rewards split by damage share and are claimed once per
-- player per room (party_claims PK blocks a second claim).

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
