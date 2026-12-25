alter table public.wedding_rsvps
  add column if not exists publish_wish boolean not null default false;

grant usage on schema public to anon;

grant select, insert
on table public.wedding_rsvps
to anon;

alter table public.wedding_rsvps enable row level security;

drop policy if exists wedding_rsvps_public_read on public.wedding_rsvps;
create policy wedding_rsvps_public_read
on public.wedding_rsvps
for select
to anon
using (publish_wish = true);

drop policy if exists wedding_rsvps_public_insert on public.wedding_rsvps;
create policy wedding_rsvps_public_insert
on public.wedding_rsvps
for insert
to anon
with check (
  attendance in ('attending', 'not-attending')
  and guest_count between 1 and 2
  and char_length(trim(guest_name)) between 1 and 100
  and char_length(wish) <= 1000
);
