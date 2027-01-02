alter table blockhouse_private.cities add column discovery uuid not null default gen_random_uuid() unique;
create index active_players on blockhouse_private.cities(seen_at) where seen_at is not null;
create or replace function blockhouse_private.friend_action(op text, target text, request_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me text;
  result jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if op in ('identity','join_pool','leave_pool','random','send','players','invite') and coalesce(auth.jwt()->>'is_anonymous','false')='true'
    then raise exception 'Account required'; end if;
  if op in ('identity','join_pool','random','players','invite') then
    insert into blockhouse_private.cities(owner) values(auth.uid()) on conflict do nothing;
  end if;
  select code into me from blockhouse_private.cities where owner=auth.uid();
  if op='identity' then
    return to_jsonb(me);
  elsif op='players' then
    -- Discovery tokens cannot be used as city links or account IDs.
    select coalesce(jsonb_agg(p.discovery),'[]'::jsonb) into result from (
      select c.discovery from blockhouse_private.cities c
      where c.seen_at>now()-interval '100 seconds' and c.code<>me
        and not exists (select 1 from blockhouse_private.friend_requests r
          where (r.sender=me and r.recipient=c.code) or (r.sender=c.code and r.recipient=me))
      order by random() limit 12
    ) p;
    return result;
  elsif op='invite' then
    select c.code into target from blockhouse_private.cities c
      where c.discovery=request_id and c.seen_at>now()-interval '100 seconds';
    if target is null then return to_jsonb('offline'::text); end if;
    return blockhouse_private.friend_action('send',target,null);
  elsif op in ('join_pool','leave_pool') then
    update blockhouse_private.cities set match_active=case when op='join_pool' then now() end
      where owner=auth.uid();
    return to_jsonb('ok'::text);
  elsif op='random' then
    perform 1 from blockhouse_private.cities where owner=auth.uid() for update;
    if exists(select 1 from blockhouse_private.cities where owner=auth.uid() and last_match>now()-interval '30 seconds')
      then return to_jsonb('cooldown'::text); end if;
    select c.code into target from blockhouse_private.cities c
      where c.seen_at>now()-interval '100 seconds' and c.code<>me
        and not exists(select 1 from blockhouse_private.friend_requests r
          where (r.sender=me and r.recipient=c.code) or (r.sender=c.code and r.recipient=me))
        and (select count(*) from blockhouse_private.friend_requests r
          where r.recipient=c.code and not r.accepted)<50
      order by random() limit 1;
    if target is null then return to_jsonb('empty'::text); end if;
    result:=blockhouse_private.friend_action('send',target,null);
    if result='"ok"'::jsonb then
      update blockhouse_private.cities set last_match=now() where owner=auth.uid();
    end if;
    return result;
  elsif op='list' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',r.id,'code',c.code,
      'state',case when r.accepted then 'friend' when r.sender=me then 'sent' else 'incoming' end,
      'available',c.snapshot is not null,
      'online',r.accepted and coalesce(c.seen_at>now()-interval '100 seconds',false)
    ) order by r.created_at desc),'[]'::jsonb) into result
    from blockhouse_private.friend_requests r
    join blockhouse_private.cities c on c.code=case when r.sender=me then r.recipient else r.sender end
    where me in (r.sender,r.recipient);
    return result;
  elsif op='send' then
    if me=target then return to_jsonb('self'::text); end if;
    if not exists(select 1 from blockhouse_private.cities where code=target)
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
