begin;
alter table blockhouse_private.cities add column last_active timestamptz;
-- Status is opt-in and only returned for an explicitly published invitation.
create function public.blockhouse_presence(active boolean) returns void
language sql security definer set search_path='' as $$
  update blockhouse_private.cities
    set last_active=case when $1 then now() else null end
    where owner=auth.uid() and snapshot is not null;
$$;
create function public.blockhouse_friends(codes text[]) returns table(friend_code text, online boolean)
language sql stable security definer set search_path='' as $$
  select code,coalesce(last_active > now()-interval '100 seconds',false)
  from blockhouse_private.cities
  where snapshot is not null and code=any($1[1:50]);
$$;
revoke all on function public.blockhouse_presence(boolean),public.blockhouse_friends(text[])
  from public,anon,authenticated;
grant execute on function public.blockhouse_presence(boolean) to authenticated;
grant execute on function public.blockhouse_friends(text[]) to anon,authenticated;
commit;
