-- HISTORICAL ONLY: Do not run with the simplified direct RSVP client.
-- Use migrations/202612190003_restore_direct_rsvp.sql instead.
-- RUN ONLY AFTER protected submission is tested on BOTH live domains.
-- Public SELECT policy and existing RSVP records stay intact.
begin;
drop policy if exists "Guests may submit RSVP" on public.wedding_rsvps;
revoke insert on table public.wedding_rsvps from public, anon, authenticated;
revoke insert (guest_name, attendance, wish, publish_wish, id, created_at, source_hash)
  on public.wedding_rsvps from public, anon, authenticated;
commit;
