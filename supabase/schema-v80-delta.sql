-- v80 — Hall of Legends succession + real-PvP winner recording.
-- Run AFTER schema-v79-delta.sql (the v79 delta is already done).
-- Safe to run twice. Without it: legend succession calls fail (the RPC
-- does not exist), searcher-lost PvP matches still cannot be recorded
-- (old insert policy), and winner claims find no winner_claimed column.
--
-- WHY:
-- (1) Hall: beating a legend changed NOTHING in hall_of_legends — the
--     winner only got local rewards. كيرلس beat Meno's legend row and
--     the Hall still showed only Meno's name. Now the winner takes the
--     legend's place (server-enforced RPC).
-- (2) PvP: finishPvp runs only on the searcher's client, and the old
--     insert policy required auth.uid() = winner_id — when the searcher
--     LOST, RLS rejected the match row, so the winner's client never
--     learned they won (live: a level-4 player has elo 984 + 1 real
--     loss, NO player has a recorded win, pvp_matches is empty).

-- 1) pvp_matches: record who already claimed, so the live finishPvp
--    path and the boot claim paths can never pay twice. The searcher's
--    client applies its own side in finishPvp and marks it claimed
--    at insert time (winner_claimed = searcher won).
alter table public.pvp_matches add column if not exists winner_claimed boolean default false;

-- 2) Either side may record the match (the searcher is the winner or
--    the loser — one of the two always holds).
drop policy if exists "pvp match insert" on public.pvp_matches;
create policy "pvp match insert" on public.pvp_matches for insert with check (auth.uid() = winner_id or auth.uid() = loser_id);

-- 3) Winner claim: mirror of the existing loser-claim policy.
drop policy if exists "pvp match winner claim" on public.pvp_matches;
create policy "pvp match winner claim" on public.pvp_matches for update using (auth.uid() = winner_id) with check (auth.uid() = winner_id);

-- 4) Legend succession (SECURITY DEFINER, like redeem_gift_code):
--    beat a real player's legend row, become the legend. The RPC
--    verifies the win from the caller's saved snapshot
--    (legendsBeaten['db-<row id>'] = this week's key — written by the
--    game only when the legend challenge was actually won), so a
--    forged/unauthorized call changes nothing. The week key is the
--    client's local Monday; it must be a Monday within the last 7 days
--    (UTC) — the +1 day tolerance covers a player whose local Monday
--    is still Sunday in UTC.
create or replace function public.claim_legend_succession(p_legend_id uuid, p_week_key text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_me uuid := auth.uid();
  v_wk date;
  v_loser public.hall_of_legends%rowtype;
  v_snap jsonb;
  v_beat text;
  v_name text;
  v_avatar text;
begin
  if v_me is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  begin
    v_wk := p_week_key::date;
  exception when others then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end;
  if extract(dow from v_wk) <> 1 then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if v_wk < current_date - interval '7 days' or v_wk > current_date + interval '1 day' then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  select * into v_loser from public.hall_of_legends where id = p_legend_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if v_loser.player_id = v_me then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  select snapshot into v_snap from public.profiles where id = v_me;
  v_beat := v_snap -> 'legendsBeaten' ->> ('db-' || p_legend_id::text);
  if v_beat is null or v_beat <> p_week_key then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  select coalesce(username, '') into v_name from public.profiles where id = v_me;
  v_name := coalesce(nullif(v_name, ''), 'لاعب');
  v_avatar := coalesce(v_snap ->> 'avatar', 'av1');
  -- The winner takes the legend's place. One row per player.
  if exists (select 1 from public.hall_of_legends where player_id = v_me) then
    update public.hall_of_legends
      set season = 742, player_name = v_name, title = 'أسطورة الموسم الحالي',
          achievement = 'هزم الأسطورة ' || v_loser.player_name, avatar = v_avatar
      where player_id = v_me;
  else
    insert into public.hall_of_legends (season, player_id, player_name, title, achievement, avatar)
      values (742, v_me, v_name, 'أسطورة الموسم الحالي', 'هزم الأسطورة ' || v_loser.player_name, v_avatar);
  end if;
  delete from public.hall_of_legends where id = p_legend_id;
  -- The defeated player re-qualifies through the normal enshrine path:
  -- reset their saved-season marker so the next hall load re-enshrines
  -- them if they are still king or hold 1000+ war points.
  update public.profiles
    set snapshot = jsonb_set(coalesce(snapshot, '{}'::jsonb), '{legendSavedSeason}', '0'::jsonb)
    where id = v_loser.player_id;
  return jsonb_build_object('ok', true, 'loser', v_loser.player_name);
end;
$$;

revoke all on function public.claim_legend_succession(uuid, text) from public;
grant execute on function public.claim_legend_succession(uuid, text) to authenticated;

-- 5) Heal stale "current legend" rows (the v70 fire-and-forget heal
--    never landed — Meno's row still says season 1 in the DB): the
--    current legend shows the current season.
update public.hall_of_legends set season = 742 where title = 'أسطورة الموسم الحالي' and season is distinct from 742;
