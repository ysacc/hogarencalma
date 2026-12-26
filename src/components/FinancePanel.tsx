"use client";
import {useConfirm} from "./Feedback";
import {toast} from "sonner";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {money,type Booking} from "@/lib/admin";
import {limaToday} from "@/lib/booking";
type Material={id:string;kind:string;booking_id:string|null;total_cost:number};
type Purchase={id:string;status:string;total:number;paid:number;due_on:string};
type Movement={id:string;amount:number;paid_on:string;booking_id?:string;category?:string;description?:string;method?:string;reference:string};
const categories={insumos:"Insumos",transporte:"Transporte",marketing:"Marketing",software:"Software",administracion:"Administración",otros:"Otros"} as const;
const methods={transferencia:"Transferencia",efectivo:"Efectivo",yape:"Yape",plin:"Plin",tarjeta:"Tarjeta",otro:"Otro"} as const;
const cents=(n:number|null|undefined)=>Math.round(Number(n??0)*100);
const sum=(rows:Movement[])=>rows.reduce((n,r)=>n+cents(r.amount),0);
const soles=(n:number)=>money(n/100);
async function readAll<T>(client:SupabaseClient,table:string):Promise<T[]>{
 const rows:T[]=[];
 for(let offset=0;;offset+=500){
  const r=await client.from(table).select("*").order("id").range(offset,offset+499);
  if(r.error)throw Error("read");
  rows.push(...(r.data??[]) as T[]);if((r.data??[]).length<500)return rows;
 }
}
export function FinancePanel({client,onChange}:{client:SupabaseClient;onChange:()=>Promise<void>}){
 const {confirm,dialog}=useConfirm();
 const [period,setPeriod]=useState(()=>limaToday().slice(0,7)),[kind,setKind]=useState<"receipt"|"expense">("receipt"),[selected,setSelected]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [data,setData]=useState<{bookings:Booking[];receipts:Movement[];staff:Movement[];expenses:Movement[];materials:Material[];purchases:Purchase[]}|null>(null);
 const attempt=useRef<{id:string;signature:string}|null>(null);
 const lock=useRef(false);
 const load=useCallback(async()=>{try{
  const [bookings,receipts,staff,expenses,materials,purchases]=await Promise.all([readAll<Booking>(client,"hogar_bookings"),readAll<Movement>(client,"hogar_customer_receipts"),readAll<Movement>(client,"hogar_provider_payments"),readAll<Movement>(client,"hogar_operating_expenses"),readAll<Material>(client,"hogar_inventory_movements"),readAll<Purchase>(client,"hogar_purchase_orders")]);
  setData({bookings,receipts,staff,expenses,materials,purchases});return true;
 }catch{setData(null);setError("No se pudieron cargar los datos financieros completos. Actualiza para reintentar.");return false}},[client]);
 useEffect(()=>{void load()},[load]);
 const eligible=data?.bookings.filter(b=>["cotizada","confirmada","en_curso","completada"].includes(b.status)&&cents(b.price)>cents(b.paid))??[];
 const booking=eligible.find(b=>b.id===selected);
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(lock.current||!data||kind==="receipt"&&!booking)return;
  const form=e.currentTarget;
  const f=new FormData(form),amount=Number(f.get("amount")),paid_on=String(f.get("paid_on")),reference=String(f.get("reference")||"").trim();
  if(!Number.isFinite(amount)||cents(amount)<=0||amount>99999999.99||!paid_on||paid_on>limaToday()||!reference||reference.length>120){setError("Revisa importe, fecha y referencia.");return}
  let payload:Record<string,unknown>={amount:cents(amount)/100,paid_on,reference};
  const table=kind==="receipt"?"hogar_customer_receipts":"hogar_operating_expenses";
  if(kind==="receipt"&&booking){
   const method=String(f.get("method"));if(!(method in methods)||cents(amount)>cents(booking.price)-cents(booking.paid)){setError("Comprueba el saldo y método.");return}
   payload={...payload,booking_id:booking.id,method};
  }else{
   const category=String(f.get("category")),description=String(f.get("description")||"").trim();
   if(!(category in categories)||!description||description.length>250){setError("Indica categoría y descripción válidas.");return}
   payload={...payload,category,description};
  }
  const signature=JSON.stringify({table,payload});
  if(attempt.current?.signature!==signature){if(!await confirm({title:kind==="receipt"?"Confirmar cobro":"Confirmar gasto",description:"Importe: "+money(amount)+". Fecha: "+paid_on+".\nConfirma que el movimiento ya ocurrió. LimpiaGo no realiza cobros ni transferencias. Este registro no puede eliminarse desde el panel.",confirmLabel:"Guardar movimiento"}))return;attempt.current={id:crypto.randomUUID(),signature}}
  lock.current=true;setBusy(true);setError("");setMessage("");
  try{
   const r=await client.from(table).insert({...payload,id:attempt.current!.id});
   if(r.error){if(r.error.code==="23505"){const check=await client.from(table).select("id").eq("id",attempt.current!.id).maybeSingle();if(check.error||!check.data){setError("No se pudo confirmar el registro. Reintenta con los mismos datos.");return}}else{setError(r.error.code==="23514"?"El importe o estado del servicio ya no permite este movimiento. Actualiza.":"No se pudo confirmar el registro. Reintenta con los mismos datos.");return}}
   attempt.current=null;setMessage("Movimiento registrado.");toast.success("Movimiento registrado");form.reset();setSelected("");await load();await onChange();
  }catch{setError("No se pudo confirmar el registro. Reintenta con los mismos datos.")}finally{lock.current=false;setBusy(false)}
 }
 const filter=(rows:Movement[])=>rows.filter(r=>r.paid_on.startsWith(period));
 const receipts=filter(data?.receipts??[]),staff=filter(data?.staff??[]),expenses=filter(data?.expenses??[]);
 const completed=data?.bookings.filter(b=>b.status==="completada"&&b.service_date.startsWith(period))??[];
 const income=sum(receipts),salary=sum(staff),costs=sum(expenses),cash=income-salary-costs;
 const revenue=completed.reduce((n,b)=>n+cents(b.price),0),labor=completed.reduce((n,b)=>n+cents(b.provider_cost),0);
 const undated=(data?.bookings??[]).reduce((n,b)=>n+Math.max(0,cents(b.paid)-sum((data?.receipts??[]).filter(r=>r.booking_id===b.id))),0);
 const outstanding=(data?.bookings??[]).filter(b=>["cotizada","confirmada","en_curso","completada"].includes(b.status)).reduce((n,b)=>n+Math.max(0,cents(b.price)-cents(b.paid)),0);
 const materialCosts=new Map<string,number>();for(const m of data?.materials??[]){if(m.kind==="consumption"&&m.booking_id)materialCosts.set(m.booking_id,(materialCosts.get(m.booking_id)??0)+cents(m.total_cost))}
 const materials=completed.reduce((n,b)=>n+(materialCosts.get(b.id)??0),0);
 const supplierDebt=(data?.purchases??[]).filter(o=>o.status==="received").reduce((n,o)=>n+Math.max(0,cents(o.total)-cents(o.paid)),0);
 const districts=[...new Set(completed.map(b=>b.district))].map(name=>{const rows=completed.filter(b=>b.district===name);const sales=rows.reduce((n,b)=>n+cents(b.price),0),labor=rows.reduce((n,b)=>n+cents(b.provider_cost),0);const materials=rows.reduce((n,b)=>n+(materialCosts.get(b.id)??0),0);return {name,count:rows.length,sales,labor,materials,margin:sales-labor-materials}}).sort((a,b)=>b.margin-a.margin);
 const flows=[{name:"Cobros",value:income,color:"#087f75"},{name:"Pagos al personal",value:salary,color:"#57798b"},{name:"Gastos operativos",value:costs,color:"#a56b35"}];const max=Math.max(1,...flows.map(f=>f.value));
 const movements=[...receipts.map(r=>({...r,label:"Cobro",sign:1})),...staff.map(r=>({...r,label:"Pago al personal",sign:-1})),...expenses.map(r=>({...r,label:"Gasto operativo",sign:-1}))].sort((a,b)=>b.paid_on.localeCompare(a.paid_on)||b.id.localeCompare(a.id));
 return <section className="workforce">{dialog}<div className="admin-heading"><div><p className="eyebrow">FINANZAS · PEN</p><h2>Resultados y flujo de caja</h2><p>Información financiera basada en movimientos registrados, sin estimaciones de cobros.</p></div><button type="button" className="button secondary" onClick={()=>{setError("");void load()}} disabled={busy}>Actualizar</button></div>
 <div className="admin-search"><label>Periodo<input type="month" value={period} onChange={e=>setPeriod(e.target.value||limaToday().slice(0,7))}/></label></div>
 {error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="admin-notice" role="status">{message}</p>}
 {data&&<><div className="admin-kpis">{[["Cobros del mes",income],["Pagado al personal",salary],["Gastos operativos",costs],["Flujo neto registrado",cash],["Cuentas por cobrar (total)",outstanding],["Deuda a proveedores",supplierDebt]].map(([label,v])=><article key={label}><small>{label}</small><strong>{soles(Number(v))}</strong></article>)}</div>
 {undated>0&&<p className="admin-notice">Cobros anteriores sin fecha registrada: {soles(undated)}. No se incluyen en el flujo mensual para no inventar fechas.</p>}
 <div className="info-card"><h3>Movimientos del periodo</h3>{flows.map(f=><div key={f.name} style={{margin:"12px 0"}}><div className="admin-heading"><span>{f.name}</span><strong>{soles(f.value)}</strong></div><div style={{height:10,background:"#e1e9e8",borderRadius:6,overflow:"hidden"}}><div style={{height:"100%",width:(100*f.value/max)+"%",background:f.color}}/></div></div>)}<p className="small-print">Flujo registrado: cobros menos pagos al personal y otros gastos pagados. No incluye saldos bancarios iniciales, impuestos no registrados ni movimientos externos.</p></div>
 <div className="admin-kpis">{[["Ventas de servicios completados",revenue],["Costo acordado del personal",labor],["Materiales consumidos registrados",materials],["Margen directo registrado",revenue-labor-materials]].map(([label,v])=><article key={label}><small>{label}</small><strong>{soles(Number(v))}</strong></article>)}</div>
 <p className="small-print">Margen directo por servicio completado: precio menos mano de obra acordada y materiales consumidos registrados, incluso si el consumo se registró en otro mes. No incluye materiales no registrados, depreciación, gastos generales ni impuestos. El flujo de caja usa fechas de pago.</p>
 <h3>Rentabilidad por distrito</h3><div className="admin-list">{districts.length?districts.map(d=><article className="admin-record" key={d.name}><h3>{d.name}</h3><p>{d.count} servicios completados</p><div className="admin-record-money"><span>Ventas <strong>{soles(d.sales)}</strong></span><span>Mano de obra <strong>{soles(d.labor)}</strong></span><span>Materiales <strong>{soles(d.materials)}</strong></span><span>Margen directo <strong>{soles(d.margin)}</strong></span></div></article>):<p>No hay servicios completados en el periodo.</p>}</div>
 <h3>Margen directo por servicio</h3><div className="lg-table-scroll"><table className="lg-data-table"><thead><tr><th>Servicio</th><th>Venta</th><th>Personal</th><th>Materiales registrados</th><th>Margen directo</th></tr></thead><tbody>{completed.map(b=><tr key={b.id}><td>{b.customer_name}<small>{b.service_date} · {b.district}</small></td><td>{soles(cents(b.price))}</td><td>{soles(cents(b.provider_cost))}</td><td>{soles(materialCosts.get(b.id)??0)}</td><td>{soles(cents(b.price)-cents(b.provider_cost)-(materialCosts.get(b.id)??0))}</td></tr>)}</tbody></table>{!completed.length&&<p>Sin servicios completados en el periodo.</p>}</div>
 <p className="small-print">Registra pagos de órdenes de compra únicamente en Proveedores y compras; se incorporan automáticamente como gastos de insumos.</p>
 <div className="admin-actions"><button type="button" className={"button "+(kind==="receipt"?"primary":"secondary")} onClick={()=>{setKind("receipt");setSelected("");setError("")}} disabled={busy}>Registrar cobro</button><button type="button" className={"button "+(kind==="expense"?"primary":"secondary")} onClick={()=>{setKind("expense");setError("")}} disabled={busy}>Registrar gasto</button></div>
 <form className="booking-form" key={kind+selected} onSubmit={save}><h3>{kind==="receipt"?"Cobro de cliente realizado":"Gasto operativo pagado"}</h3>
 {kind==="receipt"?<><label>Reserva con saldo<select required value={selected} disabled={busy} onChange={e=>setSelected(e.target.value)}><option value="">Seleccionar reserva</option>{eligible.map(b=><option value={b.id} key={b.id}>{b.customer_name} · {b.service_date} · {soles(cents(b.price)-cents(b.paid))} pendiente</option>)}</select></label><label>Método<select name="method" required disabled={busy}>{Object.entries(methods).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label></>:<><label>Categoría<select name="category" required disabled={busy}>{Object.entries(categories).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><label>Concepto<input name="description" required maxLength={250} disabled={busy}/></label></>}
 <label>Importe en soles<input type="number" name="amount" min=".01" max={booking&&kind==="receipt"?(cents(booking.price)-cents(booking.paid))/100:99999999.99} step=".01" required disabled={busy}/></label><label>Fecha efectiva<input name="paid_on" type="date" max={limaToday()} defaultValue={limaToday()} required disabled={busy}/></label><label>Referencia<input name="reference" maxLength={120} required disabled={busy} placeholder="Operación o recibo; evita datos bancarios sensibles"/></label><button className="button primary" disabled={busy||kind==="receipt"&&!booking}>{busy?"Registrando…":"Guardar movimiento"}</button></form>
 <h3>Historial del mes</h3><div className="admin-list">{movements.length?movements.map(r=><article key={r.label+r.id} className="admin-record"><h3>{r.label} · {soles(r.sign*cents(r.amount))}</h3><p>{r.paid_on} · {r.description||r.method||""}<br/>Referencia: {r.reference}</p></article>):<p>No hay movimientos registrados en este periodo.</p>}</div>
 </>}</section>
}
