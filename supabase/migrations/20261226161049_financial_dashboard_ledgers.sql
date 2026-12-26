create table public.hogar_customer_receipts (
 id uuid primary key,
 booking_id uuid not null references public.hogar_bookings(id) on delete restrict,
 amount numeric(12,2) not null check(amount>0 and amount<=99999999.99),
 paid_on date not null check(paid_on<='9999-12-31'::date),
 method text not null check(method in ('transferencia','efectivo','yape','plin','tarjeta','otro')),
 reference text not null check(length(trim(reference)) between 1 and 120),
 created_at timestamptz not null default now()
);
create index hogar_customer_receipts_booking_idx on public.hogar_customer_receipts(booking_id);
create index hogar_customer_receipts_date_idx on public.hogar_customer_receipts(paid_on);
create table public.hogar_operating_expenses (
 id uuid primary key,
 amount numeric(12,2) not null check(amount>0 and amount<=99999999.99),
 paid_on date not null,
 category text not null check(category in ('insumos','transporte','marketing','software','administracion','otros')),
 description text not null check(length(trim(description)) between 1 and 250),
 reference text not null check(length(trim(reference)) between 1 and 120),
 created_at timestamptz not null default now()
);
create index hogar_operating_expenses_date_idx on public.hogar_operating_expenses(paid_on);
alter table public.hogar_customer_receipts enable row level security;
alter table public.hogar_operating_expenses enable row level security;
revoke all on public.hogar_customer_receipts, public.hogar_operating_expenses from public,anon,authenticated;
grant select on public.hogar_customer_receipts,public.hogar_operating_expenses to authenticated;
grant insert(id,booking_id,amount,paid_on,method,reference) on public.hogar_customer_receipts to authenticated;
grant insert(id,amount,paid_on,category,description,reference) on public.hogar_operating_expenses to authenticated;
create policy "members read customer receipts" on public.hogar_customer_receipts for select to authenticated using ((select hogar_private.is_member()));
create policy "members record customer receipts" on public.hogar_customer_receipts for insert to authenticated with check ((select hogar_private.is_member()) and paid_on<=(now() at time zone 'America/Lima')::date);
create policy "members read operating expenses" on public.hogar_operating_expenses for select to authenticated using ((select hogar_private.is_member()));
create policy "members record operating expenses" on public.hogar_operating_expenses for insert to authenticated with check ((select hogar_private.is_member()) and paid_on<=(now() at time zone 'America/Lima')::date);
create function hogar_private.apply_customer_receipt() returns trigger language plpgsql security invoker set search_path='' as $$
declare b public.hogar_bookings%rowtype;
begin
 if not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501'; end if;
 select * into b from public.hogar_bookings where id=new.booking_id for update;
 if not found or b.status not in ('cotizada','confirmada','en_curso','completada') or b.price is null or b.paid+new.amount>b.price or new.paid_on>(now() at time zone 'America/Lima')::date then raise exception 'Invalid customer receipt' using errcode='23514'; end if;
 update public.hogar_bookings set paid=paid+new.amount where id=b.id;
 return new;
end;$$;
revoke all on function hogar_private.apply_customer_receipt() from public,anon,authenticated;
create trigger hogar_customer_receipt_apply after insert on public.hogar_customer_receipts for each row execute function hogar_private.apply_customer_receipt();
create function hogar_private.protect_receipt_balance() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.paid is distinct from old.paid and pg_trigger_depth()=1 then raise exception 'Record customer receipts through the ledger' using errcode='23514'; end if;
 return new;
end;$$;
revoke all on function hogar_private.protect_receipt_balance() from public,anon,authenticated;
create trigger hogar_receipt_balance_guard before update of paid on public.hogar_bookings for each row execute function hogar_private.protect_receipt_balance();
