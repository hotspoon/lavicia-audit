-- Existing RSVP messages stay private. Only new explicit opt-ins can be read.
begin;
alter table public.wedding_rsvps
  add column if not exists publish_wish boolean not null default false;

grant insert (publish_wish) on public.wedding_rsvps to anon;
grant select (guest_name, attendance, wish, created_at) on public.wedding_rsvps to anon;

drop policy if exists "Guests may read opted-in wishes" on public.wedding_rsvps;
create policy "Guests may read opted-in wishes"
  on public.wedding_rsvps for select to anon
  using (publish_wish is true and char_length(btrim(wish)) > 0);

commit;
