-- Apply once via the Supabase SQL Editor or migration tooling.
begin;

create table public.wedding_rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(btrim(guest_name)) between 1 and 100),
  attendance text not null check (attendance in ('attending', 'not-attending')),
  wish text not null default '' check (char_length(wish) <= 1000),
  created_at timestamptz not null default now()
);

alter table public.wedding_rsvps enable row level security;

-- Public guests can insert form fields only. No public reading or edits.
revoke all on table public.wedding_rsvps from public, anon, authenticated;
grant insert (guest_name, attendance, wish) on public.wedding_rsvps to anon;

create policy "Guests may submit RSVP"
  on public.wedding_rsvps
  for insert to anon
  with check (true);

commit;
