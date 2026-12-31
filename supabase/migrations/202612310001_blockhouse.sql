begin;
create schema if not exists blockhouse_private;
revoke all on schema blockhouse_private from public, anon, authenticated;
create table blockhouse_private.cities (
  owner uuid primary key references auth.users(id) on delete cascade,
  code text not null unique default ('BH-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,16))),
  snapshot text check (length(snapshot)<=1500000 and snapshot ~ '^[A-Za-z0-9_-]+$'),
  backup jsonb check (jsonb_typeof(backup)='object' and octet_length(backup::text)<=8000000)
);
alter table blockhouse_private.cities enable row level security;
revoke all on blockhouse_private.cities from public,anon,authenticated;

-- Only the caller's private row can be updated. A public lookup returns
-- one explicitly published postcard, never the owner's id or full save.
create function public.publish_blockhouse(snapshot text) returns text
language sql security definer set search_path='' as $$
  insert into blockhouse_private.cities(owner,snapshot) values(auth.uid(),$1)
  on conflict(owner) do update set snapshot=excluded.snapshot returning code;
$$;
create function public.visit_blockhouse(friend_code text) returns text
language sql stable security definer set search_path='' as $$
  select snapshot from blockhouse_private.cities where code=$1;
$$;
create function public.backup_blockhouse(city jsonb) returns void
language sql security definer set search_path='' as $$
  insert into blockhouse_private.cities(owner,backup) values(auth.uid(),$1)
  on conflict(owner) do update set backup=excluded.backup;
$$;
create function public.restore_blockhouse() returns jsonb
language sql stable security definer set search_path='' as $$
  select backup from blockhouse_private.cities where owner=auth.uid();
$$;
revoke all on function public.publish_blockhouse(text),public.visit_blockhouse(text),
  public.backup_blockhouse(jsonb),public.restore_blockhouse() from public,anon,authenticated;
grant execute on function public.publish_blockhouse(text), public.backup_blockhouse(jsonb),
  public.restore_blockhouse() to authenticated;
grant execute on function public.visit_blockhouse(text) to anon,authenticated;
commit;
