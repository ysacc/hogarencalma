create schema if not exists hogar_private;
revoke all on schema hogar_private from public, anon;
grant usage on schema hogar_private to authenticated;

create table public.hogar_members (
 email text primary key check (email = lower(trim(email))),
 role text not null check (role in ('admin','coordinador')),
 active boolean not null default true
);
alter table public.hogar_members enable row level security;
revoke all on public.hogar_members from public, anon, authenticated;
grant select on public.hogar_members to authenticated;
create function hogar_private.is_member() returns boolean
language sql stable security definer set search_path = ''
as $$
 select exists (
   select 1 from auth.users u join public.hogar_members m on m.email=lower(u.email)
   where u.id=(select auth.uid()) and u.email_confirmed_at is not null
   and coalesce(u.is_anonymous,false)=false and m.active
 )
$$;
revoke all on function hogar_private.is_member() from public, anon;
grant execute on function hogar_private.is_member() to authenticated;
create policy "Members read own membership" on public.hogar_members for select to authenticated
 using ((select hogar_private.is_member()) and email=lower((select auth.jwt())->>'email'));

create table public.hogar_providers (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 1 and 100),
 phone text check (char_length(phone) <= 30),
 zones text check (char_length(zones) <= 250),
 active boolean not null default true,
 notes text check (char_length(notes) <= 1000),
 created_at timestamptz not null default now()
);
create table public.hogar_bookings (
 id uuid primary key default gen_random_uuid(),
 customer_name text not null check (char_length(trim(customer_name)) between 1 and 100),
 customer_phone text not null check (char_length(trim(customer_phone)) between 7 and 30),
 district text not null check (char_length(trim(district)) between 1 and 100),
 address_note text check (char_length(address_note) <= 250),
 service text not null check (service in ('Mantenimiento','Profunda','Recurrente')),
 service_date date not null,
 start_time time not null,
 duration_hours smallint not null default 4 check (duration_hours between 1 and 12),
 status text not null default 'consulta' check (status in ('consulta','cotizada','confirmada','en_curso','completada','cancelada')),
 provider_id uuid references public.hogar_providers(id),
 price numeric(10,2) check (price >= 0),
 provider_cost numeric(10,2) check (provider_cost >= 0),
 paid numeric(10,2) not null default 0 check (paid >= 0 and (price is null and paid = 0 or price is not null and paid <= price)),
 notes text check (char_length(notes)<=1500),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (status not in ('confirmada','en_curso','completada') or (provider_id is not null and price is not null and provider_cost is not null))
);
create index hogar_bookings_date_idx on public.hogar_bookings(service_date,start_time);
create index hogar_bookings_provider_idx on public.hogar_bookings(provider_id);
create extension if not exists btree_gist with schema extensions;
alter table public.hogar_bookings add constraint hogar_provider_no_overlap exclude using gist
 (provider_id with =, tsrange(service_date + start_time, service_date + start_time + (duration_hours * interval '1 hour'), '[)') with &&)
 where (status in ('confirmada','en_curso','completada'));
create function hogar_private.touch_booking() returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at=now(); return new; end; $$;
revoke all on function hogar_private.touch_booking() from public, anon, authenticated;
create trigger hogar_touch_booking before update on public.hogar_bookings for each row execute function hogar_private.touch_booking();
alter table public.hogar_providers enable row level security;
alter table public.hogar_bookings enable row level security;
revoke all on public.hogar_providers,public.hogar_bookings from public,anon,authenticated;
grant select,insert,update on public.hogar_providers,public.hogar_bookings to authenticated;
create policy "member read providers" on public.hogar_providers for select to authenticated using ((select hogar_private.is_member()));
create policy "member add providers" on public.hogar_providers for insert to authenticated with check ((select hogar_private.is_member()));
create policy "member edit providers" on public.hogar_providers for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create policy "member read bookings" on public.hogar_bookings for select to authenticated using ((select hogar_private.is_member()));
create policy "member add bookings" on public.hogar_bookings for insert to authenticated with check ((select hogar_private.is_member()));
create policy "member edit bookings" on public.hogar_bookings for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
