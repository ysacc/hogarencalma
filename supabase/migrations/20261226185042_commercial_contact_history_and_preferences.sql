create table public.hogar_contact_preferences (
 phone text primary key check(phone ~ '^[1-9][0-9]{6,14}$'),
 marketing_allowed boolean not null default false,
 contact_blocked boolean not null default false,
 consent_reference text not null default '' check(length(consent_reference)<=250),
 updated_at timestamptz not null default now(),
 check(not marketing_allowed or (not contact_blocked and length(trim(consent_reference))>0))
);
create table public.hogar_contact_events (
 id uuid primary key,
 booking_id uuid not null references public.hogar_bookings(id) on delete restrict,
 phone text not null check(phone ~ '^[1-9][0-9]{6,14}$'),
 purpose text not null check(purpose in ('reminder','followup','reactivation','loyalty')),
 outcome text not null check(outcome in ('sent','replied','no_response','skipped')),
 language text not null check(language in ('es','en','de')),
 note text not null default '' check(length(note)<=400),
 created_at timestamptz not null default now(),
 created_by uuid not null default auth.uid()
);
create index hogar_contact_events_phone_idx on public.hogar_contact_events(phone,created_at desc);
create index hogar_contact_events_booking_idx on public.hogar_contact_events(booking_id,created_at desc);
alter table public.hogar_contact_preferences enable row level security;
alter table public.hogar_contact_events enable row level security;
revoke all on public.hogar_contact_preferences,public.hogar_contact_events from public,anon,authenticated;
grant select on public.hogar_contact_preferences,public.hogar_contact_events to authenticated;
grant insert(phone,marketing_allowed,contact_blocked,consent_reference),update(marketing_allowed,contact_blocked,consent_reference,updated_at) on public.hogar_contact_preferences to authenticated;
grant insert(id,booking_id,phone,purpose,outcome,language,note) on public.hogar_contact_events to authenticated;
create policy "members read contact preferences" on public.hogar_contact_preferences for select to authenticated using ((select hogar_private.is_member()));
create policy "members add contact preferences" on public.hogar_contact_preferences for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members update contact preferences" on public.hogar_contact_preferences for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create policy "members read contact events" on public.hogar_contact_events for select to authenticated using ((select hogar_private.is_member()));
create policy "members record contact events" on public.hogar_contact_events for insert to authenticated with check ((select hogar_private.is_member()) and created_by=(select auth.uid()));
create function hogar_private.guard_contact_event() returns trigger language plpgsql security invoker set search_path='' as $$
declare normalized text;
begin
 select regexp_replace(b.customer_phone,'[[:space:]()+-]','','g') into normalized from public.hogar_bookings b where b.id=new.booking_id;
 if normalized ~ '^9[0-9]{8}$' then normalized:='51'||normalized;end if;
 if normalized is distinct from new.phone then raise exception 'Contact does not match booking' using errcode='23514';end if;
 return new;
end;$$;
revoke all on function hogar_private.guard_contact_event() from public,anon,authenticated;
create trigger hogar_contact_event_guard before insert on public.hogar_contact_events for each row execute function hogar_private.guard_contact_event();
