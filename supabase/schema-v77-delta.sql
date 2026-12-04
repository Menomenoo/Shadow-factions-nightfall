-- v77 — Clan-war status fixes: war-reward ledger.
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → paste → Run).
-- Safe to run twice. Without it, war-reward ledger entries keep failing
-- silently (the money still moves — only the audit rows are missing).
-- The code fixes (active-war status filter, no-resurrect points, tie
-- refusal) need NO SQL and work as soon as v77 is live.
--
-- WHY: clan_treasury_ledger has no `reason` column, and its kind check only
-- allows ('gold','shards','spend') — the war insert uses kind 'earn' and a
-- reason, so PostgREST rejects the whole batch.
alter table public.clan_treasury_ledger add column if not exists reason text;
alter table public.clan_treasury_ledger drop constraint if exists clan_treasury_ledger_kind_check;
alter table public.clan_treasury_ledger add constraint clan_treasury_ledger_kind_check check (kind in ('gold','shards','spend','earn'));
