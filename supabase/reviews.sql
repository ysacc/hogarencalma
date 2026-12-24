create table public.hogar_reviews (
 booking_id uuid primary key references public.hogar_bookings(id),
 provider_id uuid not null references public.hogar_providers(id),
 token uuid not null unique default gen_random_uuid(),
 expires_at timestamptz not null default now()+interval '14 days',
 submitted_at timestamptz,
 quality smallint check(quality between 1 and 5),
 punctuality smallint check(punctuality between 1 and 5),
 detail smallint check(detail between 1 and 5),
 courtesy smallint check(courtesy between 1 and 5),
 care smallint check(care between 1 and 5),
 repeat_service boolean,
 comment text check(char_length(comment)<=1000),
 score numeric generated always as ((quality*35+punctuality*20+detail*20+courtesy*15+care*10)/100.0) stored,
 check(submitted_at is null or (quality is not null and punctuality is not null and detail is not null and courtesy is not null and care is not null and repeat_service is not null))
);
alter table public.hogar_reviews enable row level security;
revoke all on public.hogar_reviews from public,anon,authenticated;
grant select on public.hogar_reviews to authenticated;
create policy "member read reviews" on public.hogar_reviews for select to authenticated using ((select hogar_private.is_member()));
create function public.hogar_issue_review(p_booking uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare v_token uuid; v_provider uuid;
begin
 if not hogar_private.is_member() then raise exception 'access denied' using errcode='42501'; end if;
 select provider_id into v_provider from public.hogar_bookings where id=p_booking and status='completada' for update;
 if v_provider is null then raise exception 'service not completed'; end if;
 insert into public.hogar_reviews(booking_id,provider_id) values(p_booking,v_provider)
 on conflict(booking_id) do nothing;
 select token into v_token from public.hogar_reviews where booking_id=p_booking and submitted_at is null and expires_at>now() and provider_id=v_provider;
 return v_token;
end $$;
revoke all on function public.hogar_issue_review(uuid) from public,anon,authenticated;
grant execute on function public.hogar_issue_review(uuid) to authenticated;
create function public.hogar_submit_review(p_token uuid,p_quality smallint,p_punctuality smallint,p_detail smallint,p_courtesy smallint,p_care smallint,p_repeat boolean,p_comment text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_token is null or p_quality is null or p_punctuality is null or p_detail is null or p_courtesy is null or p_care is null or p_repeat is null or char_length(coalesce(p_comment,''))>1000 then return false; end if;
 if not (p_quality between 1 and 5 and p_punctuality between 1 and 5 and p_detail between 1 and 5 and p_courtesy between 1 and 5 and p_care between 1 and 5) then return false; end if;
 update public.hogar_reviews r set quality=p_quality,punctuality=p_punctuality,detail=p_detail,courtesy=p_courtesy,care=p_care,repeat_service=p_repeat,comment=nullif(trim(p_comment),''),submitted_at=now()
 where r.token=p_token and r.submitted_at is null and r.expires_at>now() and exists(select 1 from public.hogar_bookings b where b.id=r.booking_id and b.status='completada' and b.provider_id=r.provider_id);
 return found;
end $$;
revoke all on function public.hogar_submit_review(uuid,smallint,smallint,smallint,smallint,smallint,boolean,text) from public,anon,authenticated;
grant execute on function public.hogar_submit_review(uuid,smallint,smallint,smallint,smallint,smallint,boolean,text) to anon,authenticated;
