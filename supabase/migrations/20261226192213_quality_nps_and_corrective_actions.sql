alter table public.hogar_reviews add column nps smallint check(nps between 0 and 10);
create function public.hogar_submit_review_v2(p_token uuid,p_quality smallint,p_punctuality smallint,p_detail smallint,p_courtesy smallint,p_care smallint,p_repeat boolean,p_comment text,p_nps smallint) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if p_nps is null or p_nps not between 0 and 10 then return false;end if;
 if not public.hogar_submit_review(p_token,p_quality,p_punctuality,p_detail,p_courtesy,p_care,p_repeat,p_comment) then return false;end if;
 update public.hogar_reviews set nps=p_nps where token=p_token;
 return true;
end;$$;
revoke all on function public.hogar_submit_review_v2(uuid,smallint,smallint,smallint,smallint,smallint,boolean,text,smallint) from public,anon,authenticated;
grant execute on function public.hogar_submit_review_v2(uuid,smallint,smallint,smallint,smallint,smallint,boolean,text,smallint) to anon,authenticated;
create table public.hogar_quality_cases (
 id uuid primary key default gen_random_uuid(),
 booking_id uuid not null references public.hogar_bookings(id) on delete restrict,
 category text not null check(category in ('quality','punctuality','damage','communication','other')),
 priority text not null check(priority in ('normal','high','urgent')),
 description text not null check(length(trim(description)) between 5 and 1000),
 owner text not null check(length(trim(owner)) between 2 and 100),
 due_on date not null,
 status text not null default 'open' check(status in ('open','in_progress','resolved')),
 action text not null default '' check(length(action)<=1000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(status<>'resolved' or length(trim(action))>=5)
);
create index hogar_quality_cases_booking_idx on public.hogar_quality_cases(booking_id);
create table public.hogar_quality_case_history (
 id bigint generated always as identity primary key,
 case_id uuid not null references public.hogar_quality_cases(id) on delete restrict,
 status text not null,
 priority text not null,
 owner text not null,
 due_on date not null,
 action text not null,
 created_at timestamptz not null default now(),
 actor uuid not null
);
create index hogar_quality_history_case_idx on public.hogar_quality_case_history(case_id,created_at);
alter table public.hogar_quality_cases enable row level security;
alter table public.hogar_quality_case_history enable row level security;
revoke all on public.hogar_quality_cases,public.hogar_quality_case_history from public,anon,authenticated;
grant select on public.hogar_quality_cases,public.hogar_quality_case_history to authenticated;
grant insert(booking_id,category,priority,description,owner,due_on),update(priority,owner,due_on,status,action) on public.hogar_quality_cases to authenticated;
create policy "members read quality cases" on public.hogar_quality_cases for select to authenticated using ((select hogar_private.is_member()));
create policy "members create quality cases" on public.hogar_quality_cases for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members update quality cases" on public.hogar_quality_cases for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create policy "members read quality history" on public.hogar_quality_case_history for select to authenticated using ((select hogar_private.is_member()));
create function hogar_private.stamp_quality_case() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=clock_timestamp();return new;end;$$;
revoke all on function hogar_private.stamp_quality_case() from public,anon,authenticated;
create trigger hogar_quality_stamp before update on public.hogar_quality_cases for each row execute function hogar_private.stamp_quality_case();
create function hogar_private.audit_quality_case() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not hogar_private.is_member() then raise exception 'Unauthorized' using errcode='42501';end if;
 insert into public.hogar_quality_case_history(case_id,status,priority,owner,due_on,action,actor) values(new.id,new.status,new.priority,new.owner,new.due_on,new.action,auth.uid());
 return new;
end;$$;
revoke all on function hogar_private.audit_quality_case() from public,anon,authenticated;
create trigger hogar_quality_audit after insert or update on public.hogar_quality_cases for each row execute function hogar_private.audit_quality_case();
