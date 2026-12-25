begin;

alter table public.wedding_rsvps
  add column if not exists guest_count smallint;

update public.wedding_rsvps
set guest_count = 1
where guest_count is null;

alter table public.wedding_rsvps
  alter column guest_count set default 1,
  alter column guest_count set not null;

do $$
begin
  alter table public.wedding_rsvps
    add constraint wedding_rsvps_guest_count_check check (guest_count between 1 and 2);
exception
  when duplicate_object then null;
end $$;

grant insert (guest_name, attendance, guest_count, wish, publish_wish)
  on public.wedding_rsvps to anon;
grant select (guest_name, attendance, guest_count, wish, created_at)
  on public.wedding_rsvps to anon;

commit;
