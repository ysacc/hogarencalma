create table public.hogar_inventory_items (
 id uuid primary key default gen_random_uuid(),
 sku text not null unique check(sku ~ '^[A-Z0-9][A-Z0-9_-]{2,39}$'),
 name text not null check(length(trim(name)) between 2 and 120),
 category text not null check(category in ('product','equipment','consumable')),
 unit text not null check(unit in ('unit','liter','kg','pack')),
 minimum numeric(12,3) not null default 0 check(minimum>=0),
 stock numeric(12,3) not null default 0 check(stock>=0),
 stock_value numeric(14,2) not null default 0 check(stock_value>=0 and (stock>0 or stock_value=0)),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.hogar_inventory_movements (
 id uuid primary key,
 item_id uuid not null references public.hogar_inventory_items(id) on delete restrict,
 kind text not null check(kind in ('opening','purchase','consumption','adjust_in','adjust_out')),
 quantity numeric(12,3) not null check(quantity>0),
 total_cost numeric(14,2) not null check(total_cost>=0),
 booking_id uuid references public.hogar_bookings(id) on delete restrict,
 occurred_on date not null,
 reference text not null check(length(trim(reference)) between 2 and 200),
 created_at timestamptz not null default now(),
 actor uuid not null,
 check((kind='consumption')=(booking_id is not null))
);
create index hogar_inventory_movements_item_idx on public.hogar_inventory_movements(item_id,created_at);
create index hogar_inventory_movements_booking_idx on public.hogar_inventory_movements(booking_id) where booking_id is not null;
alter table public.hogar_inventory_items enable row level security;
alter table public.hogar_inventory_movements enable row level security;
revoke all on public.hogar_inventory_items,public.hogar_inventory_movements from public,anon,authenticated;
grant select on public.hogar_inventory_items,public.hogar_inventory_movements to authenticated;
grant insert(sku,name,category,unit,minimum),update(name,minimum,active) on public.hogar_inventory_items to authenticated;
create policy "members read inventory" on public.hogar_inventory_items for select to authenticated using ((select hogar_private.is_member()));
create policy "members add inventory" on public.hogar_inventory_items for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members edit inventory" on public.hogar_inventory_items for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create policy "members read inventory movements" on public.hogar_inventory_movements for select to authenticated using ((select hogar_private.is_member()));
create function hogar_private.inventory_move(p_id uuid,p_item uuid,p_kind text,p_quantity numeric,p_cost numeric,p_booking uuid,p_day date,p_reference text) returns uuid language plpgsql security definer set search_path='' as $$
declare i public.hogar_inventory_items%rowtype; existing public.hogar_inventory_movements%rowtype; v_cost numeric; incoming boolean;
begin
 if auth.uid() is null or not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501';end if;
 if p_id is null or p_item is null or p_kind is null or p_kind not in ('opening','purchase','consumption','adjust_in','adjust_out') or p_quantity is null or p_quantity<=0 or p_quantity>999999999.999 or p_quantity<>round(p_quantity,3) or p_day is null or p_day>(now() at time zone 'America/Lima')::date or p_reference is null or length(trim(p_reference)) not between 2 and 200 or ((p_kind='consumption')<>(p_booking is not null)) then raise exception 'Invalid movement' using errcode='23514';end if;
 incoming:=p_kind in ('opening','purchase','adjust_in');
 if incoming and (p_cost is null or p_cost<0 or p_cost>999999999999.99 or p_cost<>round(p_cost,2)) or not incoming and p_cost is not null then raise exception 'Invalid movement cost' using errcode='23514';end if;
 select * into i from public.hogar_inventory_items where id=p_item for update;
 if not found then raise exception 'Unknown item' using errcode='23514';end if;
 select * into existing from public.hogar_inventory_movements where id=p_id;
 if found then
  if existing.item_id=p_item and existing.kind=p_kind and existing.quantity=p_quantity and existing.booking_id is not distinct from p_booking and existing.occurred_on=p_day and existing.reference=trim(p_reference) and (not incoming or existing.total_cost=p_cost) then return p_id;end if;
  raise exception 'Movement ID reused' using errcode='23505';
 end if;
 if not i.active then raise exception 'Inactive item' using errcode='23514';end if;
 if i.unit in ('unit','pack') and p_quantity<>trunc(p_quantity) then raise exception 'Whole units required' using errcode='23514';end if;
 if p_kind='opening' and exists(select 1 from public.hogar_inventory_movements where item_id=p_item) then raise exception 'Opening stock already recorded' using errcode='23514';end if;
 if p_kind='consumption' and not exists(select 1 from public.hogar_bookings where id=p_booking and status in ('en_curso','completada')) then raise exception 'Service not in progress or completed' using errcode='23514';end if;
 if incoming then
  v_cost:=p_cost;
  update public.hogar_inventory_items set stock=stock+p_quantity,stock_value=stock_value+v_cost where id=p_item;
 else
  if p_quantity>i.stock then raise exception 'Insufficient stock' using errcode='23514';end if;
  v_cost:=case when p_quantity=i.stock then i.stock_value else round(i.stock_value*p_quantity/i.stock,2) end;
  update public.hogar_inventory_items set stock=stock-p_quantity,stock_value=stock_value-v_cost where id=p_item;
 end if;
 insert into public.hogar_inventory_movements(id,item_id,kind,quantity,total_cost,booking_id,occurred_on,reference,actor) values(p_id,p_item,p_kind,p_quantity,v_cost,p_booking,p_day,trim(p_reference),auth.uid());
 return p_id;
end;$$;
revoke all on function hogar_private.inventory_move(uuid,uuid,text,numeric,numeric,uuid,date,text) from public,anon,authenticated;
grant execute on function hogar_private.inventory_move(uuid,uuid,text,numeric,numeric,uuid,date,text) to authenticated;
create function public.hogar_inventory_move(p_id uuid,p_item uuid,p_kind text,p_quantity numeric,p_cost numeric,p_booking uuid,p_day date,p_reference text) returns uuid language sql security invoker set search_path='' as $$select hogar_private.inventory_move(p_id,p_item,p_kind,p_quantity,p_cost,p_booking,p_day,p_reference)$$;
revoke all on function public.hogar_inventory_move(uuid,uuid,text,numeric,numeric,uuid,date,text) from public,anon,authenticated;
grant execute on function public.hogar_inventory_move(uuid,uuid,text,numeric,numeric,uuid,date,text) to authenticated;
