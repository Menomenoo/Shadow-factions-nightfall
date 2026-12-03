-- v70 delta — small file, run it in the Supabase SQL editor
-- (Dashboard → SQL Editor → New query → paste → Run), then press the
-- green "Run and enable RLS" button if the dialog appears.
-- Two RLS policy fixes, nothing else:
-- 1) Market buy: buyers can now delete (claim) a listing. Before this,
--    only the seller could delete, so every buy failed with
--    "بِيع هذا العرض بالفعل" on a genuinely active listing.
-- 2) Hall of Legends: a player can update their OWN legend row, so a
--    stale row (Meno, season 1) can be migrated to the current season.
-- No tables are created or dropped here. Safe to run twice.

drop policy if exists "market buy delete" on public.market_listings;
create policy "market buy delete" on public.market_listings for delete using (auth.uid() is not null);

drop policy if exists "hall of legends own update" on public.hall_of_legends;
create policy "hall of legends own update" on public.hall_of_legends for update using (auth.uid() = player_id) with check (auth.uid() = player_id);
