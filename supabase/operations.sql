create table public.hogar_time_entries (
 booking_id uuid primary key references public.hogar_bookings(id),
 started_at timestamptz not null,
 ended_at timestamptz not null,
 break_minutes integer not null default 0 check (break_minutes >= 0),
 notes text check (char_length(notes)<=500),
 updated_at timestamptz not null default now(),
 check (ended_at > started_at and ended_at-started_at <= interval '24 hours' and extract(epoch from ended_at-started_at)/60 > break_minutes)
);
alter table public.hogar_time_entries enable row level security;
revoke all on public.hogar_time_entries from public,anon,authenticated;
grant select,insert,update on public.hogar_time_entries to authenticated;
create policy "member read time" on public.hogar_time_entries for select to authenticated using ((select hogar_private.is_member()));
create policy "member insert time" on public.hogar_time_entries for insert to authenticated with check ((select hogar_private.is_member()) and exists(select 1 from public.hogar_bookings b where b.id=booking_id and b.provider_id is not null and b.status in ('en_curso','completada')));
create policy "member update time" on public.hogar_time_entries for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()) and exists(select 1 from public.hogar_bookings b where b.id=booking_id and b.provider_id is not null and b.status in ('en_curso','completada')));
