-- Stage 2: prepare a server-only, centrally rate-limited RPC.
-- Do NOT close the old write route until both live sites use the new endpoint.
begin;
alter table public.wedding_rsvps add column if not exists source_hash text;
create index if not exists wedding_rsvps_source_time_idx
  on public.wedding_rsvps (source_hash, created_at desc) where source_hash is not null;

create or replace function public.submit_wedding_rsvp(
  p_guest_name text, p_attendance text, p_wish text, p_publish_wish boolean, p_source_hash text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare checked_at timestamptz;
begin
  if p_source_hash is null or p_source_hash !~ '^[0-9a-f]{64}$'
      or p_guest_name is null or char_length(btrim(p_guest_name)) not between 1 and 100
      or p_attendance is null or p_attendance not in ('attending', 'not-attending')
      or p_wish is null or char_length(p_wish) > 1000 or p_publish_wish is null then
    raise sqlstate 'PT400' using message = 'Invalid confirmation.';
  end if;
  -- One DB transaction across projects/branches and concurrent function instances.
  perform pg_catalog.pg_advisory_xact_lock(16002, pg_catalog.hashtext(p_source_hash));
  checked_at := pg_catalog.clock_timestamp();
  if (
    select count(*) from public.wedding_rsvps r
    where r.source_hash = p_source_hash
      and r.created_at > checked_at - interval '10 minutes'
  ) >= 5 then
    raise sqlstate 'PT429' using message = 'Too many confirmations. Please try again later.';
  end if;
  insert into public.wedding_rsvps (guest_name, attendance, wish, publish_wish, source_hash)
    values (btrim(p_guest_name), p_attendance, btrim(p_wish),
      p_publish_wish and char_length(btrim(p_wish)) > 0, p_source_hash);
end;
$$;
revoke all on function public.submit_wedding_rsvp(text,text,text,boolean,text) from public, anon, authenticated;
grant execute on function public.submit_wedding_rsvp(text,text,text,boolean,text) to service_role;
commit;
