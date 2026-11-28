-- Per-day site stats: every counter bump also lands in today's row
begin;
select plan(4);

select tests.as_admin();
create temp table u as select tests.create_user(null, true) as id;
grant select on u to anon, authenticated;
create temp table d0 as
select coalesce((select visits from private.site_daily where day = (now() at time zone 'America/Winnipeg')::date), 0) as visits,
       coalesce((select games_played from private.site_daily where day = (now() at time zone 'America/Winnipeg')::date), 0) as games;

select tests.as_anon();
select public.track_visit();
select public.track_visit();
select tests.as_admin();
select is((select visits from private.site_daily where day = (now() at time zone 'America/Winnipeg')::date), (select visits + 2 from d0),
          'each visit is added to today''s row');

select private.bump_counter('games_played', 3);
select is((select games_played from private.site_daily where day = (now() at time zone 'America/Winnipeg')::date), (select games + 3 from d0),
          'games played (e.g. a finished lobby) are added to today''s row');

select tests.as_anon();
select throws_ok($$ select * from private.site_daily $$, '42501', null, 'visitors cannot read the per-day stats');
select tests.as_user((select id from u), true);
select throws_ok($$ select * from private.site_daily $$, '42501', null, 'players cannot read the per-day stats');

select * from finish();
rollback;
