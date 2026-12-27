-- Managed website media: drafts and file objects remain private.
create table public.hogar_website_videos(
 id uuid primary key,
 locale text not null check(locale in ('es','en','de')),
 title text not null check(length(trim(title)) between 2 and 100),
 description text not null check(length(trim(description)) between 2 and 500),
 transcript text not null default '' check(length(transcript)<=3000),
 video_path text not null unique check(video_path=id::text||'/video.mp4'),
 poster_path text unique check(poster_path is null or poster_path in (id::text||'/poster.jpg',id::text||'/poster.png',id::text||'/poster.webp')),
 status text not null default 'draft' check(status in ('draft','published')),
 created_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp(),
 published_at timestamptz,
 check((status='published')=(published_at is not null)),
 check(status='draft' or length(trim(transcript))>=2)
);
create index hogar_website_videos_public_idx on public.hogar_website_videos(locale,published_at desc,id) where status='published';
alter table public.hogar_website_videos enable row level security;
revoke all on public.hogar_website_videos from public,anon,authenticated;
grant select on public.hogar_website_videos to anon,authenticated;
grant insert(id,locale,title,description,transcript,video_path,poster_path),update(locale,title,description,transcript,status),delete on public.hogar_website_videos to authenticated;
create policy "public reads published website videos" on public.hogar_website_videos for select to anon,authenticated using(status='published');
create policy "admins read all website videos" on public.hogar_website_videos for select to authenticated using((select hogar_private.is_admin()));
create policy "admins add draft website videos" on public.hogar_website_videos for insert to authenticated with check(status='draft' and (select hogar_private.is_admin()));
create policy "admins edit website videos" on public.hogar_website_videos for update to authenticated using((select hogar_private.is_admin())) with check((select hogar_private.is_admin()));
create policy "admins delete draft website videos" on public.hogar_website_videos for delete to authenticated using(status='draft' and (select hogar_private.is_admin()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('limpiago-website-videos','limpiago-website-videos',false,41943040,array['video/mp4','image/jpeg','image/png','image/webp']);

create policy "admins upload website video objects" on storage.objects for insert to authenticated with check(
 bucket_id='limpiago-website-videos' and (select hogar_private.is_admin()) and
 name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(video[.]mp4|poster[.](jpg|png|webp))$'
);
create policy "admins read private website video objects" on storage.objects for select to authenticated using(
 bucket_id='limpiago-website-videos' and (select hogar_private.is_admin())
);
create policy "public reads published website video objects" on storage.objects for select to anon,authenticated using(
 bucket_id='limpiago-website-videos' and exists(
 select 1 from public.hogar_website_videos v where v.status='published' and (v.video_path=storage.objects.name or v.poster_path=storage.objects.name)
 )
);
-- No overwrites. An object may be removed only after its draft record has been deleted.
create policy "admins remove unreferenced website video objects" on storage.objects for delete to authenticated using(
 bucket_id='limpiago-website-videos' and (select hogar_private.is_admin()) and not exists(
 select 1 from public.hogar_website_videos v where v.video_path=storage.objects.name or v.poster_path=storage.objects.name
 )
);

-- Keep dates and file existence authoritative at the database rather than trusting the browser.
create function hogar_private.validate_website_video() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
  if new.status<>'draft' then raise exception 'Initial upload must be a draft' using errcode='23514';end if;
  new.published_at:=null;
 elsif new.status='published' and old.status='draft' then
  new.published_at:=clock_timestamp();
 elsif new.status='draft' then
  new.published_at:=null;
 end if;
 if tg_op='INSERT' or new.status='published' then
  if not exists(select 1 from storage.objects where bucket_id='limpiago-website-videos' and name=new.video_path)
   or (new.poster_path is not null and not exists(select 1 from storage.objects where bucket_id='limpiago-website-videos' and name=new.poster_path))
  then raise exception 'Video assets not found' using errcode='23514'; end if;
 end if;
 new.updated_at:=clock_timestamp();
 return new;
end;$$;
revoke all on function hogar_private.validate_website_video() from public,anon,authenticated;
create trigger hogar_validate_website_video before insert or update on public.hogar_website_videos for each row execute function hogar_private.validate_website_video();
create trigger hogar_audit_operation after insert or update or delete on public.hogar_website_videos for each row execute function hogar_private.audit_operation();
