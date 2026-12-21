create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create table private.owner(email text primary key);
alter table private.owner enable row level security;
-- Populated once via the SQL console. No owner identifiers ship in the browser.
create function private.is_owner() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join private.owner o on o.email=lower(u.email)
 where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null
 and (u.banned_until is null or u.banned_until<now()) and not u.is_anonymous)
$$;
revoke all on function private.is_owner() from public,anon;
grant execute on function private.is_owner() to authenticated;
create function private.restrict_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from private.owner where email=lower(new.email)) then raise exception 'Registration closed'; end if;
 return new;
end $$;
revoke all on function private.restrict_signup() from public,anon,authenticated;
create trigger owner_only before insert on auth.users for each row execute function private.restrict_signup();

create table public.core_history(
 revision integer primary key, saved timestamptz default now() not null,
 payload jsonb not null check(octet_length(payload::text)<1500000)
);
create table public.core_live(
 id int primary key check(id=1), revision integer not null, payload jsonb not null
);
alter table public.core_live enable row level security;
alter table public.core_history enable row level security;
revoke all on public.core_history,public.core_live from public,anon,authenticated;
grant select on public.core_live to anon,authenticated;
grant select,insert(revision,payload) on public.core_history to authenticated;
create policy published on public.core_live for select to anon,authenticated using (true);
create policy archive_owner on public.core_history for select to authenticated using ((select private.is_owner()));
create policy save_owner on public.core_history for insert to authenticated with check ((select private.is_owner()));
create function private.publish_catalog() returns trigger language plpgsql security definer set search_path='' as $$
declare p jsonb=new.payload; k text; items jsonb;
begin
 perform pg_advisory_xact_lock(495712);
 if new.revision<>coalesce((select revision from public.core_live where id=1),0)+1 then
  raise exception 'Revision conflict' using errcode='23505';
 end if;
 if jsonb_typeof(p->'topics') is distinct from 'object' or jsonb_typeof(p->'settings') is distinct from 'object' then raise exception 'Missing settings'; end if;
 foreach k in array array['works','playlist'] loop
  select jsonb_agg(item order by ord) into items from jsonb_array_elements(p->k) with ordinality a(item,ord)
   where not coalesce((item->>'hidden')::boolean,false);
  if items is null then raise exception 'Keep at least one public entry per collection'; end if;
  p=jsonb_set(p,array[k],items);
 end loop;
 insert into public.core_live values (1,new.revision,p)
 on conflict(id) do update set revision=excluded.revision,payload=excluded.payload;
 return new;
end $$;
revoke all on function private.publish_catalog() from public,anon,authenticated;
create trigger publish after insert on public.core_history for each row execute function private.publish_catalog();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('portfolio','portfolio',true,41943040,array['audio/mpeg','audio/wav','audio/x-wav','image/webp','image/jpeg','image/png']);
create policy portfolio_media on storage.objects for insert to authenticated
 with check(bucket_id='portfolio' and (select private.is_owner()) and name ~ '^[a-f0-9-]+[.](webp|png|jpg|mp3|wav)$');

create table private.visits(
 sid uuid primary key, visitor uuid not null, created timestamptz default now(), seen timestamptz default now(),
 country text, device text, browser text, load_ms int, seconds int, progress int, sound boolean,
 projects text[], links text[], errors int
);
create index visit_time on private.visits(created);
alter table private.visits enable row level security;
create function public.core_event(data jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if octet_length(data::text)>4096 then return; end if;
 insert into private.visits(sid,visitor,country,device,browser,load_ms,seconds,progress,sound,projects,links,errors)
 values ((data->>'sid')::uuid,(data->>'visitor')::uuid,left(data->>'country',2),left(data->>'device',12),left(data->>'browser',16),
 (data->>'load')::int,(data->>'seconds')::int,(data->>'progress')::int,(data->>'sound')::boolean,
 array(select jsonb_array_elements_text(data->'projects')),array(select jsonb_array_elements_text(data->'links')),(data->>'errors')::int)
 on conflict(sid) do update set seen=now(),seconds=excluded.seconds,progress=excluded.progress,
 sound=excluded.sound,projects=excluded.projects,links=excluded.links,errors=excluded.errors,load_ms=excluded.load_ms
 where private.visits.visitor=excluded.visitor and private.visits.seconds<=excluded.seconds;
 if random()<.01 then delete from private.visits where created<now()-interval '90 days'; end if;
end $$;
revoke all on function public.core_event(jsonb) from public,anon,authenticated;
grant execute on function public.core_event(jsonb) to service_role;
create function public.core_metrics(days int) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_owner() then raise exception 'Unauthorized' using errcode='42501'; end if;
 return (with v as (select * from private.visits where created>=now()-make_interval(days=>least(90,greatest(1,days))))
 select jsonb_build_object(
 'live',count(distinct visitor) filter(where seen>now()-interval '75 seconds'),
 'visitors',count(distinct visitor),'views',count(*),'duration',coalesce(round(avg(seconds)),0),
 'finished',count(*) filter(where progress>=98),'sound',count(*) filter(where sound),
 'load',round(avg(load_ms) filter(where load_ms>0)),'errors',coalesce(sum(errors),0),
 'daily',(select jsonb_object_agg(k,n) from (select (created at time zone 'Asia/Kolkata')::date k,count(*) n from v group by 1) a),
 'devices',(select jsonb_object_agg(k,n) from (select device k,count(*) n from v group by 1) a),
 'browsers',(select jsonb_object_agg(k,n) from (select browser k,count(*) n from v group by 1) a),
 'countries',(select jsonb_object_agg(k,n) from (select country k,count(*) n from v group by 1) a),
 'projects',(select jsonb_object_agg(k,n) from (select k,count(*) n from v,unnest(projects) k group by 1) a),
 'links',(select jsonb_object_agg(k,n) from (select k,count(*) n from v,unnest(links) k group by 1) a),
 'depth',(select jsonb_object_agg(k,n) from (select case when progress<15 then 'Opening' when progress<44 then 'Transformation' when progress<59 then 'Flight' when progress<82 then 'Gallery' when progress<98 then 'Return' else 'Contact' end k,count(*) n from v group by 1) a)
 ) from v);
end $$;
revoke all on function public.core_metrics(int) from public,anon;
grant execute on function public.core_metrics(int) to authenticated;
alter function public.core_metrics(int) set schema private;
create function public.core_metrics(days int) returns jsonb language sql stable security invoker set search_path='' as $$ select private.core_metrics(days) $$;
revoke all on function public.core_metrics(int) from public,anon;
grant execute on function public.core_metrics(int) to authenticated;
