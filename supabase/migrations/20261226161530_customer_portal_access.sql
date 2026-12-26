create table public.hogar_customer_access (
 booking_id uuid primary key references public.hogar_bookings(id) on delete cascade,
 email text not null check(email=lower(trim(email)) and length(email) between 5 and 254 and position('@' in email)>1),
 active boolean not null default true,
 updated_at timestamptz not null default now()
);
create index hogar_customer_access_email_idx on public.hogar_customer_access(email) where active;
alter table public.hogar_customer_access enable row level security;
revoke all on public.hogar_customer_access from public,anon,authenticated;
grant select,insert,update on public.hogar_customer_access to authenticated;
create policy "members read customer access" on public.hogar_customer_access for select to authenticated using ((select hogar_private.is_member()));
create policy "members add customer access" on public.hogar_customer_access for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members edit customer access" on public.hogar_customer_access for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create function hogar_private.customer_dashboard() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(s) order by s.service_date desc,s.id),'[]'::jsonb)
 from (
  select b.id,b.tracking_code,b.district,b.service,b.service_date,
   case when b.status in ('confirmada','en_curso','completada') then b.start_time else null end as start_time,
   case when b.status in ('confirmada','en_curso','completada') then b.duration_hours else null end as duration_hours,
   b.status,b.price,b.paid
  from public.hogar_bookings b
  join public.hogar_customer_access a on a.booking_id=b.id and a.active
  join auth.users u on lower(u.email)=a.email
  where u.id=(select auth.uid()) and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
  order by b.service_date desc,b.id limit 200
 ) s
$$;
revoke all on function hogar_private.customer_dashboard() from public,anon,authenticated;
grant execute on function hogar_private.customer_dashboard() to authenticated;
create function public.hogar_customer_dashboard() returns jsonb language sql stable security invoker set search_path='' as $$
 select hogar_private.customer_dashboard()
$$;
revoke all on function public.hogar_customer_dashboard() from public,anon,authenticated;
grant execute on function public.hogar_customer_dashboard() to authenticated;
