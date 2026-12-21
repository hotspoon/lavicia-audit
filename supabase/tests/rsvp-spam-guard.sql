-- Run ONLY in a disposable local/test database with the four migrations applied.
-- All fixtures rolled back. Does not change production.
begin;
set local role anon;
insert into public.wedding_rsvps (guest_name, attendance, wish, publish_wish)
  values ('Security Test Guest', 'attending', 'Test wish', true);
do $$
begin
  begin
    insert into public.wedding_rsvps (guest_name, attendance, wish, publish_wish)
      values (' security  TEST Guest ', 'attending', 'test WISH', true);
    raise exception 'duplicate unexpectedly accepted';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    insert into public.wedding_rsvps (guest_name, attendance, wish)
      values ('Security Test Guest', 'not-attending', 'Changed wish');
    raise exception 'cooldown unexpectedly bypassed';
  exception when sqlstate 'PT429' then null;
  end;
  begin
    perform public.submit_wedding_rsvp('Test','attending','',false,repeat('a',64));
    raise exception 'anonymous RPC unexpectedly allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform source_hash from public.wedding_rsvps;
    raise exception 'source hash unexpectedly public';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
set local role service_role;
do $$
begin
  for i in 1..5 loop
    perform public.submit_wedding_rsvp('Security Test IP '||i,'attending','',false,repeat('a',64));
  end loop;
  begin
    perform public.submit_wedding_rsvp('Security Test IP 6','attending','',false,repeat('a',64));
    raise exception 'IP rate limit unexpectedly bypassed';
  exception when sqlstate 'PT429' then null;
  end;
end;
$$;
reset role;
rollback;
