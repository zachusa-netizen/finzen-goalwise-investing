-- Run once in the Supabase SQL editor (or edit the same values in /admin -> Settings).
-- The original seed stored placeholders; site_settings rows override the code defaults.
update public.site_settings
   set value = value || '{"arn":"ARN-180148","euin":"E363299","holder":"John Zachariah John Abraham"}'::jsonb, updated_at = now()
 where key = 'compliance';
update public.site_settings
   set value = value || '{"address":"2/431 Kumaran Nagar, Subbulapuram, KV Nallur – 627753, Tamil Nadu, India","map_query":"Kumaran Nagar, Subbulapuram, KV Nallur, Tamil Nadu 627753, India","city":"KV Nallur"}'::jsonb, updated_at = now()
 where key = 'contact';
-- Still to fill in /admin: phone, whatsapp, email, ARN valid_till, nism_cert, amfi_since, Principal Officer name.
