alter table blockhouse_private.cities
  add column save_revision uuid,
  add column seen_at timestamptz;
update blockhouse_private.cities set save_revision=gen_random_uuid() where backup is not null;

-- Older game versions must not overwrite newer progress with an unversioned save.
revoke execute on function public.backup_blockhouse(jsonb),blockhouse_private.backup_blockhouse(jsonb) from authenticated;

create function blockhouse_private.city_sync(player uuid, op text, base uuid, revision uuid, city jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  current_rev uuid;
  result jsonb;
begin
  if auth.uid() is null or auth.uid() is distinct from player or
    coalesce(auth.jwt()->>'is_anonymous','false')='true' then
    raise exception 'Account required';
  end if;
  if op='online' then
    insert into blockhouse_private.cities(owner,seen_at) values(player,now())
      on conflict(owner) do update set seen_at=excluded.seen_at;
    return 'true'::jsonb;
  elsif op='offline' then
    update blockhouse_private.cities set seen_at=null where owner=player;
    return 'true'::jsonb;
  elsif op='save' then
    if revision is null or revision is not distinct from base or city is null or
       jsonb_typeof(city->'objects') is distinct from 'array' or
       jsonb_typeof(city->'day') is distinct from 'number' or
       jsonb_typeof(city->'money') is distinct from 'number' then
      raise exception 'Invalid save';
    end if;
    insert into blockhouse_private.cities(owner) values(player) on conflict do nothing;
    update blockhouse_private.cities set backup=city,save_revision=revision
      where owner=player and save_revision is not distinct from base;
    if found then return jsonb_build_object('revision',revision); end if;
  elsif op<>'load' then
    raise exception 'Invalid action';
  end if;
  select save_revision into current_rev from blockhouse_private.cities where owner=player;
  if op='save' and current_rev=revision then return jsonb_build_object('revision',revision); end if;
  select jsonb_build_object('revision',save_revision,'city',
    case when save_revision is distinct from base then backup end)
    into result from blockhouse_private.cities where owner=player;
  return coalesce(result,'{"revision":null}'::jsonb);
end $$;
create function public.blockhouse_city_sync(player uuid,op text,base uuid default null,
  revision uuid default null,city jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
  select blockhouse_private.city_sync($1,$2,$3,$4,$5);
$$;
revoke all on function blockhouse_private.city_sync(uuid,text,uuid,uuid,jsonb),
 public.blockhouse_city_sync(uuid,text,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function blockhouse_private.city_sync(uuid,text,uuid,uuid,jsonb),
 public.blockhouse_city_sync(uuid,text,uuid,uuid,jsonb) to authenticated;

-- Keep automatic presence separate from all public postcard lookups.
create or replace function blockhouse_private.friend_action(op text, target text, request_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me text;
  result jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if op in ('identity','join_pool','leave_pool','random','send') and coalesce(auth.jwt()->>'is_anonymous','false')='true'
    then raise exception 'Account required'; end if;
  if op in ('identity','join_pool','random') then
    insert into blockhouse_private.cities(owner) values(auth.uid()) on conflict do nothing;
  end if;
  select code into me from blockhouse_private.cities where owner=auth.uid();
  if op='identity' then
    return to_jsonb(me);
  elsif op in ('join_pool','leave_pool') then
    update blockhouse_private.cities set match_active=case when op='join_pool' then now() end
      where owner=auth.uid();
    return to_jsonb('ok'::text);
  elsif op='random' then
    perform 1 from blockhouse_private.cities where owner=auth.uid() for update;
    if exists(select 1 from blockhouse_private.cities where owner=auth.uid() and last_match>now()-interval '30 seconds')
      then return to_jsonb('cooldown'::text); end if;
    select c.code into target from blockhouse_private.cities c
      where c.match_active>now()-interval '100 seconds' and c.code<>me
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
