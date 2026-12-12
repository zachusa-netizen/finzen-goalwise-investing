create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.admin_emails (email text primary key);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.admin_emails where lower(email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- settings
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, insert, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public reads settings" on public.site_settings for select to anon using (true);
create policy "Signed-in reads settings" on public.site_settings for select to authenticated using (true);
create policy "Admins insert settings" on public.site_settings for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update settings" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

-- testimonials
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null default '',
  duration text not null default '',
  quote text not null,
  email text,
  consent_received boolean not null default false,
  date_of_consent date,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index testimonials_public_idx on public.testimonials (created_at desc) where consent_received and approved;
grant select on public.testimonials to anon;
grant select, insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Public reads approved testimonials" on public.testimonials for select to anon using (consent_received and approved);
create policy "Signed-in reads testimonials" on public.testimonials for select to authenticated using ((consent_received and approved) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert testimonials" on public.testimonials for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update testimonials" on public.testimonials for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete testimonials" on public.testimonials for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- public view of testimonials without email is enforced by column grants
revoke select on public.testimonials from anon;
grant select (id, name, city, duration, quote, consent_received, approved, created_at) on public.testimonials to anon;

-- posts
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'Basics',
  excerpt text not null default '',
  body text not null default '',
  author text not null default 'Finzen Team',
  reading_minutes int not null default 4,
  published boolean not null default false,
  published_at date not null default current_date,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now()
);
create index posts_published_idx on public.posts (published_at desc) where published;
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;
create policy "Public reads published posts" on public.posts for select to anon using (published);
create policy "Signed-in reads posts" on public.posts for select to authenticated using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert posts" on public.posts for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update posts" on public.posts for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete posts" on public.posts for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- leads
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact',
  name text not null,
  mobile text not null default '',
  email text not null default '',
  city text not null default '',
  interest text not null default '',
  message text not null default '',
  preferred_time text not null default '',
  consent boolean not null default false,
  status text not null default 'New',
  created_at timestamptz not null default now()
);
create index leads_created_idx on public.leads (created_at desc);
grant select, update, delete on public.leads to authenticated;
grant all on public.leads to service_role;
alter table public.leads enable row level security;
create policy "Admins read leads" on public.leads for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update leads" on public.leads for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete leads" on public.leads for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- bookings
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text not null,
  email text not null,
  slot_date date not null,
  slot_time text not null,
  mode text not null,
  purpose text not null default '',
  consent boolean not null default false,
  status text not null default 'Pending',
  manage_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create unique index bookings_slot_unique on public.bookings (slot_date, slot_time) where status <> 'Cancelled';
create unique index bookings_token_idx on public.bookings (manage_token);
grant select, update, delete on public.bookings to authenticated;
grant all on public.bookings to service_role;
alter table public.bookings enable row level security;
create policy "Admins read bookings" on public.bookings for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update bookings" on public.bookings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete bookings" on public.bookings for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.booked_slots(_day date)
returns setof text language sql stable security definer set search_path = public as $$
  select slot_time from public.bookings where slot_date = _day and status <> 'Cancelled'
$$;
grant execute on function public.booked_slots(date) to anon, authenticated, service_role;

-- support tickets
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text not null default '',
  email text not null default '',
  request_type text not null,
  details text not null default '',
  consent boolean not null default false,
  status text not null default 'New',
  created_at timestamptz not null default now()
);
create index support_tickets_created_idx on public.support_tickets (created_at desc);
grant select, update, delete on public.support_tickets to authenticated;
grant all on public.support_tickets to service_role;
alter table public.support_tickets enable row level security;
create policy "Admins read tickets" on public.support_tickets for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update tickets" on public.support_tickets for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete tickets" on public.support_tickets for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- audit log
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  user_email text,
  area text not null,
  item text not null,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);
grant select on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;
create policy "Admins read audit log" on public.audit_log for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.log_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare _item text;
begin
  if tg_table_name = 'site_settings' then _item := coalesce(new.key, old.key);
  else _item := coalesce(new.id, old.id)::text; end if;
  insert into public.audit_log (user_id, user_email, area, item, old_value, new_value)
  values (auth.uid(), auth.jwt() ->> 'email', tg_table_name, _item,
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end);
  return coalesce(new, old);
end $$;
revoke execute on function public.log_audit() from public, anon, authenticated;
create trigger audit_site_settings after insert or update on public.site_settings for each row execute function public.log_audit();
create trigger audit_testimonials after insert or update or delete on public.testimonials for each row execute function public.log_audit();

-- seed
insert into public.site_settings (key, value) values
('compliance', '{"arn":"ARN-XXXXXX","euin":"EXXXXXX","valid_till":"DD/MM/YYYY","sif":false,"amfi_since":"YYYY","nism_cert":"NISM-XXXXXXXX","compensation_note":"No compensation was paid for these testimonials."}'),
('contact', '{"phone":"+91 90000 00000","whatsapp":"919000000000","email":"hello@finzen.example","address":"[Registered office address], [City], Tamil Nadu, India","hours":"Monday to Saturday, 10:00 AM – 6:00 PM IST","map_query":"Chennai, Tamil Nadu","city":"[City]","support_name":"[Support contact name]","officer_name":"[Principal Officer name]","google_reviews_url":"","instagram":"","linkedin":"","youtube":"","facebook":""}'),
('stats', '{"as_on":"DD-MMM-YYYY","aum_cr":0,"clients":0,"sips":0,"sip_book_lakh":0,"years":0,"amcs":0,"cities":0}'),
('trust', '{"arn":true,"amfi":true,"nism":true,"experience":false,"kyd":true}'),
('links', '{"invest_url":"https://www.mfuonline.com/","ga4_id":"","meta_pixel_id":""}'),
('booking', '{"start":"10:00","end":"18:00","days":[1,2,3,4,5,6],"holidays":[]}');

insert into public.posts (title, slug, category, excerpt, body, reading_minutes, published, published_at) values
('What is a SIP and how does it work?', 'what-is-a-sip', 'SIP', 'A Systematic Investment Plan lets you invest a fixed amount at regular intervals. Here is how it works in plain words.',
E'A Systematic Investment Plan (SIP) is a way of investing a fixed amount in a mutual fund scheme at regular intervals, usually every month.\n\n## How it works\nOn the date you choose, the amount is debited from your bank account through a mandate (e-NACH or UPI AutoPay) and units are allotted at that day''s NAV. When the NAV is lower you receive more units, and when it is higher you receive fewer. This is often called rupee cost averaging.\n\n## What a SIP does not do\nA SIP does not remove market risk and does not assure a profit. The value of your investment can go down as well as up. A SIP simply builds a habit of regular investing.\n\n## Things to check before starting\nComplete your KYC, decide the goal and time horizon, read the scheme information documents, and make sure the amount is one you can continue comfortably.', 4, true, current_date - 6),
('Regular plan vs Direct plan: what is the difference?', 'regular-vs-direct-plans', 'Basics', 'Every mutual fund scheme offers a Regular plan and a Direct plan. Understand the cost difference before you choose.',
E'Every mutual fund scheme is offered in two plans: Regular and Direct. Both invest in the same portfolio and are managed by the same fund manager.\n\n## The difference is cost\nA Regular plan is bought through a distributor such as Finzen. Its expense ratio includes the commission the Asset Management Company pays to the distributor. A Direct plan is bought directly from the AMC, has no distributor commission and therefore a lower expense ratio.\n\n## What this means for you\nBecause of the lower expense ratio, a Direct plan''s NAV will differ from the Regular plan''s over time. In a Regular plan you receive the distributor''s assistance with paperwork, transactions, reviews and service requests.\n\n## Your choice\nYou are free to invest in either plan. Our Regular vs Direct calculator shows an illustration of the cost difference so you can decide with full information.', 5, true, current_date - 3),
('KYC for mutual funds: a simple checklist', 'kyc-checklist', 'Basics', 'KYC is a one-time process required before you invest in mutual funds. Here is what you usually need.',
E'Know Your Customer (KYC) is a one-time identity verification that every mutual fund investor must complete.\n\n## Documents usually required\nProof of identity, proof of address, a recent photograph and your contact details. The exact list is prescribed by the KYC Registration Agencies and the AMC.\n\n## How it is done\nKYC can be completed online through video verification or offline by submitting a signed form. Once your KYC is registered or validated, it is valid across mutual funds.\n\n## Stay safe\nShare documents only with registered intermediaries. Never share OTPs, PINs or passwords with anyone. You can verify a distributor''s ARN on amfiindia.com.', 3, true, current_date - 1);