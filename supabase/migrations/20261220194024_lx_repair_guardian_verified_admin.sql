-- Authorized by LuxDot owner: verified guardian@luxdot.org is the sole initial admin.
create or replace function private.sync_harm_guardian_admin()
returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if lower(coalesce(new.email,''))='guardian@luxdot.org' and new.email_confirmed_at is not null then
   insert into public.harm_admins(user_id) values(new.id) on conflict(user_id) do nothing;
 elsif tg_op='UPDATE' and lower(coalesce(old.email,''))='guardian@luxdot.org' then
   delete from public.harm_admins where user_id=new.id;
 end if;
 return new;
end $$;
revoke all on function private.sync_harm_guardian_admin() from public,anon,authenticated;
drop trigger if exists luxdot_harm_guardian_admin_sync on auth.users;
create trigger luxdot_harm_guardian_admin_sync after insert or update of email,email_confirmed_at on auth.users for each row execute function private.sync_harm_guardian_admin();
insert into public.harm_admins(user_id)
select id from auth.users where lower(email)='guardian@luxdot.org' and email_confirmed_at is not null
on conflict(user_id) do nothing;