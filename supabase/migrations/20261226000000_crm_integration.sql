-- Migration: Add tracking_code and idempotency_key to hogar_bookings with UNIQUE constraints and indexes
alter table public.hogar_bookings 
  add column if not exists tracking_code text unique,
  add column if not exists idempotency_key text unique;

create index if not exists hogar_bookings_tracking_code_idx on public.hogar_bookings(tracking_code);
create index if not exists hogar_bookings_idempotency_key_idx on public.hogar_bookings(idempotency_key);
