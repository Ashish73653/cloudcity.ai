-- Run as project owner. Replace the email in the final block with your existing Auth user's email.
begin;
create table if not exists public.cloudcity_library (
 id bigint generated always as identity primary key,
 kind text not null check (kind in ('note','reel')),
 content jsonb not null check (jsonb_typeof(content)='object'),
 visible boolean not null default false
);
create table if not exists public.cloudcity_creators (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.cloudcity_creators enable row level security;
alter table public.cloudcity_library enable row level security;
revoke all on public.cloudcity_creators,public.cloudcity_library from anon, authenticated;
grant select on public.cloudcity_library to anon,authenticated;
grant select on public.cloudcity_creators to authenticated;
grant insert,update,delete on public.cloudcity_library to authenticated;
grant usage on sequence public.cloudcity_library_id_seq to authenticated;
drop policy if exists "Own membership" on public.cloudcity_creators;
create policy "Own membership" on public.cloudcity_creators for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists "Visitors read public items" on public.cloudcity_library;
create policy "Visitors read public items" on public.cloudcity_library for select to anon, authenticated using(visible);
drop policy if exists "CloudCity editors" on public.cloudcity_library;
create policy "CloudCity editors" on public.cloudcity_library for all to authenticated
 using(exists(select 1 from public.cloudcity_creators where user_id=(select auth.uid())))
 with check(exists(select 1 from public.cloudcity_creators where user_id=(select auth.uid())));
create unique index if not exists cloudcity_content_key on public.cloudcity_library
(kind,(case when kind='note' then content->>'slug' else content->>'instagramUrl' end));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('cloudcity-media','cloudcity-media',true,15728640,array['application/pdf','image/webp','image/png','image/jpeg'])
on conflict(id) do nothing;
drop policy if exists "Creator media uploads" on storage.objects;
create policy "Creator media uploads" on storage.objects for insert to authenticated
 with check(bucket_id='cloudcity-media' and exists(select 1 from public.cloudcity_creators where user_id=(select auth.uid())));
do $$
declare creator_email text := 'REPLACE_WITH_AUTH_EMAIL';
begin
 insert into public.cloudcity_creators(user_id)
 select id from auth.users where lower(email)=lower(creator_email) and email_confirmed_at is not null
 on conflict do nothing;
 if not exists(select 1 from public.cloudcity_creators c join auth.users u on u.id=c.user_id where lower(u.email)=lower(creator_email))
 then raise exception 'Replace REPLACE_WITH_AUTH_EMAIL with a confirmed Supabase Auth email first.'; end if;
end $$;
commit;

