-- Landing page event tracking setup for Supabase
-- Safe to run multiple times.

create extension if not exists pgcrypto;

create table if not exists public.landing_events (
    id uuid primary key default gen_random_uuid(),
    event_type text not null check (char_length(event_type) >= 2 and char_length(event_type) <= 64),
    page_path text,
    referrer text,
    user_agent text,
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_landing_events_created_at
    on public.landing_events (created_at desc);

create index if not exists idx_landing_events_event_type
    on public.landing_events (event_type);

alter table public.landing_events enable row level security;

-- Allow browser clients (anon key) to insert tracking events.
drop policy if exists "anon_insert_landing_events" on public.landing_events;
create policy "anon_insert_landing_events"
on public.landing_events
for insert
to anon
with check (
    event_type in ('page_view', 'contact_email', 'contact_linkedin')
);

-- Allow authenticated users to insert tracking events too.
drop policy if exists "auth_insert_landing_events" on public.landing_events;
create policy "auth_insert_landing_events"
on public.landing_events
for insert
to authenticated
with check (true);

-- Optional read policy for logged-in users (dashboard/service role already bypasses RLS).
drop policy if exists "auth_select_landing_events" on public.landing_events;
create policy "auth_select_landing_events"
on public.landing_events
for select
to authenticated
using (true);

-- Optional test row (uncomment if you want to verify quickly)
-- insert into public.landing_events (event_type, page_path, metadata)
-- values ('page_view', '/index.html', '{"source":"sql-test"}'::jsonb);
