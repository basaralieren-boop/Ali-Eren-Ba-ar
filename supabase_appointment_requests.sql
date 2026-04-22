-- Appointment request table setup for landing page
-- Run in Supabase SQL Editor.

create table if not exists public.appointment_requests (
    id uuid primary key default gen_random_uuid(),
    full_name text not null check (char_length(full_name) >= 2 and char_length(full_name) <= 120),
    email text not null check (position('@' in email) > 1),
    meeting_date date not null,
    meeting_time time not null,
    note text,
    created_at timestamptz not null default now()
);

create index if not exists idx_appointment_requests_created_at
    on public.appointment_requests (created_at desc);

create index if not exists idx_appointment_requests_meeting_date
    on public.appointment_requests (meeting_date, meeting_time);

alter table public.appointment_requests enable row level security;

drop policy if exists "anon_insert_appointment_requests" on public.appointment_requests;
create policy "anon_insert_appointment_requests"
on public.appointment_requests
for insert
to anon
with check (
    meeting_date >= current_date
);

drop policy if exists "auth_select_appointment_requests" on public.appointment_requests;
create policy "auth_select_appointment_requests"
on public.appointment_requests
for select
to authenticated
using (true);

-- Keep event table policy aligned with new event type.
drop policy if exists "anon_insert_landing_events" on public.landing_events;
create policy "anon_insert_landing_events"
on public.landing_events
for insert
to anon
with check (
    event_type in ('page_view', 'contact_email', 'contact_linkedin', 'appointment_request')
);
