-- =====================================================================
-- UManitoba Guesser - per-day site stats
-- The all-time counters (20261106000100) can't show trends, so every bump
-- is now also added to that day's row (Winnipeg time). Still totals only:
-- no ids, no IPs, nothing per visitor. Readable only by the owner (SQL Editor
-- / `supabase db query`); see supabase/scripts/stats.sql.
-- =====================================================================

create table private.site_daily (
  day           date primary key,
  visits        integer not null default 0,
  games_played  integer not null default 0,
  constraint site_daily_nonnegative check (visits >= 0 and games_played >= 0)
);
revoke all on table private.site_daily from public, anon, authenticated;

-- Same as 20261106000100, plus the per-day row
create or replace function private.bump_counter(p_key text, p_by bigint default 1)
returns void language plpgsql set search_path = '' as $$
declare v_day date := (now() at time zone 'America/Winnipeg')::date;
begin
  update private.site_counters set value = value + p_by where key = p_key;
  if p_by > 0 and p_key in ('visits', 'games_played') then
    insert into private.site_daily (day, visits, games_played)
    values (v_day,
            case when p_key = 'visits' then p_by else 0 end,
            case when p_key = 'games_played' then p_by else 0 end)
    on conflict (day) do update
      set visits = private.site_daily.visits + excluded.visits,
          games_played = private.site_daily.games_played + excluded.games_played;
  end if;
end;
$$;

revoke all on function private.bump_counter(text, bigint) from public, anon, authenticated;
