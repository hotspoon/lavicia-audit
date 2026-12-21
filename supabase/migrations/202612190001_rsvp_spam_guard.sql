-- Stage 1: compatible with the currently deployed direct RSVP form.
-- Does not modify existing rows or remove public wish reading.
begin;

create index if not exists wedding_rsvps_guest_time_idx
  on public.wedding_rsvps (lower(regexp_replace(btrim(guest_name), '[[:space:]]+', ' ', 'g')), created_at desc);

create or replace function public.guard_wedding_rsvp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_name text := lower(regexp_replace(btrim(new.guest_name), '[[:space:]]+', ' ', 'g'));
  normalized_wish text := lower(regexp_replace(btrim(new.wish), '[[:space:]]+', ' ', 'g'));
  checked_at timestamptz;
begin
  -- Serialize same-name submissions; a parallel request cannot race the check.
  perform pg_catalog.pg_advisory_xact_lock(16001, pg_catalog.hashtext(normalized_name));
  checked_at := pg_catalog.clock_timestamp();
  if exists (
    select 1 from public.wedding_rsvps r
    where lower(regexp_replace(btrim(r.guest_name), '[[:space:]]+', ' ', 'g')) = normalized_name
      and lower(regexp_replace(btrim(r.wish), '[[:space:]]+', ' ', 'g')) = normalized_wish
      and r.attendance = new.attendance
      and r.publish_wish = new.publish_wish
      and r.created_at > checked_at - interval '24 hours'
  ) then
    raise sqlstate 'PT409' using message = 'This confirmation has already been received.';
  end if;
  if exists (
    select 1 from public.wedding_rsvps r
    where lower(regexp_replace(btrim(r.guest_name), '[[:space:]]+', ' ', 'g')) = normalized_name
      and r.created_at > checked_at - interval '60 seconds'
  ) then
    raise sqlstate 'PT429' using message = 'Please wait a minute before sending another confirmation.';
  end if;
  if (
    select count(*) from public.wedding_rsvps r
    where lower(regexp_replace(btrim(r.guest_name), '[[:space:]]+', ' ', 'g')) = normalized_name
      and r.created_at > checked_at - interval '10 minutes'
  ) >= 3 then
    raise sqlstate 'PT429' using message = 'Too many confirmations. Please try again later.';
  end if;
  new.created_at := checked_at;
  return new;
end;
$$;
revoke all on function public.guard_wedding_rsvp() from public, anon, authenticated;
drop trigger if exists guard_wedding_rsvp_insert on public.wedding_rsvps;
create trigger guard_wedding_rsvp_insert
  before insert on public.wedding_rsvps for each row
  execute function public.guard_wedding_rsvp();

commit;
