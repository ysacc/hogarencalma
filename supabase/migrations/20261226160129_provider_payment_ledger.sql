create table public.hogar_provider_payments (
 id uuid primary key,
 booking_id uuid not null references public.hogar_bookings(id) on delete restrict,
 provider_id uuid not null references public.hogar_providers(id) on delete restrict,
 amount numeric(12,2) not null check(amount>0 and amount<='99999999.99'::numeric),
 paid_on date not null,
 method text not null check(method in ('transferencia','efectivo','yape','plin','otro')),
 reference text not null check(length(trim(reference)) between 1 and 120),
 created_at timestamptz not null default now()
);
create index hogar_provider_payments_booking_idx on public.hogar_provider_payments(booking_id);
create index hogar_provider_payments_provider_idx on public.hogar_provider_payments(provider_id,paid_on);
alter table public.hogar_provider_payments enable row level security;
revoke all on public.hogar_provider_payments from public,anon,authenticated;
grant select on public.hogar_provider_payments to authenticated;
grant insert(id,booking_id,provider_id,amount,paid_on,method,reference) on public.hogar_provider_payments to authenticated;
create policy "member or own staff read payments" on public.hogar_provider_payments for select to authenticated using ((select hogar_private.is_member()) or provider_id=(select hogar_private.staff_id()));
create policy "member record payments" on public.hogar_provider_payments for insert to authenticated with check ((select hogar_private.is_member()));
create function hogar_private.validate_provider_payment() returns trigger language plpgsql security invoker set search_path='' as $$
declare b public.hogar_bookings%rowtype; total numeric;
begin
 if not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501'; end if;
 select * into b from public.hogar_bookings where id=new.booking_id for update;
 if not found or b.provider_id is distinct from new.provider_id or b.status<>'completada' or b.provider_cost is null or new.paid_on < b.service_date or new.paid_on > (now() at time zone 'America/Lima')::date then raise exception 'Invalid settlement' using errcode='23514'; end if;
 select coalesce(sum(amount),0) into total from public.hogar_provider_payments where booking_id=b.id;
 if total+new.amount>b.provider_cost then raise exception 'Payment exceeds agreed amount' using errcode='23514'; end if;
 return new;
end;$$;
revoke all on function hogar_private.validate_provider_payment() from public,anon,authenticated;
create trigger hogar_provider_payment_guard before insert on public.hogar_provider_payments for each row execute function hogar_private.validate_provider_payment();
create function hogar_private.protect_paid_booking() returns trigger language plpgsql security invoker set search_path='' as $$
declare total numeric;
begin
 if new.provider_id is not distinct from old.provider_id and new.status is not distinct from old.status and new.provider_cost is not distinct from old.provider_cost and new.service_date is not distinct from old.service_date then return new; end if;
 select coalesce(sum(amount),0) into total from public.hogar_provider_payments where booking_id=old.id;
 if total>0 and (new.provider_id is distinct from old.provider_id or new.status<>'completada' or new.provider_cost is null or new.provider_cost<total or new.service_date is distinct from old.service_date) then raise exception 'Booking has registered payments' using errcode='23514'; end if;
 return new;
end;$$;
revoke all on function hogar_private.protect_paid_booking() from public,anon,authenticated;
create trigger hogar_paid_booking_guard before update on public.hogar_bookings for each row execute function hogar_private.protect_paid_booking();
