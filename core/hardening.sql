-- Run once, after schema.sql. Validate all existing revisions before enforcing on new saves.
create or replace function private.is_owner() returns boolean language sql stable
security definer set search_path='' as $$
 select exists(
  select 1 from auth.users u join private.owner o on o.email=lower(u.email)
  join auth.sessions s on s.user_id=u.id and s.id::text=auth.jwt()->>'session_id'
  where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null
   and (u.banned_until is null or u.banned_until<now()) and not u.is_anonymous
   and (s.not_after is null or s.not_after>now())
   and (not exists(select 1 from auth.mfa_factors f where f.user_id=u.id and f.status='verified')
        or (auth.jwt()->>'aal'='aal2' and s.aal::text='aal2')))
$$;
create function public.core_authorized() returns boolean language sql stable security invoker
 set search_path='' as $$ select private.is_owner() $$;
revoke all on function public.core_authorized() from public,anon;
grant execute on function public.core_authorized() to authenticated;

-- Keep new objects private. Browsers can sign previews as owner but cannot directly write.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('core-vault','core-vault',false,41943040,array['image/jpeg','image/png','image/webp','audio/mpeg','audio/wav']);
create policy vault_preview on storage.objects for select to authenticated
 using(bucket_id='core-vault' and (select private.is_owner()));
create function public.core_media_visible(filename text) returns boolean language sql stable
security invoker set search_path='' as $$
 select exists(select 1 from public.core_live l,
 lateral jsonb_array_elements((l.payload->'works') || (l.payload->'playlist')) item
 where coalesce(item->>'cover',item->>'file') =
 'https://azukjaaylynlctwogust.supabase.co/functions/v1/media/'||filename)
$$;
revoke all on function public.core_media_visible(text) from public,anon,authenticated;
grant execute on function public.core_media_visible(text) to service_role;

create function private.validate_catalog(p jsonb) returns void language plpgsql
security invoker set search_path='' as $$
declare
 k text; r jsonb; f text; v text; m boolean; id text; media text;
 base constant text := 'https://azukjaaylynlctwogust.supabase.co/functions/v1/media/';
begin
 if jsonb_typeof(p) is distinct from 'object' or not p ?& array['works','playlist','topics','settings']
    or p-array['works','playlist','topics','settings'] <> '{}'::jsonb
    or jsonb_typeof(p->'settings')<>'object' or jsonb_typeof(p->'topics')<>'object'
 then raise exception 'Invalid catalog'; end if;
 r:=p->'settings';
 if not r ?& array['title','contact','quote','metrics'] or r-array['title','contact','quote','metrics'] <> '{}'::jsonb
   or jsonb_typeof(r->'metrics')<>'boolean' or jsonb_typeof(r->'title')<>'string'
   or jsonb_typeof(r->'contact')<>'string' or jsonb_typeof(r->'quote')<>'string'
   or length(trim(r->>'title')) not between 1 and 200 or length(r->>'quote') not between 1 and 200
 then raise exception 'Invalid settings'; end if;
 if not (p->'topics' ?& array['unknown','bio','projects']) then raise exception 'Missing responses'; end if;
 for k,r in select key,value from jsonb_each(p->'topics') loop
   if k !~ '^[a-z][a-z0-9_]{0,39}$' or jsonb_typeof(r)<>'array' or jsonb_array_length(r)<>4
      or exists(select 1 from jsonb_array_elements(r) e where jsonb_typeof(e)<>'string')
      or length(r->>0)>120 or length(r->>1) not between 1 and 800
      or (r->>2) !~ '^[a-z0-9_-]{1,50}$' or (r->>3) !~ '^[a-z0-9_-]{1,50}$'
   then raise exception 'Invalid response'; end if;
 end loop;
 for v in select p->'settings'->>'contact' union all
   select a->>'live' from jsonb_array_elements(p->'works') a where coalesce(a->>'live','')<>''
   union all select b->>'link' from jsonb_array_elements(p->'playlist') b where coalesce(b->>'link','')<>''
   union all select c->>'watch' from jsonb_array_elements(p->'playlist') c where coalesce(c->>'watch','')<>''
 loop
   if length(v)>2048 or v !~ '^https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?([/?#][^[:space:][:cntrl:]]*)?$'
     or position(chr(92) in v)>0 then raise exception 'Invalid HTTPS URL'; end if;
 end loop;
 foreach k in array array['works','playlist'] loop
   m:=k='playlist'; id:=case when m then 'slug' else 'art' end;
   if jsonb_typeof(p->k)<>'array' or jsonb_array_length(p->k) not between 1 and 500
     or exists(select 1 from jsonb_array_elements(p->k) e group by e->>id having count(*)>1)
   then raise exception 'Invalid collection or duplicate identifier'; end if;
   for r in select value from jsonb_array_elements(p->k) loop
     if jsonb_typeof(r)<>'object' or coalesce(r->>id,'') !~ '^[a-z0-9-]{1,50}$'
       or (r ? 'hidden' and jsonb_typeof(r->'hidden')<>'boolean')
       or (r ? 'bytesStored' and (jsonb_typeof(r->'bytesStored')<>'number' or (r->>'bytesStored')::numeric not between 1 and 41943040))
     then raise exception 'Invalid entry'; end if;
     if m then
       if r-array['slug','name','artist','credit','link','watch','fade','level','join','duration','file','hidden','bytesStored'] <> '{}'::jsonb
         or not r ?& array['fade','level','join','slug','name','artist','credit']
         or jsonb_typeof(r->'level')<>'number' or (r->>'level')::numeric not between 0 and 1
         or jsonb_typeof(r->'fade')<>'number' or (r->>'fade')::numeric not between 0.5 and 12
         or jsonb_typeof(r->'join')<>'number' or (r->>'join')::numeric <= (r->>'fade')::numeric
         or (r ? 'duration' and (jsonb_typeof(r->'duration')<>'number' or (r->>'duration')::numeric<=0))
       then raise exception 'Invalid track'; end if;
     else
       if r-array['art','group','demo','name','question','kind','repo','live','brief','decision','alt','cover','hidden','bytesStored'] <> '{}'::jsonb
        or not r ?& array['art','group','name','question','kind','repo','brief','decision']
        or (r ? 'demo' and jsonb_typeof(r->'demo')<>'boolean')
        or (r->>'group') not in ('Apps','Web','Data','Code')
        or (r->>'repo') !~ '^([A-Za-z0-9-]{1,39}/)?[A-Za-z0-9_.-]{1,100}$' or r->>'repo' ~ '(^|/)[.]+$'
       then raise exception 'Invalid project'; end if;
     end if;
     for f in select jsonb_object_keys(r-array['demo','hidden','level','fade','join','duration','bytesStored']) loop
       if jsonb_typeof(r->f)<>'string' or (f not in ('link','watch','live','alt') and trim(r->>f)='')
          or length(r->>f)>(case when f in ('name','kind') then 100 when f='question' then 200
           when f in ('decision','brief','alt') then 800 else 2048 end)
       then raise exception 'Invalid text field'; end if;
     end loop;
     media:=coalesce(r->>'cover',r->>'file');
     if media is not null then
       v:=substr(media,length(base)+1);
       if not starts_with(media,base) or v !~ '^[a-f0-9-]{36}[.](png|webp|jpg|wav|mp3)$'
        or (v ~ '[.](wav|mp3)$')<>m
        or not exists(select 1 from storage.objects where bucket_id='core-vault' and name=v)
       then raise exception 'Unknown media'; end if;
     end if;
   end loop;
 end loop;
end $$;
revoke all on function private.validate_catalog(jsonb) from public,anon,authenticated;
do $$ declare r record; begin
 for r in select payload from public.core_history loop perform private.validate_catalog(r.payload); end loop;
end $$;
create function private.check_release() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not private.is_owner() then raise exception 'Unauthorized' using errcode='42501'; end if;
 perform private.validate_catalog(new.payload);
 return new;
end $$;
revoke all on function private.check_release() from public,anon,authenticated;
create trigger check_release before insert on public.core_history for each row execute function private.check_release();
