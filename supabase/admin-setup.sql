-- =====================================================================
-- Admin panel setup. Run this ONCE in Supabase: SQL Editor -> New query
-- -> paste this whole file -> Run. Running it again is safe.
--
-- What it does:
--   1. makes an "admins" list (only emails on it can edit the website)
--   2. lets everyone keep READING the website content (as today)
--   3. lets visitors keep SENDING messages from the contact form
--   4. lets only admins add / change / delete content, read messages,
--      and upload pictures and videos to the "media" storage bucket
-- =====================================================================

-- 1. who is an admin ----------------------------------------------------
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;  -- no policies: nobody can read or change it through the website

-- change this email if she signs in with a different one
insert into public.admins (email) values ('tiwariistuti1415@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 2 + 4. content tables: everyone reads, admins write -------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'site_settings', 'portfolio_items', 'services', 'education', 'experience', 'skills',
    'testimonials', 'stats', 'gallery', 'social_posts', 'brands', 'reels', 'blogs',
    'awards', 'writings', 'campaigns', 'campaign_posts', 'festivals', 'cta_prompts'
  ]
  loop
    if to_regclass('public.' || t) is null then
      raise notice 'skipped %, table does not exist', t;
      continue;
    end if;
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "website can read" on public.%I', t);
    execute format('create policy "website can read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "admin can change" on public.%I', t);
    execute format('create policy "admin can change" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- site_settings is saved by its "key", so the key must be unique
do $$
begin
  create unique index if not exists site_settings_key_unique on public.site_settings (key);
exception when others then
  raise notice 'site_settings has duplicate keys, remove the duplicates and run this again: %', sqlerrm;
end $$;

-- 3 + 4. messages: visitors send, only admins read or delete ------------
alter table public.messages enable row level security;
drop policy if exists "visitors can send" on public.messages;
create policy "visitors can send" on public.messages for insert to anon, authenticated with check (true);
drop policy if exists "admin can read messages" on public.messages;
create policy "admin can read messages" on public.messages for select to authenticated using (public.is_admin());
drop policy if exists "admin can delete messages" on public.messages;
create policy "admin can delete messages" on public.messages for delete to authenticated using (public.is_admin());

-- 4. uploads into the public "media" bucket -----------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "admin can upload media" on storage.objects;
create policy "admin can upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin can update media" on storage.objects;
create policy "admin can update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin can delete media" on storage.objects;
create policy "admin can delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- the new look starts switched off: visitors keep the classic look until she picks the new one
insert into public.site_settings (key, value) values ('site_design', 'classic')
on conflict (key) do nothing;
