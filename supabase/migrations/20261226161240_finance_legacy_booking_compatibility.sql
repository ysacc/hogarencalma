create or replace function hogar_private.protect_receipt_balance() returns trigger language plpgsql security invoker set search_path='' as $$
declare recorded numeric;
begin
 if new.paid is not distinct from old.paid then return new; end if;
 select coalesce(sum(amount),0) into recorded from public.hogar_customer_receipts where booking_id=old.id;
 if new.paid<recorded then raise exception 'Paid amount cannot be below recorded receipts' using errcode='23514'; end if;
 return new;
end;$$;
