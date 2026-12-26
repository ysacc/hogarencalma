alter table public.hogar_bookings add column recurring_plan_id uuid, add column occurrence_date date;
create table public.hogar_recurring_plans (
 id uuid primary key default gen_random_uuid(),
 source_booking_id uuid not null unique references public.hogar_bookings(id) on delete restrict,
 anchor_date date not null,
 cadence text not null check(cadence in ('weekly','fortnightly','monthly')),
 preferred_provider_id uuid references public.hogar_providers(id) on delete restrict,
 start_time time not null,
 duration_hours smallint not null check(duration_hours between 1 and 12),
 preferences text not null default '' check(length(preferences)<=500),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.hogar_recurring_plans enable row level security;
revoke all on public.hogar_recurring_plans from public,anon,authenticated;
grant select on public.hogar_recurring_plans to authenticated;
grant insert(source_booking_id,anchor_date,cadence,preferred_provider_id,start_time,duration_hours,preferences) on public.hogar_recurring_plans to authenticated;
grant update(active) on public.hogar_recurring_plans to authenticated;
create policy "members read recurring plans" on public.hogar_recurring_plans for select to authenticated using ((select hogar_private.is_member()));
create policy "members add recurring plans" on public.hogar_recurring_plans for insert to authenticated with check ((select hogar_private.is_member()) and anchor_date >= (now() at time zone 'America/Lima')::date and anchor_date <= (now() at time zone 'America/Lima')::date+365 and exists(select 1 from public.hogar_bookings b where b.id=source_booking_id and b.status in ('confirmada','completada') and anchor_date>b.service_date and b.recurring_plan_id is null));
create policy "members pause recurring plans" on public.hogar_recurring_plans for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));

alter table public.hogar_bookings add constraint hogar_bookings_recurring_plan_fk foreign key(recurring_plan_id) references public.hogar_recurring_plans(id) on delete restrict, add constraint hogar_bookings_recurring_pair check((recurring_plan_id is null)=(occurrence_date is null)), add constraint hogar_bookings_unique_occurrence unique(recurring_plan_id,occurrence_date);
create function hogar_private.guard_recurring_identity() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.recurring_plan_id is distinct from old.recurring_plan_id or new.occurrence_date is distinct from old.occurrence_date then raise exception 'Recurring visit identity is immutable' using errcode='23514';end if;
 return new;
end;$$;
revoke all on function hogar_private.guard_recurring_identity() from public,anon,authenticated;
create trigger hogar_recurring_identity_guard before update of recurring_plan_id,occurrence_date on public.hogar_bookings for each row execute function hogar_private.guard_recurring_identity();
create function public.hogar_generate_recurring_visits(p_plan uuid,p_until date) returns integer language plpgsql security invoker set search_path='' as $$
declare p public.hogar_recurring_plans%rowtype; b public.hogar_bookings%rowtype; today date := (now() at time zone 'America/Lima')::date; inserted integer;
begin
 if not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501'; end if;
 if p_until is null or p_until<today or p_until>today+90 then raise exception 'Invalid generation horizon' using errcode='23514';end if;
 select * into p from public.hogar_recurring_plans where id=p_plan for update;
 if not found or not p.active then raise exception 'Plan unavailable or paused' using errcode='23514';end if;
 select * into b from public.hogar_bookings where id=p.source_booking_id for share;
 if not found or b.status not in ('confirmada','completada') then raise exception 'Source booking not eligible' using errcode='23514';end if;
 insert into public.hogar_bookings(customer_name,customer_phone,district,address_note,service,service_date,start_time,duration_hours,status,preferred_language,notes,paid,tracking_code,recurring_plan_id,occurrence_date)
 select b.customer_name,b.customer_phone,b.district,b.address_note,'Recurrente',d,p.start_time,p.duration_hours,'consulta',b.preferred_language,
 left('Visita recurrente pendiente de confirmar. Preferencias: '||p.preferences,1500),0,'LG-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),p.id,d
 from (select today+i as d from pg_catalog.generate_series(0,p_until-today) as g(i)) dates
 where d>=p.anchor_date and (
 (p.cadence='weekly' and (d-p.anchor_date)%7=0) or
 (p.cadence='fortnightly' and (d-p.anchor_date)%14=0) or
 (p.cadence='monthly' and extract(day from d)=least(extract(day from p.anchor_date),extract(day from (date_trunc('month',d::timestamp)+interval '1 month - 1 day'))))
 )
 on conflict (recurring_plan_id,occurrence_date) do nothing;
 get diagnostics inserted=row_count;return inserted;
end;$$;
revoke all on function public.hogar_generate_recurring_visits(uuid,date) from public,anon,authenticated;
grant execute on function public.hogar_generate_recurring_visits(uuid,date) to authenticated;
