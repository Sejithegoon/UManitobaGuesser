-- Visits, new visitors and page opens (static/visit.js -> track_page)
begin;
select plan(8);
select tests.as_admin();
create function pg_temp.d() returns date language sql as $$ select (now() at time zone 'America/Winnipeg')::date $$;
delete from private.site_daily where day = pg_temp.d();
delete from private.site_pages where day = pg_temp.d();
create temp table v0 as select value as visits from private.site_counters where key = 'visits';

select tests.as_anon();
select lives_ok($$ select public.track_page('index', true, true) $$, 'a visitor can be counted');
select public.track_page('calendar', false, false);
select public.track_page('index', false, false);
select public.track_page('index', true, false);
select public.track_page('evil', true, true);
select public.track_page(null, true, true);
select throws_ok($$ select * from private.site_pages $$, '42501', null, 'visitors cannot read page counts');

select tests.as_admin();
select is((select visits from private.site_daily where day = pg_temp.d()), 2, 'only the start of a visit counts as a visit');
select is((select new_visitors from private.site_daily where day = pg_temp.d()), 1, 'a first-time browser is a new visitor once');
select is((select value from private.site_counters where key = 'visits'), (select visits + 2 from v0), 'the all-time total goes up by the same');
select is((select views from private.site_pages where day = pg_temp.d() and page = 'index'), 3, 'every page open is counted');
select is((select count(*)::int from private.site_pages where day = pg_temp.d()), 2, 'unknown pages are ignored');
select lives_ok($$ select public.track_visit() $$, 'the old counter still works for cached pages');
select * from finish();
rollback;
