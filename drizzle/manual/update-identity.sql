-- Run once in the Supabase SQL editor (or edit the same values in /admin -> Settings).
-- The original seed stored placeholders; site_settings rows override the code defaults.
update public.site_settings
   set value = value || '{"arn":"ARN-180148","euin":"E363299","holder":"John Zachariah John Abraham"}'::jsonb, updated_at = now()
 where key = 'compliance';
update public.site_settings
   set value = value || '{"phone":"+91 89397 70244","whatsapp":"918939770244","email":"buildwealthfinzen@gmail.com","support_name":"John Zachariah John Abraham","officer_name":"John Zachariah John Abraham","address":"2/431 Kumaran Nagar, Subbulapuram, KV Nallur – 627753, Tamil Nadu, India","map_query":"Kumaran Nagar, Subbulapuram, KV Nallur, Tamil Nadu 627753, India","city":"KV Nallur"}'::jsonb, updated_at = now()
 where key = 'contact';
-- Still to fill in /admin: phone, whatsapp, email, ARN valid_till, nism_cert, amfi_since, Principal Officer name.

-- Business figures (confirm the "as on" date, then edit anytime in /admin -> Settings -> stats)
update public.site_settings
   set value = value || '{"as_on":"11-Dec-2026","aum_cr":10,"clients":120,"sips":188,"sip_inflow":740710,"purchase_inflow":832500,"folios":100}'::jsonb, updated_at = now()
 where key = 'stats';
