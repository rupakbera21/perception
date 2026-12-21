-- One database operation per event. The source identifier rotates each minute.
create table private.traffic (
 minute timestamptz not null, source text not null, events int not null, blocked int not null default 0,
 primary key(minute,source)
);
alter table private.traffic enable row level security;
revoke all on private.traffic from public,anon,authenticated;
-- Preserve the existing writer for the cutover. Retire the old gateway separately.
create function public.collect_visit(data jsonb, source_key text) returns boolean
 language plpgsql security definer set search_path='' as $$
declare stamp timestamptz:=date_trunc('minute',now()); allowed boolean;
begin
 if source_key is null or source_key !~ '^[a-f0-9]{64}$' or data is null or octet_length(data::text)>4096
 then return false; end if;
 if not exists(select 1 from public.core_live where payload->'settings'->'metrics'='true'::jsonb)
 then return true; end if;
 insert into private.traffic as t (minute,source,events) values (stamp,source_key,1)
 on conflict(minute,source) do update set
 events=least(81,t.events+1), blocked=t.blocked+case when t.events>=80 then 1 else 0 end
 returning events<=80 into allowed;
 if not allowed then return false; end if;
 perform public.core_event(data);
 return true;
end $$;
revoke all on function public.collect_visit(jsonb,text) from public,anon,authenticated;
grant execute on function public.collect_visit(jsonb,text) to service_role;

create function private.security_overview() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_owner() then raise exception 'Unauthorized' using errcode='42501'; end if;
 return jsonb_build_object(
  'factors',(select count(*) from auth.mfa_factors where user_id=auth.uid() and status='verified'),
  'sessions',(select count(*) from auth.sessions where user_id=auth.uid() and created_at>now()-interval '1 hour'),
  'blocked',(select coalesce(sum(blocked),0) from private.traffic where minute>now()-interval '24 hours'),
  'saves',(select count(*) from public.core_history where saved>now()-interval '1 hour'),
  'last',(select max(saved) from public.core_history)
 );
end $$;
revoke all on function private.security_overview() from public,anon;
grant execute on function private.security_overview() to authenticated;
create function public.security_overview() returns jsonb language sql stable security invoker set search_path='' as $$ select private.security_overview() $$;
revoke all on function public.security_overview() from public,anon;
grant execute on function public.security_overview() to authenticated;
create or replace function public.core_event(data jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if octet_length(data::text)>4096 then return; end if;
 insert into private.visits(sid,visitor,country,device,browser,load_ms,seconds,progress,sound,projects,links,errors)
 values ((data->>'sid')::uuid,(data->>'visitor')::uuid,left(data->>'country',2),left(data->>'device',12),left(data->>'browser',16),
 (data->>'load')::int,(data->>'seconds')::int,(data->>'progress')::int,(data->>'sound')::boolean,
 array(select jsonb_array_elements_text(data->'projects')),array(select jsonb_array_elements_text(data->'links')),(data->>'errors')::int)
 on conflict(sid) do update set seen=now(),seconds=excluded.seconds,progress=excluded.progress,
 sound=excluded.sound,projects=excluded.projects,links=excluded.links,errors=excluded.errors,load_ms=excluded.load_ms
 where private.visits.visitor=excluded.visitor and private.visits.seconds<=excluded.seconds;

end $$;
-- Existing analytics are grandfathered. Only expire new visits and short-lived counters.
create extension if not exists pg_cron;
do $$ begin
 perform cron.schedule('core-retention','17 3 * * *',format(
  'delete from private.traffic where minute < now()-interval ''25 hours'';
   delete from private.visits where created >= %L::timestamptz and created < now()-interval ''90 days'';',now()));
end $$;
