-- 1. booked_slots: server-only
revoke execute on function public.booked_slots(date) from public, anon, authenticated;
grant execute on function public.booked_slots(date) to service_role;

-- 2. has_role: only answers for the calling user
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select _user_id is not null
    and _user_id = (select auth.uid())
    and exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- 3. site_settings: public reads limited to the public setting groups
drop policy "Public reads settings" on public.site_settings;
drop policy "Signed-in reads settings" on public.site_settings;
create policy "Public reads public settings" on public.site_settings for select to anon
  using (key in ('compliance','contact','stats','trust','links','booking'));
create policy "Signed-in reads public settings" on public.site_settings for select to authenticated
  using (key in ('compliance','contact','stats','trust','links','booking')
    or (select public.has_role((select auth.uid()), 'admin')));