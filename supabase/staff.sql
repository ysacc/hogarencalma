create table public.hogar_staff_access (
 provider_id uuid primary key references public.hogar_providers(id),
 email text not null unique check(email=lower(trim(email)) and char_length(email) between 3 and 254),
 active boolean not null default true
);
alter table public.hogar_staff_access enable row level security;
revoke all on public.hogar_staff_access from public,anon,authenticated;
grant select,insert,update on public.hogar_staff_access to authenticated;
create policy "members manage staff access" on public.hogar_staff_access for all to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create table public.hogar_staff_clock (
 booking_id uuid primary key references public.hogar_bookings(id),
 provider_id uuid not null references public.hogar_providers(id),
 started_at timestamptz not null default now(),
 ended_at timestamptz,
 check(ended_at is null or ended_at>started_at)
);
alter table public.hogar_staff_clock enable row level security;
revoke all on public.hogar_staff_clock from public,anon,authenticated;
grant select on public.hogar_staff_clock to authenticated;
create policy "members read clock" on public.hogar_staff_clock for select to authenticated using ((select hogar_private.is_member()));
create unique index hogar_one_open_clock on public.hogar_staff_clock(provider_id) where ended_at is null;
create function hogar_private.staff_id() returns uuid language sql stable security definer set search_path='' as $$
 select a.provider_id from public.hogar_staff_access a join auth.users u on lower(u.email)=a.email join public.hogar_providers p on p.id=a.provider_id
 where u.id=(select auth.uid()) and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and a.active and p.active
$$;
revoke all on function hogar_private.staff_id() from public,anon,authenticated;
create function public.hogar_staff_dashboard() returns jsonb language plpgsql security definer set search_path='' as $$
declare v uuid:=hogar_private.staff_id();
begin
 if v is null then raise exception 'access denied' using errcode='42501'; end if;
 return jsonb_build_object('name',(select name from public.hogar_providers where id=v),
 'services',coalesce((select jsonb_agg(jsonb_build_object('id',b.id,'district',b.district,'service',b.service,'date',b.service_date,'time',b.start_time,'duration',b.duration_hours,'status',b.status,'started_at',c.started_at,'ended_at',c.ended_at,'hours',case when t.booking_id is not null then extract(epoch from t.ended_at-t.started_at)/3600-t.break_minutes/60.0 end,'agreed_cost',b.provider_cost) order by b.service_date desc,b.start_time desc) from public.hogar_bookings b left join public.hogar_staff_clock c on c.booking_id=b.id and c.provider_id=v left join public.hogar_time_entries t on t.booking_id=b.id where b.provider_id=v and b.status in ('confirmada','en_curso','completada') and b.service_date>=((now() at time zone 'America/Lima')::date-90)), '[]'::jsonb),
 'reputation',(select jsonb_build_object('count',count(*),'average',round(avg(score),2),'quality',round(avg(quality),2),'punctuality',round(avg(punctuality),2),'detail',round(avg(detail),2),'courtesy',round(avg(courtesy),2),'care',round(avg(care),2)) from public.hogar_reviews where provider_id=v and submitted_at is not null));
end $$;
revoke all on function public.hogar_staff_dashboard() from public,anon,authenticated;
grant execute on function public.hogar_staff_dashboard() to authenticated;
create function public.hogar_staff_clock_action(p_booking uuid,p_action text,p_break integer default 0) returns boolean language plpgsql security definer set search_path='' as $$
declare v uuid:=hogar_private.staff_id(); v_b public.hogar_bookings%rowtype; v_c public.hogar_staff_clock%rowtype;
begin
 if v is null then raise exception 'access denied' using errcode='42501'; end if;
 select * into v_b from public.hogar_bookings where id=p_booking and provider_id=v for update;
 if not found or v_b.status not in ('confirmada','en_curso') then return false; end if;
 if p_action='start' then
 if v_b.service_date<>(now() at time zone 'America/Lima')::date or exists(select 1 from public.hogar_time_entries where booking_id=p_booking) then return false; end if;
 insert into public.hogar_staff_clock(booking_id,provider_id) values(p_booking,v) on conflict do nothing;
 return found;
 elsif p_action='finish' then
 select * into v_c from public.hogar_staff_clock where booking_id=p_booking and provider_id=v and ended_at is null for update;
 if not found or p_break is null or p_break<0 or now()-v_c.started_at>interval '24 hours' or extract(epoch from now()-v_c.started_at)/60<=p_break then return false; end if;
 insert into public.hogar_time_entries(booking_id,started_at,ended_at,break_minutes) values(p_booking,v_c.started_at,now(),p_break) on conflict do nothing;
 if not found then return false; end if;
 update public.hogar_staff_clock set ended_at=now() where booking_id=p_booking;
 return true;
 end if;
 return false;
end $$;
revoke all on function public.hogar_staff_clock_action(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.hogar_staff_clock_action(uuid,text,integer) to authenticated;
