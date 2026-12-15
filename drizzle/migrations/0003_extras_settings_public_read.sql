alter policy "Public reads public settings" on public.site_settings
  using (key in ('compliance','contact','stats','trust','links','booking','extras'));
alter policy "Signed-in reads public settings" on public.site_settings
  using (key in ('compliance','contact','stats','trust','links','booking','extras')
    or (select public.has_role((select auth.uid()), 'admin')));