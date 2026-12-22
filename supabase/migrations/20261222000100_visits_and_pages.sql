-- =====================================================================
-- UManitoba Guesser - better visit counts
--   * A visit now covers all tabs and ends after 30 minutes away (the browser
--     decides; see static/visit.js)
--   * new_visitors: browsers seen for the first time
--   * site_pages: how often each page is opened, per day
-- Still daily totals only: no ids, no IPs, nothing per visitor.
-- track_visit() stays for browsers that still have the old script cached.
-- =====================================================================

alter table private.site_daily
  add column new_visitors integer not null default 0,
  add constraint site_daily_new_nonnegative check (new_visitors >= 0);

create table private.site_pages (
  day    date not null,
  page   text not null,
  views  integer not null default 0,
  primary key (day, page),
  constraint site_pages_nonnegative check (views >= 0)
);
revoke all on table private.site_pages from public, anon, authenticated;

-- Callable by any visitor. Unknown page names are ignored, so nobody can fill the table with junk.
create or replace function public.track_page(p_page text, p_visit boolean, p_new boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'America/Winnipeg')::date;
begin
  if p_page is null or p_page not in ('index', 'play', 'lobby', 'leaderboard', 'calendar', 'account',
                                      'about', 'how-to-play', 'privacy', 'degree') then
    return;
  end if;
  insert into private.site_pages (day, page, views) values (v_day, p_page, 1)
  on conflict (day, page) do update set views = private.site_pages.views + 1;

  if p_visit then
    perform private.bump_counter('visits');
    if p_new then
      update private.site_daily set new_visitors = new_visitors + 1 where day = v_day;
    end if;
  end if;
end;
$$;

revoke all on function public.track_page(text, boolean, boolean) from public;
grant execute on function public.track_page(text, boolean, boolean) to anon, authenticated;
