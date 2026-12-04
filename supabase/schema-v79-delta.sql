-- v79 — Gift codes: allow 'stones' (أحجار الظل 🪨) as a reward type.
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → paste → Run).
-- Safe to run twice. Without it, the owner CANNOT create a stones code
-- (the insert is rejected by the reward_type check) — shard/gold codes
-- are fully unaffected. A stones code cannot exist before this delta,
-- so redeeming one is impossible until it runs either.
-- The RPC also gains a defense-in-depth guard: a row whose reward_type
-- is not one of the three known types is rejected as not_found.

alter table public.gift_codes drop constraint if exists gift_codes_reward_type_check;
alter table public.gift_codes add constraint gift_codes_reward_type_check check (reward_type in ('shards','gold','stones'));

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
  if v_row.reward_type not in ('shards','gold','stones') then
    return jsonb_build_object('ok', false, 'error', 'not_found');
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
