-- Site usage report (read-only). Run:
--   npx supabase@3.0.0 db query --remote --read-only -f supabase/scripts/stats.sql
-- Returns one JSON object. Counts only: no emails, ids or usernames.
-- Note: guests who haven't played for 30 days are purged with their games,
-- and lobbies are deleted after 2 days, so older detail thins out over time;
-- private.site_counters / site_daily keep the totals.
with
  tz as (select 'America/Winnipeg'::text as z),
  g as (select g.*, (g.started_at at time zone (select z from tz))::date as day,
               extract(hour from g.started_at at time zone (select z from tz))::int as hr,
               u.is_anonymous as guest
          from public.games g join auth.users u on u.id = g.user_id)
select jsonb_build_object(
  'generated_at', now(),
  'all_time', (select jsonb_object_agg(key, value) from private.site_counters),
  'per_day_last_30', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'visits', visits, 'new', new_visitors, 'games', games_played) order by day), '[]')
                        from private.site_daily where day > current_date - 30),
  'pages_last_30', (select jsonb_object_agg(page, n) from (select page, sum(views) n from private.site_pages where day > current_date - 30 group by 1 order by 2 desc) s),
  'accounts', jsonb_build_object(
      'users_total', (select count(*) from auth.users),
      'guests', (select count(*) from auth.users where is_anonymous),
      'registered', (select count(*) from public.profiles where moderation_status = 'active'),
      'um_verified', (select count(*) from public.profiles where is_um_verified),
      'new_users_last_30d', (select count(*) from auth.users where created_at > now() - interval '30 days')),
  'games_in_db', jsonb_build_object(
      'rows', (select count(*) from g),
      'first_started', (select min(started_at) from g),
      'last_started', (select max(started_at) from g),
      'by_status', (select jsonb_object_agg(status, n) from (select status, count(*) n from g group by 1) s),
      'by_mode', (select jsonb_object_agg(mode, n) from (select mode, count(*) n from g group by 1) s),
      'by_difficulty_rounds', (select jsonb_object_agg(k, n) from (select difficulty || '/' || coalesce(rounds_planned::text, 'unlimited') k, count(*) n from g group by 1) s),
      'guest_vs_registered', (select jsonb_build_object('guest', count(*) filter (where guest), 'registered', count(*) filter (where not guest)) from g),
      'distinct_players', (select count(distinct user_id) from g),
      'players_with_2plus_games', (select count(*) from (select user_id from g group by 1 having count(*) >= 2) s),
      'ranked_finished', (select count(*) from g where is_ranked and status = 'finished'),
      'avg_finished_pct', (select round(avg(100.0 * total_score / nullif(rounds_completed * 5000, 0)), 1) from g where status = 'finished'),
      'by_weekday', (select jsonb_object_agg(d, n) from (select to_char(day, 'Dy') d, count(*) n from g group by 1) s),
      'by_hour', (select jsonb_object_agg(hr, n) from (select hr, count(*) n from g group by 1 order by 1) s),
      'by_week', (select jsonb_object_agg(w, n) from (select to_char(date_trunc('week', day), 'YYYY-MM-DD') w, count(*) n from g group by 1 order by 1) s)),
  'rounds', jsonb_build_object(
      'answered', (select count(*) from public.game_rounds where guessed_at is not null),
      'timed_out_pct', (select round(100.0 * count(*) filter (where timed_out) / nullif(count(*), 0), 1) from public.game_rounds where guessed_at is not null),
      'avg_score', (select round(avg(score)) from public.game_rounds where guessed_at is not null and not timed_out),
      'median_distance_m', (select round(percentile_cont(0.5) within group (order by distance_m)::numeric) from public.game_rounds where distance_m is not null),
      -- Location names stay private: hardest/easiest by average score, at least 3 attempts
      'hardest', (select jsonb_agg(x) from (select l.legacy_name n, count(*) tries, round(avg(r.score)) avg from public.game_rounds r join public.locations l on l.id = r.location_id where r.guessed_at is not null group by 1 having count(*) >= 3 order by avg(r.score) limit 5) x),
      'easiest', (select jsonb_agg(x) from (select l.legacy_name n, count(*) tries, round(avg(r.score)) avg from public.game_rounds r join public.locations l on l.id = r.location_id where r.guessed_at is not null group by 1 having count(*) >= 3 order by avg(r.score) desc limit 5) x)),
  'daily_challenge', jsonb_build_object(
      'days_created', (select count(*) from public.daily_challenges),
      'attempts', (select count(*) from g where mode = 'daily'),
      'finished', (select count(*) from g where mode = 'daily' and status = 'finished'),
      'by_day', (select jsonb_object_agg(daily_day, n) from (select daily_day, count(*) n from g where mode = 'daily' group by 1 order by 1) s)),
  'lobbies_last_2_days', jsonb_build_object(
      'lobbies', (select count(*) from public.lobbies),
      'by_status', (select jsonb_object_agg(status, n) from (select status, count(*) n from public.lobbies group by 1) s),
      'by_mode', (select jsonb_object_agg(mode, n) from (select mode, count(*) n from public.lobbies group by 1) s),
      'players', (select count(*) from public.lobby_players))
) as report;
