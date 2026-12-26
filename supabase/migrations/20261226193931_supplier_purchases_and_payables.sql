create table public.hogar_suppliers (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 2 and 120),
 tax_id text not null default '' check(length(tax_id)<=30), contact text not null default '' check(length(contact)<=150),
 phone text not null default '' check(length(phone)<=30), email text not null default '' check(length(email)<=254),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table public.hogar_purchase_orders (
 id uuid primary key default gen_random_uuid(), supplier_id uuid not null references public.hogar_suppliers(id) on delete restrict,
 item_id uuid not null references public.hogar_inventory_items(id) on delete restrict,
 quantity numeric(12,3) not null check(quantity>0), total numeric(12,2) not null check(total>0 and total<=99999999.99),
 ordered_on date not null, due_on date not null check(due_on>=ordered_on),
 reference text not null check(length(trim(reference)) between 2 and 120),
 status text not null default 'ordered' check(status in ('ordered','received','cancelled')),
 received_on date, paid numeric(12,2) not null default 0 check(paid>=0 and paid<=total),
 created_at timestamptz not null default now(),
 unique(supplier_id,reference),
 check((status='received')=(received_on is not null)),check(status='received' or paid=0)
);
create table public.hogar_supplier_payments (
 id uuid primary key references public.hogar_operating_expenses(id) on delete restrict,
 order_id uuid not null references public.hogar_purchase_orders(id) on delete restrict,
 amount numeric(12,2) not null check(amount>0), paid_on date not null,
 reference text not null check(length(trim(reference)) between 2 and 120),
 actor uuid not null, created_at timestamptz not null default now(), unique(order_id,reference)
);
create index hogar_purchase_supplier_idx on public.hogar_purchase_orders(supplier_id,ordered_on);
create index hogar_purchase_item_idx on public.hogar_purchase_orders(item_id,ordered_on);
create index hogar_supplier_payment_order_idx on public.hogar_supplier_payments(order_id);
alter table public.hogar_suppliers enable row level security;
alter table public.hogar_purchase_orders enable row level security;
alter table public.hogar_supplier_payments enable row level security;
revoke all on public.hogar_suppliers,public.hogar_purchase_orders,public.hogar_supplier_payments from public,anon,authenticated;
grant select on public.hogar_suppliers,public.hogar_purchase_orders,public.hogar_supplier_payments to authenticated;
grant insert(name,tax_id,contact,phone,email),update(name,tax_id,contact,phone,email,active) on public.hogar_suppliers to authenticated;
grant insert(supplier_id,item_id,quantity,total,ordered_on,due_on,reference) on public.hogar_purchase_orders to authenticated;
create policy "members read suppliers" on public.hogar_suppliers for select to authenticated using ((select hogar_private.is_member()));
create policy "members create suppliers" on public.hogar_suppliers for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members edit suppliers" on public.hogar_suppliers for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create policy "members read purchase orders" on public.hogar_purchase_orders for select to authenticated using ((select hogar_private.is_member()));
create policy "members create purchase orders" on public.hogar_purchase_orders for insert to authenticated with check ((select hogar_private.is_member()) and ordered_on<=(now() at time zone 'America/Lima')::date and exists(select 1 from public.hogar_suppliers s where s.id=supplier_id and s.active) and exists(select 1 from public.hogar_inventory_items i where i.id=item_id and i.active and (i.unit not in ('unit','pack') or quantity=trunc(quantity))));
create policy "members read supplier payments" on public.hogar_supplier_payments for select to authenticated using ((select hogar_private.is_member()));
create function hogar_private.purchase_action(p_order uuid,p_action text,p_day date) returns uuid language plpgsql security definer set search_path='' as $$
declare o public.hogar_purchase_orders%rowtype;
begin
 if auth.uid() is null or not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501';end if;
 select * into o from public.hogar_purchase_orders where id=p_order for update;
 if not found or p_action is null or p_action not in ('receive','cancel') then raise exception 'Invalid order' using errcode='23514';end if;
 if p_action='receive' and o.status='received' and o.received_on=p_day then return o.id;end if;
 if p_action='cancel' and o.status='cancelled' then return o.id;end if;
 if o.status<>'ordered' then raise exception 'Order already processed' using errcode='23514';end if;
 if p_action='receive' then
  if p_day is null or p_day<o.ordered_on or p_day>(now() at time zone 'America/Lima')::date then raise exception 'Invalid receipt date' using errcode='23514';end if;
  perform hogar_private.inventory_move(o.id,o.item_id,'purchase',o.quantity,o.total,null,p_day,'OC '||o.id::text);
  update public.hogar_purchase_orders set status='received',received_on=p_day where id=o.id;
 else update public.hogar_purchase_orders set status='cancelled' where id=o.id;end if;
 return o.id;
end;$$;
revoke all on function hogar_private.purchase_action(uuid,text,date) from public,anon,authenticated;
grant execute on function hogar_private.purchase_action(uuid,text,date) to authenticated;
create function public.hogar_purchase_action(p_order uuid,p_action text,p_day date) returns uuid language sql security invoker set search_path='' as $$select hogar_private.purchase_action(p_order,p_action,p_day)$$;
revoke all on function public.hogar_purchase_action(uuid,text,date) from public,anon,authenticated;
grant execute on function public.hogar_purchase_action(uuid,text,date) to authenticated;
create function hogar_private.supplier_payment(p_id uuid,p_order uuid,p_amount numeric,p_day date,p_reference text) returns uuid language plpgsql security definer set search_path='' as $$
declare o public.hogar_purchase_orders%rowtype; old public.hogar_supplier_payments%rowtype;
begin
 if auth.uid() is null or not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501';end if;
 if p_id is null or p_amount is null or p_amount<=0 or p_amount>99999999.99 or p_amount<>round(p_amount,2) or p_day is null or p_day>(now() at time zone 'America/Lima')::date or p_reference is null or length(trim(p_reference)) not between 2 and 120 then raise exception 'Invalid payment' using errcode='23514';end if;
 select * into o from public.hogar_purchase_orders where id=p_order for update;
 if not found then raise exception 'Unknown order' using errcode='23514';end if;
 select * into old from public.hogar_supplier_payments where id=p_id;
 if found then
  if old.order_id=p_order and old.amount=p_amount and old.paid_on=p_day and old.reference=trim(p_reference) then return p_id;end if;
  raise exception 'Payment ID reused' using errcode='23505';
 end if;
 if o.status<>'received' or p_day<o.received_on or o.paid+p_amount>o.total then raise exception 'Invalid settlement' using errcode='23514';end if;
 insert into public.hogar_operating_expenses(id,amount,paid_on,category,description,reference) values(p_id,p_amount,p_day,'insumos','Pago de orden de compra '||o.id::text,trim(p_reference));
 insert into public.hogar_supplier_payments(id,order_id,amount,paid_on,reference,actor) values(p_id,o.id,p_amount,p_day,trim(p_reference),auth.uid());
 update public.hogar_purchase_orders set paid=paid+p_amount where id=o.id;
 return p_id;
end;$$;
revoke all on function hogar_private.supplier_payment(uuid,uuid,numeric,date,text) from public,anon,authenticated;
grant execute on function hogar_private.supplier_payment(uuid,uuid,numeric,date,text) to authenticated;
create function public.hogar_supplier_payment(p_id uuid,p_order uuid,p_amount numeric,p_day date,p_reference text) returns uuid language sql security invoker set search_path='' as $$select hogar_private.supplier_payment(p_id,p_order,p_amount,p_day,p_reference)$$;
revoke all on function public.hogar_supplier_payment(uuid,uuid,numeric,date,text) from public,anon,authenticated;
grant execute on function public.hogar_supplier_payment(uuid,uuid,numeric,date,text) to authenticated;
