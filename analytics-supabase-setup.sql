-- Analytics tables are isolated from the harm-reporting tables.
create table public.luxdot_analytics_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.luxdot_analytics_admins enable row level security;
revoke all on public.luxdot_analytics_admins from public, anon, authenticated;
grant select on public.luxdot_analytics_admins to authenticated;
create policy analytics_admin_self on public.luxdot_analytics_admins for select to authenticated using ((select auth.uid()) = user_id);

create table public.luxdot_analytics_events (
  event_id uuid primary key,
  session_id uuid not null,
  recorded_at timestamptz not null default now(),
  kind text not null check (kind in ('view','active')),
  path text not null check (length(path)<=100 and path ~ '^/[a-z0-9-]*$' and path !~ '^/(admin|analytics|witness|harm|removing-harm|correction|guardian|player-shell)'),
  country text not null check (country ~ '^[A-Z]{2}$'),
  device text not null check (device in ('mobile','tablet','desktop','unknown')),
  source text not null check (length(source)<=253 and source ~ '^[a-z0-9.-]+$'),
  seconds smallint not null check ((kind='view' and seconds=0) or (kind='active' and seconds between 1 and 30))
);
create index analytics_time_idx on public.luxdot_analytics_events(recorded_at);
create index analytics_session_idx on public.luxdot_analytics_events(session_id,recorded_at);
alter table public.luxdot_analytics_events enable row level security;
revoke all on public.luxdot_analytics_events from public, anon, authenticated;
grant insert(event_id,session_id,kind,path,country,device,source,seconds) on public.luxdot_analytics_events to anon;
grant select on public.luxdot_analytics_events to authenticated;
create policy analytics_write_only on public.luxdot_analytics_events for insert to anon with check (true);
create policy analytics_admin_read on public.luxdot_analytics_events for select to authenticated using (exists(select 1 from public.luxdot_analytics_admins where user_id=(select auth.uid())));
create or replace function public.luxdot_analytics_summary(days integer default 7)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare start_at timestamptz := now() - make_interval(days => least(30,greatest(1,days))); result jsonb;
begin
 if not exists(select 1 from public.luxdot_analytics_admins where user_id=(select auth.uid())) then raise exception 'Analytics admin access required' using errcode='42501'; end if;
 with e as (select * from public.luxdot_analytics_events where recorded_at >= start_at),
 sessions as (select session_id, sum(seconds) as duration, count(*) filter(where kind='view') as views from e group by session_id)
 select jsonb_build_object(
 'visits',(select count(*) from sessions),
 'views',(select count(*) from e where kind='view'),
 'active_now',(select count(distinct session_id) from e where recorded_at >= now()-interval '2 minutes'),
 'average_seconds',(select round(avg(duration)::numeric) from sessions),
 'days',coalesce((select jsonb_agg(to_jsonb(d) order by d.day) from (select (recorded_at at time zone 'Europe/Amsterdam')::date as day,count(*) filter(where kind='view') as views,count(distinct session_id) as visits from e group by 1) d),'[]'::jsonb),
 'countries',coalesce((select jsonb_agg(to_jsonb(d)) from (select country as label,count(distinct session_id) as count from e group by 1 order by 2 desc limit 25) d),'[]'::jsonb),
 'pages',coalesce((select jsonb_agg(to_jsonb(d)) from (select path as label,count(*) as count from e where kind='view' group by 1 order by 2 desc limit 25) d),'[]'::jsonb),
 'devices',coalesce((select jsonb_agg(to_jsonb(d)) from (select device as label,count(distinct session_id) as count from e group by 1 order by 2 desc) d),'[]'::jsonb),
 'sources',coalesce((select jsonb_agg(to_jsonb(d)) from (select source as label,count(distinct session_id) as count from e group by 1 order by 2 desc limit 25) d),'[]'::jsonb)
 ) into result;
 return result;
end $$;
revoke all on function public.luxdot_analytics_summary(integer) from public, anon;
grant execute on function public.luxdot_analytics_summary(integer) to authenticated;

create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('luxdot-analytics-retention','23 3 * * *',$$delete from public.luxdot_analytics_events where recorded_at < now() - interval '30 days'$$);
