create function hogar_private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join public.hogar_members m on m.email=lower(u.email) where u.id=(select auth.uid()) and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and m.active and m.role='admin')
$$;
revoke all on function hogar_private.is_admin() from public,anon,authenticated;
grant execute on function hogar_private.is_admin() to authenticated;
create table public.hogar_audit_log (
 id bigint generated always as identity primary key,
 occurred_at timestamptz not null default clock_timestamp(),
 actor uuid,
 entity text not null,
 operation text not null check(operation in ('INSERT','UPDATE','DELETE')),
 record_key text not null,
 changed_fields text[] not null default '{}'
);
alter table public.hogar_audit_log enable row level security;
revoke all on public.hogar_audit_log from public,anon,authenticated;
grant select on public.hogar_audit_log to authenticated;
create policy "admins read audit" on public.hogar_audit_log for select to authenticated using ((select hogar_private.is_admin()));
create index hogar_audit_recent_idx on public.hogar_audit_log(occurred_at desc);
create function hogar_private.audit_operation() returns trigger language plpgsql security definer set search_path='' as $$
declare prior jsonb:='{}'; subsequent jsonb:='{}'; fields text[]; k text;
begin
 if tg_op<>'INSERT' then prior:=to_jsonb(old);end if;
 if tg_op<>'DELETE' then subsequent:=to_jsonb(new);end if;
 select coalesce(array_agg(j.key order by j.key),'{}'::text[]) into fields from jsonb_object_keys(prior||subsequent) j(key) where prior->j.key is distinct from subsequent->j.key;
 if cardinality(fields)=0 then return null;end if;
 k:=coalesce(subsequent->>'id',prior->>'id',subsequent->>'booking_id',prior->>'booking_id',subsequent->>'provider_id',prior->>'provider_id','-');
 -- Membership keys are hashed to avoid duplicating email addresses in the audit.
 if tg_table_name='hogar_members' then k:=md5(coalesce(subsequent->>'email',prior->>'email',''));end if;
 insert into public.hogar_audit_log(actor,entity,operation,record_key,changed_fields) values(auth.uid(),tg_table_name,tg_op,k,fields);
 return null;
end;$$;
revoke all on function hogar_private.audit_operation() from public,anon,authenticated;
do $$
declare t text;
begin
 foreach t in array array['hogar_members','hogar_bookings','hogar_providers','hogar_customer_access','hogar_staff_access','hogar_availability_blocks','hogar_recurring_plans','hogar_customer_receipts','hogar_provider_payments','hogar_operating_expenses','hogar_inventory_items','hogar_inventory_movements','hogar_suppliers','hogar_purchase_orders','hogar_supplier_payments','hogar_quality_cases','hogar_marketing_campaigns','hogar_booking_attribution','hogar_contact_preferences'] loop
 execute format('create trigger hogar_audit_operation after insert or update or delete on public.%I for each row execute function hogar_private.audit_operation()',t);
 end loop;
end;$$;
create function hogar_private.admin_members() returns jsonb language sql stable security definer set search_path='' as $$
 select case when hogar_private.is_admin() then coalesce((select jsonb_agg(jsonb_build_object('email',m.email,'role',m.role,'active',m.active,'self',m.email=(select lower(u.email) from auth.users u where u.id=auth.uid())) order by m.email) from public.hogar_members m),'[]'::jsonb) else null end
$$;
revoke all on function hogar_private.admin_members() from public,anon,authenticated;
grant execute on function hogar_private.admin_members() to authenticated;
create function public.hogar_admin_members() returns jsonb language sql stable security invoker set search_path='' as $$select hogar_private.admin_members()$$;
revoke all on function public.hogar_admin_members() from public,anon,authenticated;
grant execute on function public.hogar_admin_members() to authenticated;
create function hogar_private.set_member(p_email text,p_role text,p_active boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare e text:=lower(trim(p_email)); own text;
begin
 if not hogar_private.is_admin() then raise exception 'Unauthorized' using errcode='42501';end if;
 perform pg_advisory_xact_lock(84828315);
 if not hogar_private.is_admin() then raise exception 'Unauthorized' using errcode='42501';end if;
 select lower(email) into own from auth.users where id=auth.uid();
 if e is null or length(e) not between 5 and 254 or e=own or p_role is null or p_role not in ('admin','coordinador') or p_active is null then raise exception 'Invalid membership change' using errcode='23514';end if;
 if p_active and not exists(select 1 from auth.users u where lower(u.email)=e and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)) then raise exception 'Verified account required' using errcode='23514';end if;
 if not p_active and not exists(select 1 from public.hogar_members where email=e) then raise exception 'Unknown membership' using errcode='23514';end if;
 insert into public.hogar_members(email,role,active) values(e,p_role,p_active) on conflict(email) do update set role=excluded.role,active=excluded.active;
 return true;
end;$$;
revoke all on function hogar_private.set_member(text,text,boolean) from public,anon,authenticated;
grant execute on function hogar_private.set_member(text,text,boolean) to authenticated;
create function public.hogar_set_member(p_email text,p_role text,p_active boolean) returns boolean language sql security invoker set search_path='' as $$select hogar_private.set_member(p_email,p_role,p_active)$$;
revoke all on function public.hogar_set_member(text,text,boolean) from public,anon,authenticated;
grant execute on function public.hogar_set_member(text,text,boolean) to authenticated;
create table public.hogar_business_settings(
 id integer primary key check(id=1), business_name text not null check(length(trim(business_name)) between 2 and 120),
 tax_id text not null default '' check(length(tax_id)<=30), contact_email text not null default '' check(length(contact_email)<=254),
 contact_phone text not null default '' check(length(contact_phone)<=30), updated_at timestamptz not null default now()
);
insert into public.hogar_business_settings(id,business_name) values(1,'LimpiaGo');
alter table public.hogar_business_settings enable row level security;
revoke all on public.hogar_business_settings from public,anon,authenticated;
grant select on public.hogar_business_settings to authenticated;
grant update(business_name,tax_id,contact_email,contact_phone,updated_at) on public.hogar_business_settings to authenticated;
create policy "admins read settings" on public.hogar_business_settings for select to authenticated using ((select hogar_private.is_admin()));
create policy "admins update settings" on public.hogar_business_settings for update to authenticated using ((select hogar_private.is_admin())) with check ((select hogar_private.is_admin()));
create trigger hogar_audit_operation after update on public.hogar_business_settings for each row execute function hogar_private.audit_operation();
