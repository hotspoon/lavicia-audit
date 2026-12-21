-- Restore the original direct RSVP flow without deleting any existing data.
-- Keep the same-name spam guard from 202612190001.
-- Apply before deploying the simplified client.
begin;

grant insert (guest_name, attendance, wish, publish_wish)
  on public.wedding_rsvps to anon;

drop policy if exists "Guests may submit RSVP" on public.wedding_rsvps;
create policy "Guests may submit RSVP"
  on public.wedding_rsvps
  for insert to anon
  with check (true);

commit;
