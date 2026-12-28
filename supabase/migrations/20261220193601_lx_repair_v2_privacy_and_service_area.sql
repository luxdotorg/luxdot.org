-- LX-REPAIR v2: restore server-side service-area checks and isolate public projections.
-- Existing four reports and photos remain intact; no reports are created by this migration.
alter table public.harm_reports add column if not exists public_title text;
alter table public.harm_reports add column if not exists public_location_label text;
alter table public.harm_reports add column if not exists public_latitude double precision;
alter table public.harm_reports add column if not exists public_longitude double precision;
alter table public.harm_report_images add column if not exists public_safe boolean not null default false;

-- Remove anonymous raw-row visibility (including contact details and reporter GPS).
drop policy if exists "harm reports public published read" on public.harm_reports;
drop policy if exists "harm images public approved read" on public.harm_report_images;
revoke all on public.harm_reports,public.harm_report_images,public.harm_report_events,public.harm_admins from anon,authenticated;
grant insert(id,public_code,title,description,categories,risk_level,latitude,longitude,location_accuracy_m,location_captured_at,location_text,reporter_name,reporter_email,reporter_phone,reporter_consent) on public.harm_reports to anon;
grant insert(report_id,phase,private_path,published) on public.harm_report_images to anon;
grant select,update,delete on public.harm_reports to authenticated;
grant select,insert,update,delete on public.harm_report_images,public.harm_report_events to authenticated;
grant select on public.harm_admins to authenticated;
revoke all on public.harm_reports_public from anon,authenticated,public;
alter view public.harm_reports_public set (security_invoker=true);

grant usage on schema private to anon,authenticated;
grant execute on function private.is_in_harm_service_area(double precision,double precision) to anon,authenticated;

create or replace function public.harm_check_location(p_lat double precision,p_lon double precision,p_accuracy double precision,p_captured_at timestamptz)
returns boolean language sql stable security invoker set search_path=pg_catalog,private as $$
 select coalesce(p_lat between -90 and 90 and p_lon between -180 and 180
  and p_accuracy > 0 and p_accuracy <= 500
  and p_captured_at between now()-interval '5 minutes' and now()+interval '1 minute'
  and private.is_in_harm_service_area(p_lat,p_lon),false)
$$;
revoke all on function public.harm_check_location(double precision,double precision,double precision,timestamptz) from public;
grant execute on function public.harm_check_location(double precision,double precision,double precision,timestamptz) to anon,authenticated;
create or replace function public.harm_service_ready()
returns boolean language sql stable security invoker set search_path=pg_catalog,private as $$
 select private.is_in_harm_service_area(51.506,4.862)
$$;
revoke all on function public.harm_service_ready() from public;
grant execute on function public.harm_service_ready() to anon,authenticated;
drop policy if exists "harm reports public insert" on public.harm_reports;
create policy "harm reports public insert" on public.harm_reports for insert to anon with check (
 reporter_consent and status='NEW' and not published
 and public_title is null and public_summary is null and public_location_label is null
 and public_latitude is null and public_longitude is null
 and resolution_summary is null and fixed_at is null
 and public_code ~ '^CHAAM-[0-9]{4}-[A-F0-9]{16}$'
 and char_length(btrim(title)) between 1 and 140
 and char_length(btrim(description)) between 1 and 3000
 and cardinality(categories) between 1 and 7
 and categories <@ array['waste','traffic','road','lighting','nature','accessibility','other']::text[]
 and coalesce(char_length(location_text),0)<=300 and coalesce(char_length(reporter_name),0)<=100
 and coalesce(char_length(reporter_email),0)<=254 and coalesce(char_length(reporter_phone),0)<=50
 and public.harm_check_location(latitude,longitude,location_accuracy_m,location_captured_at)
);

-- Separate tables contain only information deliberately approved for public release.
create table if not exists public.harm_public_cases (
 id uuid primary key references public.harm_reports(id) on delete cascade,
 public_code text not null unique, status text not null, title text not null, summary text not null,
 categories text[] not null default '{}', risk_level text not null,
 location_label text, latitude double precision, longitude double precision,
 resolution_summary text, fixed_at timestamptz, updated_at timestamptz not null default now()
);
create table if not exists public.harm_public_case_images (
 id uuid primary key references public.harm_report_images(id) on delete cascade,
 report_id uuid not null references public.harm_public_cases(id) on delete cascade,
 phase text not null check(phase in ('before','after')), public_path text not null unique
);
create index if not exists harm_public_cases_updated_idx on public.harm_public_cases(updated_at desc);
create index if not exists harm_public_case_images_report_idx on public.harm_public_case_images(report_id);
alter table public.harm_public_cases enable row level security;
alter table public.harm_public_case_images enable row level security;
revoke all on public.harm_public_cases,public.harm_public_case_images from public,anon,authenticated;
grant select on public.harm_public_cases,public.harm_public_case_images to anon,authenticated;
create policy "harm public cases approved select" on public.harm_public_cases for select to anon,authenticated using (true);
create policy "harm public approved image select" on public.harm_public_case_images for select to anon,authenticated using (true);

create or replace function private.sync_harm_public_case() returns trigger
language plpgsql security definer set search_path=pg_catalog,public,private as $$
declare lat double precision; lon double precision;
begin
 if tg_op='DELETE' then delete from public.harm_public_cases where id=old.id; return old; end if;
 if not new.published or new.status in ('NEW','REJECTED') or nullif(btrim(new.public_title),'') is null or nullif(btrim(new.public_summary),'') is null then
  delete from public.harm_public_cases where id=new.id; return new;
 end if;
 -- This is a separate, manually approved hazard location, never reporter GPS.
 if new.public_latitude is not null and new.public_longitude is not null and private.is_in_harm_service_area(new.public_latitude,new.public_longitude) then
  lat=round(new.public_latitude::numeric,3)::double precision;
  lon=round(new.public_longitude::numeric,3)::double precision;
 end if;
 insert into public.harm_public_cases(id,public_code,status,title,summary,categories,risk_level,location_label,latitude,longitude,resolution_summary,fixed_at,updated_at)
 values(new.id,new.public_code,new.status,left(btrim(new.public_title),140),left(btrim(new.public_summary),3000),new.categories,new.risk_level,left(new.public_location_label,300),lat,lon,left(new.resolution_summary,3000),new.fixed_at,now())
 on conflict(id) do update set public_code=excluded.public_code,status=excluded.status,title=excluded.title,summary=excluded.summary,categories=excluded.categories,risk_level=excluded.risk_level,location_label=excluded.location_label,latitude=excluded.latitude,longitude=excluded.longitude,resolution_summary=excluded.resolution_summary,fixed_at=excluded.fixed_at,updated_at=excluded.updated_at;
 delete from public.harm_public_case_images where report_id=new.id;
 insert into public.harm_public_case_images(id,report_id,phase,public_path)
 select id,report_id,phase,public_path from public.harm_report_images where report_id=new.id and published and public_safe and public_path ~ ('^published/' || new.id::text || '/(before|after)-[a-f0-9-]+[.]jpg$');
 return new;
end $$;
revoke all on function private.sync_harm_public_case() from public,anon,authenticated;
drop trigger if exists harm_public_case_sync on public.harm_reports;
create trigger harm_public_case_sync after insert or update or delete on public.harm_reports for each row execute function private.sync_harm_public_case();

create or replace function private.sync_harm_public_image() returns trigger
language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if tg_op='DELETE' then delete from public.harm_public_case_images where id=old.id; return old; end if;
 delete from public.harm_public_case_images where id=new.id;
 if new.published and new.public_safe and new.public_path ~ ('^published/' || new.report_id::text || '/(before|after)-[a-f0-9-]+[.]jpg$') and exists(select 1 from public.harm_public_cases where id=new.report_id) then
  insert into public.harm_public_case_images(id,report_id,phase,public_path) values(new.id,new.report_id,new.phase,new.public_path);
 end if;
 return new;
end $$;
revoke all on function private.sync_harm_public_image() from public,anon,authenticated;
drop trigger if exists harm_public_image_sync on public.harm_report_images;
create trigger harm_public_image_sync after insert or update or delete on public.harm_report_images for each row execute function private.sync_harm_public_image();

-- Images require a recently accepted, unguessable report UUID; no free-form anonymous storage uploads.
create or replace function private.harm_incoming_allowed(p_name text)
returns boolean language sql stable security definer set search_path=pg_catalog,public,storage as $$
 select coalesce(p_name ~ '^incoming/[a-f0-9-]{36}/[a-f0-9-]{36}[.]jpg$' and exists(
  select 1 from public.harm_reports r where r.id::text=split_part(p_name,'/',2) and r.status='NEW'
  and r.created_at between now()-interval '30 minutes' and now()+interval '1 minute'
 ) and (select count(*) from storage.objects where bucket_id='harm-private' and name like ('incoming/'||split_part(p_name,'/',2)||'/%'))<6,false);
$$;
revoke all on function private.harm_incoming_allowed(text) from public,anon,authenticated;
grant execute on function private.harm_incoming_allowed(text) to anon;

create or replace function private.harm_image_register_allowed(p_id uuid,p_path text)
returns boolean language sql stable security definer set search_path=pg_catalog,public,storage as $$
 select coalesce(p_path ~ ('^incoming/'||p_id::text||'/[a-f0-9-]{36}[.]jpg$') and exists(
 select 1 from public.harm_reports where id=p_id and status='NEW' and created_at between now()-interval '30 minutes' and now()+interval '1 minute'
 ) and exists(select 1 from storage.objects where bucket_id='harm-private' and name=p_path)
 and (select count(*) from public.harm_report_images where report_id=p_id and phase='before')<6
 and not exists(select 1 from public.harm_report_images where private_path=p_path),false);
$$;
revoke all on function private.harm_image_register_allowed(uuid,text) from public,anon,authenticated;
grant execute on function private.harm_image_register_allowed(uuid,text) to anon;

drop policy if exists "harm images public insert" on public.harm_report_images;
create policy "harm images public insert" on public.harm_report_images for insert to anon with check(phase='before' and not published and not public_safe and public_path is null and private.harm_image_register_allowed(report_id,private_path));
drop policy if exists "harm images admin insert" on public.harm_report_images;
create policy "harm images admin insert" on public.harm_report_images for insert to authenticated with check(private.is_harm_admin() and not published and not public_safe and public_path is null);

drop policy if exists "harm private anon upload" on storage.objects;
create policy "harm private anon upload" on storage.objects for insert to anon with check(bucket_id='harm-private' and private.harm_incoming_allowed(name));
create policy "harm private admin upload" on storage.objects for insert to authenticated with check(bucket_id='harm-private' and private.is_harm_admin() and (storage.foldername(name))[1]='incoming');
-- The approved-image bucket is now private; short-lived signed URLs only for projected images.
update storage.buckets set public=false where id='harm-public';
create policy "harm approved image read" on storage.objects for select to anon,authenticated using(bucket_id='harm-public' and exists(select 1 from public.harm_public_case_images i where i.public_path=name));
create policy "harm public admin read" on storage.objects for select to authenticated using(bucket_id='harm-public' and private.is_harm_admin());
notify pgrst,'reload schema';