-- v71 — founder reward (first 100 players: title «مؤسس» + 100 blood shards).
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → paste → Run).
-- Safe to run twice. Without it, the in-game founder check cannot claim a
-- slot (the RPC does not exist yet) and no new player gets the reward —
-- the check simply retries silently on the next login.
-- Why an RPC: the profiles table has no created_at column, and its RLS
-- select policy only lets a player read their OWN row, so client-side
-- counting of the first 100 is impossible. This SECURITY DEFINER function
-- is the atomic counter: exactly 100 slots, race-safe.

create table if not exists public.founder_slots (
  id int primary key,
  taken int not null default 0
);
alter table public.founder_slots enable row level security;
-- No policies on purpose: clients cannot read or write this table
-- directly; only the function below (security definer) touches it.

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
