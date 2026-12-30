-- Access rules: visitors read published content and submit forms; everything else needs an admin.
-- Run in the Supabase SQL editor AFTER schema.sql. Safe to run again.
-- It replaces ALL existing policies on the tables below and on storage.objects.
--
-- Adding an admin:
--   1. Supabase dashboard > Authentication > Users > Add user (email + password)
--   2. insert into admins (user_id) select id from auth.users where email = 'person@example.com';

begin;

-- Being signed in is not enough: only accounts listed here are admins.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Remove every existing policy, whatever it was named
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname from pg_policies
    where (schemaname = 'public' and tablename in (
        'blogs', 'events', 'projects', 'members', 'mentors', 'gallery', 'newsletters',
        'newsletter_comments', 'subscribers', 'applications', 'application_exports', 'admins'))
      or (schemaname = 'storage' and tablename = 'objects')
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

-- Admins manage everything; visitors read rows that are not hidden
do $$
declare t text;
begin
  foreach t in array array[
    'blogs', 'events', 'projects', 'members', 'mentors', 'gallery', 'newsletters',
    'newsletter_comments', 'subscribers', 'applications', 'application_exports']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Admins manage" on public.%I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;

  foreach t in array array[
    'blogs', 'events', 'projects', 'members', 'mentors', 'gallery', 'newsletters']
  loop
    execute format(
      'create policy "Public read visible" on public.%I for select using (visible is not false)', t);
  end loop;
end $$;

-- Public forms
create policy "Public read comments" on public.newsletter_comments for select using (true);
create policy "Public add comments" on public.newsletter_comments for insert with check (true);
create policy "Public subscribe" on public.subscribers for insert with check (true);
create policy "Public apply" on public.applications for insert
  with check (status is null or status = 'pending');

-- Files: images stay public, resumes become private
update storage.buckets set public = false where id = 'resumes';
create policy "Admins manage files" on storage.objects for all to authenticated
  using (bucket_id in ('images', 'resumes') and (select public.is_admin()))
  with check (bucket_id in ('images', 'resumes') and (select public.is_admin()));
create policy "Public upload resumes" on storage.objects for insert
  with check (bucket_id = 'resumes');

commit;
