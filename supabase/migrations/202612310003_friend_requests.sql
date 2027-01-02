create table blockhouse_private.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender text not null references blockhouse_private.cities(code) on delete cascade,
  recipient text not null references blockhouse_private.cities(code) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  check(sender <> recipient)
);
create unique index one_friend_pair on blockhouse_private.friend_requests
  (least(sender,recipient), greatest(sender,recipient));
create index friend_inbox on blockhouse_private.friend_requests(recipient);
create index friend_outbox on blockhouse_private.friend_requests(sender);
alter table blockhouse_private.friend_requests enable row level security;
revoke all on blockhouse_private.friend_requests from public,anon,authenticated;

create function blockhouse_private.friend_action(op text, target text, request_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me text;
  result jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select code into me from blockhouse_private.cities where owner=auth.uid();
  if op='list' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',r.id,'code',c.code,
      'state',case when r.accepted then 'friend' when r.sender=me then 'sent' else 'incoming' end,
      'available',r.accepted and c.snapshot is not null,
      'online',r.accepted and c.snapshot is not null and coalesce(c.last_active>now()-interval '100 seconds',false)
    ) order by r.created_at desc),'[]'::jsonb) into result
    from blockhouse_private.friend_requests r
    join blockhouse_private.cities c on c.code=case when r.sender=me then r.recipient else r.sender end
    where me in (r.sender,r.recipient);
    return result;
  elsif op='send' then
    if me=target then return to_jsonb('self'::text); end if;
    if not exists(select 1 from blockhouse_private.cities where code=target and snapshot is not null)
      then return to_jsonb('unavailable'::text); end if;
    if me is null then
      insert into blockhouse_private.cities(owner) values(auth.uid()) on conflict do nothing;
      select code into me from blockhouse_private.cities where owner=auth.uid();
    end if;
    perform 1 from blockhouse_private.cities where code=me for update;
    if (select count(*) from blockhouse_private.friend_requests where sender=me and not accepted)>=50
      then return to_jsonb('limit'::text); end if;
    insert into blockhouse_private.friend_requests(sender,recipient) values(me,target) on conflict do nothing;
    if not found then return to_jsonb('existing'::text); end if;
  elsif op='accept' then
    update blockhouse_private.friend_requests set accepted=true
      where id=request_id and recipient=me and not accepted;
  else
    delete from blockhouse_private.friend_requests where id=request_id and (
      (op='decline' and recipient=me and not accepted) or
      (op='cancel' and sender=me and not accepted) or
      (op='remove' and accepted and me in (sender,recipient)));
  end if;
  return to_jsonb(case when found then 'ok'::text else 'stale'::text end);
end;
$$;
create function public.blockhouse_friend_action(op text,target text default null,request_id uuid default null)
returns jsonb language sql security invoker set search_path='' as $$
  select blockhouse_private.friend_action($1,$2,$3);
$$;
revoke all on function blockhouse_private.friend_action(text,text,uuid),
 public.blockhouse_friend_action(text,text,uuid) from public,anon,authenticated;
grant execute on function blockhouse_private.friend_action(text,text,uuid),
 public.blockhouse_friend_action(text,text,uuid) to authenticated;
