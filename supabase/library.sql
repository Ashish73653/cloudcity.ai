-- Run once in the Supabase SQL editor. Publish through the dashboard.
create table public.cloudcity_library (
 id bigint generated always as identity primary key,
 kind text not null check (kind in ('note','reel')),
 content jsonb not null check (jsonb_typeof(content)='object'),
 visible boolean not null default false
);
alter table public.cloudcity_library enable row level security;
revoke all on public.cloudcity_library from anon, authenticated;
grant select on public.cloudcity_library to anon, authenticated;
create policy "Visitors read public items" on public.cloudcity_library
 for select to anon, authenticated using (visible);

