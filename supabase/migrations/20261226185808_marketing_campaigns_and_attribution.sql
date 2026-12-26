create table public.hogar_marketing_campaigns (
 id uuid primary key default gen_random_uuid(),
 code text not null unique check(code ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'),
 name text not null check(length(trim(name)) between 2 and 100),
 kind text not null check(kind in ('campaign','coupon','referral')),
 channel text not null check(channel in ('google','instagram','facebook','whatsapp','referral','other')),
 segment text not null check(segment in ('home','airbnb','business','international','general')),
 offer text not null default '' check(length(offer)<=200),
 starts_on date not null,
 ends_on date check(ends_on is null or ends_on>=starts_on),
 budget numeric(12,2) check(budget is null or (budget>=0 and budget<=99999999.99)),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.hogar_booking_attribution (
 booking_id uuid primary key references public.hogar_bookings(id) on delete cascade,
 campaign_id uuid references public.hogar_marketing_campaigns(id) on delete restrict,
 channel text not null check(channel in ('google','instagram','facebook','whatsapp','referral','other','unknown')),
 segment text not null check(segment in ('home','airbnb','business','international','general','unknown')),
 updated_at timestamptz not null default now(),
 updated_by uuid not null default auth.uid()
);
create index hogar_attribution_campaign_idx on public.hogar_booking_attribution(campaign_id);
alter table public.hogar_marketing_campaigns enable row level security;
alter table public.hogar_booking_attribution enable row level security;
revoke all on public.hogar_marketing_campaigns,public.hogar_booking_attribution from public,anon,authenticated;
grant select on public.hogar_marketing_campaigns,public.hogar_booking_attribution to authenticated;
grant insert(code,name,kind,channel,segment,offer,starts_on,ends_on,budget),update(active) on public.hogar_marketing_campaigns to authenticated;
grant insert(booking_id,campaign_id,channel,segment),update(campaign_id,channel,segment,updated_at,updated_by) on public.hogar_booking_attribution to authenticated;
create policy "members read campaigns" on public.hogar_marketing_campaigns for select to authenticated using ((select hogar_private.is_member()));
create policy "members create campaigns" on public.hogar_marketing_campaigns for insert to authenticated with check ((select hogar_private.is_member()));
create policy "members pause campaigns" on public.hogar_marketing_campaigns for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()));
create policy "members read attribution" on public.hogar_booking_attribution for select to authenticated using ((select hogar_private.is_member()));
create policy "members create attribution" on public.hogar_booking_attribution for insert to authenticated with check ((select hogar_private.is_member()) and updated_by=(select auth.uid()));
create policy "members update attribution" on public.hogar_booking_attribution for update to authenticated using ((select hogar_private.is_member())) with check ((select hogar_private.is_member()) and updated_by=(select auth.uid()));
