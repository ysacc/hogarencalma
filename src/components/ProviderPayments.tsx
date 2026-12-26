"use client";
import {useConfirm} from "./Feedback";
import {toast} from "sonner";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {money,type Booking,type Provider} from "@/lib/admin";
import {limaToday} from "@/lib/booking";
type Payment={id:string;booking_id:string;provider_id:string;amount:number;paid_on:string;method:string;reference:string;created_at:string};
const methods={transferencia:"Transferencia",efectivo:"Efectivo",yape:"Yape",plin:"Plin",otro:"Otro"} as const;
const cents=(n:number)=>Math.round(Number(n)*100);
export function ProviderPayments({client,bookings,providers}:{client:SupabaseClient;bookings:Booking[];providers:Provider[]}){
 const {confirm,dialog}=useConfirm();
 const [payments,setPayments]=useState<Payment[]>([]),[loaded,setLoaded]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[provider,setProvider]=useState(""),[period,setPeriod]=useState(limaToday().slice(0,7)),[selected,setSelected]=useState("");
 const pending=useRef<{id:string;signature:string}|null>(null);
 const load=useCallback(async()=>{const r=await client.from("hogar_provider_payments").select("*").order("paid_on",{ascending:false}).order("created_at",{ascending:false});if(r.error){setLoaded(false);setError("No se pudo consultar el registro de pagos. No registres pagos hasta restablecer la conexión.");return false}setPayments((r.data??[]) as Payment[]);setLoaded(true);return true},[client]);
 useEffect(()=>{void load()},[load]);
 const completed=bookings.filter(b=>b.status==="completada"&&b.provider_id&&b.provider_cost!==null);
 const paid=(id:string)=>payments.filter(p=>p.booking_id===id).reduce((n,p)=>n+cents(p.amount),0);
 const balance=(b:Booking)=>Math.max(0,cents(b.provider_cost??0)-paid(b.id));
 const scope=completed.filter(b=>b.service_date.startsWith(period)&&(!provider||b.provider_id===provider));
 const history=payments.filter(p=>p.paid_on.startsWith(period)&&(!provider||p.provider_id===provider));
 const eligible=completed.filter(b=>balance(b)>0&&(!provider||b.provider_id===provider));
 const booking=eligible.find(b=>b.id===selected);
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!booking||busy||!loaded)return;
  const f=new FormData(e.currentTarget),amount=Number(f.get("amount")),paid_on=String(f.get("paid_on")),method=String(f.get("method")),reference=String(f.get("reference")||"").trim();
  if(!Number.isFinite(amount)||cents(amount)<=0||cents(amount)>balance(booking)||paid_on<booking.service_date||paid_on>limaToday()||!reference||!(method in methods)){setError("Comprueba el importe, la fecha, el método y la referencia.");return}
  const payload={booking_id:booking.id,provider_id:booking.provider_id,amount:cents(amount)/100,paid_on,method,reference};
  const signature=JSON.stringify(payload);
  if(pending.current?.signature!==signature){if(!await confirm({title:"Confirmar pago al personal",description:"Importe: "+money(payload.amount)+". Fecha: "+paid_on+".\nConfirma que el pago ya fue realizado. Este registro no transfiere dinero y no puede eliminarse desde el panel.",confirmLabel:"Registrar pago"}))return;pending.current={id:crypto.randomUUID(),signature};}
  setBusy(true);setError("");setMessage("");
  try{const r=await client.from("hogar_provider_payments").insert({...payload,id:pending.current!.id});
   if(r.error){if(r.error.code==="23505"){const check=await client.from("hogar_provider_payments").select("id").eq("id",pending.current!.id).maybeSingle();if(check.error||!check.data){setError("No se pudo confirmar el registro. Actualiza antes de volver a intentar.");return}}else{setError(r.error.code==="23514"?"El importe supera el saldo o la reserva ya no es válida. Actualiza antes de continuar.":"No se pudo confirmar el pago. Reintenta con los mismos datos para evitar duplicados.");return}}
   pending.current=null;setSelected("");setMessage("Pago registrado. No se realizó ninguna transferencia desde LimpiaGo.");toast.success("Pago registrado");await load();
  }catch{setError("No se pudo confirmar el registro. Reintenta con los mismos datos.")}finally{setBusy(false)}
 }
 return <section className="workforce">{dialog}<div className="admin-heading"><div><p className="eyebrow">LIQUIDACIONES</p><h2>Pagos al personal</h2><p>Control interno de pagos realizados por fuera de la plataforma.</p></div><button type="button" className="button secondary" onClick={()=>void load()} disabled={busy}>Actualizar pagos</button></div>
 <div className="admin-search"><label>Periodo<input type="month" value={period} onChange={e=>setPeriod(e.target.value||limaToday().slice(0,7))}/></label><label>Colaborador<select value={provider} onChange={e=>{setProvider(e.target.value);setSelected("")}}><option value="">Todos</option>{providers.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label></div>
 {error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="admin-notice" role="status">{message}</p>}
 {loaded&&<><div className="admin-kpis">{[["Costo acordado del periodo",scope.reduce((n,b)=>n+cents(b.provider_cost??0),0)],["Pagado de esos servicios",scope.reduce((n,b)=>n+paid(b.id),0)],["Saldo de esos servicios",scope.reduce((n,b)=>n+balance(b),0)],["Pagos efectuados en el periodo",history.reduce((n,p)=>n+cents(p.amount),0)]].map(([label,value])=><article key={label}><small>{label}</small><strong>{money(Number(value)/100)}</strong></article>)}</div>
 <p className="small-print">El costo y saldo se agrupan por fecha de servicio. El efectivo desembolsado se agrupa por fecha de pago. Los saldos incluyen todos los pagos registrados, incluso en otros meses.</p>
 <div className="admin-list">{providers.filter(p=>!provider||p.id===provider).map(p=>{const rows=scope.filter(b=>b.provider_id===p.id);return <article className="admin-record" key={p.id}><h3>{p.name}</h3><p>{rows.length} servicios completados</p><div className="admin-record-money"><span>Acordado <strong>{money(rows.reduce((n,b)=>n+cents(b.provider_cost??0),0)/100)}</strong></span><span>Pagado <strong>{money(rows.reduce((n,b)=>n+paid(b.id),0)/100)}</strong></span><span>Pendiente <strong>{money(rows.reduce((n,b)=>n+balance(b),0)/100)}</strong></span></div></article>})}</div>
 <form key={selected||"none"} className="booking-form" onSubmit={save}><h3>Registrar un pago realizado</h3><label>Servicio pendiente<select required value={selected} onChange={e=>setSelected(e.target.value)} disabled={busy}><option value="">Seleccionar servicio</option>{eligible.map(b=><option key={b.id} value={b.id}>{b.service_date} · {providers.find(p=>p.id===b.provider_id)?.name} · {b.district} · {money(balance(b)/100)} pendiente</option>)}</select></label>{booking&&<><label>Importe (S/)<input name="amount" type="number" min=".01" max={balance(booking)/100} step=".01" defaultValue={balance(booking)/100} required disabled={busy}/></label><label>Fecha de pago<input name="paid_on" type="date" min={booking.service_date} max={limaToday()} defaultValue={limaToday()} required disabled={busy}/></label><label>Método<select name="method" required disabled={busy}>{Object.entries(methods).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><label>Referencia de operación o recibo<input name="reference" maxLength={120} required disabled={busy} placeholder="Referencia, sin datos bancarios sensibles"/></label><p className="small-print">Verifica el comprobante original antes de guardar. Los registros son históricos y no ejecutan pagos.</p><button className="button primary" disabled={busy}>{busy?"Registrando…":"Registrar pago"}</button></>}</form>
 <h3>Historial de pagos del periodo</h3><div className="admin-list">{history.length?history.map(p=><article className="admin-record" key={p.id}><h3>{money(Number(p.amount))} · {providers.find(v=>v.id===p.provider_id)?.name||"Colaborador"}</h3><p>{p.paid_on} · {methods[p.method as keyof typeof methods]||p.method}<br/>Referencia: {p.reference}<br/>Servicio: {bookings.find(b=>b.id===p.booking_id)?.service_date||"Sin datos"}</p></article>):<p>No hay pagos registrados en este periodo.</p>}</div></>}
 </section>
}
