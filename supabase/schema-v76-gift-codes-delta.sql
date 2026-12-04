-- v76 — Gift codes (أكواد هدايا): owner-created redeemable codes.
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → paste → Run).
-- Safe to run twice. Without it, the redeem box in the top-up store shows
-- an honest "not enabled yet" note and nothing else breaks.
-- Design: players NEVER list codes (no public select on gift_codes) — the
-- only redemption path is the SECURITY DEFINER RPC redeem_gift_code(),
-- which validates server-side and atomically increments uses_count
-- (row lock: FOR UPDATE serializes concurrent redemptions of one code).
-- One redemption per player per code (gift_code_redemptions PK).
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
