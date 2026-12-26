create table public.hogar_availability_blocks (
 id uuid primary key default gen_random_uuid(),
 provider_id uuid not null references public.hogar_providers(id) on delete cascade,
 starts_at timestamp without time zone not null,
 ends_at timestamp without time zone not null,
 reason text not null check(length(trim(reason)) between 1 and 180),
 created_at timestamptz not null default now(),
 constraint hogar_availability_period check(ends_at>starts_at and ends_at<=starts_at+interval '31 days')
);
create index hogar_availability_provider_start_idx on public.hogar_availability_blocks(provider_id,starts_at);
alter table public.hogar_availability_blocks enable row level security;
revoke all on public.hogar_availability_blocks from public,anon,authenticated;
grant select,delete on public.hogar_availability_blocks to authenticated;
grant insert(provider_id,starts_at,ends_at,reason) on public.hogar_availability_blocks to authenticated;
grant select on public.hogar_availability_blocks to service_role;
create policy "members read availability" on public.hogar_availability_blocks for select to authenticated using ((select hogar_private.is_member()));
create policy "members add availability" on public.hogar_availability_blocks for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members remove availability" on public.hogar_availability_blocks for delete to authenticated using ((select hogar_private.is_member()));
create function hogar_private.guard_availability_block() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.provider_id::text,918271));
 if exists(select 1 from public.hogar_bookings b where b.provider_id=new.provider_id and b.status in ('confirmada','en_curso','completada') and b.service_date+b.start_time<new.ends_at and b.service_date+b.start_time+b.duration_hours*interval '1 hour'>new.starts_at) then raise exception 'Availability conflicts with assigned booking' using errcode='23P01';end if;
 if exists(select 1 from public.hogar_availability_blocks b where b.provider_id=new.provider_id and b.starts_at<new.ends_at and b.ends_at>new.starts_at) then raise exception 'Availability overlaps existing block' using errcode='23P01';end if;
 return new;
end;$$;
revoke all on function hogar_private.guard_availability_block() from public,anon,authenticated;
create trigger hogar_availability_block_guard before insert on public.hogar_availability_blocks for each row execute function hogar_private.guard_availability_block();
create function hogar_private.guard_booking_availability() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.provider_id is null or new.status not in ('confirmada','en_curso','completada') then return new;end if;
 if tg_op='UPDATE' then
 if old.status in ('confirmada','en_curso','completada') and new.provider_id is not distinct from old.provider_id and new.service_date is not distinct from old.service_date and new.start_time is not distinct from old.start_time and new.duration_hours is not distinct from old.duration_hours then return new;end if;
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.provider_id::text,918271));
 if exists(select 1 from public.hogar_availability_blocks a where a.provider_id=new.provider_id and a.starts_at<new.service_date+new.start_time+new.duration_hours*interval '1 hour' and a.ends_at>new.service_date+new.start_time) then raise exception 'Provider unavailable' using errcode='23P01';end if;
 return new;
end;$$;
revoke all on function hogar_private.guard_booking_availability() from public,anon,authenticated;
create trigger hogar_booking_availability_guard before insert or update on public.hogar_bookings for each row execute function hogar_private.guard_booking_availability();
