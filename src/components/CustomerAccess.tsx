"use client";
import {useEffect,useState,type FormEvent} from "react";
import {CheckCircle2,CalendarDays} from "lucide-react";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Booking} from "@/lib/admin";
type Access={booking_id:string;email:string;active:boolean};
export function CustomerAccess({client,bookings}:{client:SupabaseClient;bookings:Booking[]}){
 const [rows,setRows]=useState<Access[]>([]),[id,setId]=useState(""),[query,setQuery]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(""),[loaded,setLoaded]=useState(false);
 async function load(){const r=await client.from("hogar_customer_access").select("booking_id,email,active");if(r.error){setLoaded(false);setError("No se pudo consultar el acceso de clientes.");return}setRows((r.data??[]) as Access[]);setLoaded(true)}
 useEffect(()=>{void load()},[client]);
 const selected=bookings.find(b=>b.id===id),access=rows.find(r=>r.booking_id===id);
 const results=bookings.filter(b=>[b.customer_name,b.customer_phone,b.district,b.service_date].some(v=>v.toLowerCase().includes(query.trim().toLowerCase())));
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!selected||busy||!loaded)return;const f=new FormData(e.currentTarget),email=String(f.get("email")||"").trim().toLowerCase();
  if(!f.has("verified")||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254){setError("Confirma la identidad y revisa el correo.");return}
  setBusy(true);setError("");setMessage("");
  try{const r=await client.from("hogar_customer_access").upsert({booking_id:id,email,active:f.has("active"),updated_at:new Date().toISOString()},{onConflict:"booking_id"});if(r.error){setError("No se pudo guardar el acceso.");return}await load();setMessage("Acceso actualizado. El cliente debe confirmar su correo para ingresar.");}catch{setError("No se pudo conectar.")}finally{setBusy(false)}
 }
 return <section className="workforce"><div className="admin-heading"><div><p className="eyebrow">ACCESO PRIVADO</p><h2>Portal de clientes</h2><p>Vincula cada reserva al correo verificado del cliente. El código de seguimiento no concede acceso por sí solo.</p></div><button className="button secondary" onClick={()=>void load()} disabled={busy}>Actualizar</button></div>
 {error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="admin-notice" role="status"><CheckCircle2 size={18}/> {message}</p>}
 <label>Buscar reserva<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nombre, teléfono, distrito o fecha"/></label>
 <form className="booking-form" onSubmit={save}><h3><CalendarDays size={20}/> Vincular reserva</h3><label>Reserva<select value={id} required disabled={busy||!loaded} onChange={e=>{setId(e.target.value);setMessage("");setError("")}}><option value="">Seleccionar</option>{results.map(b=><option key={b.id} value={b.id}>{b.customer_name} · {b.service_date} · {b.district}</option>)}</select></label>
 {selected&&<div key={id+String(access?.email)+String(access?.active)}><p>{selected.customer_name} · {selected.customer_phone}</p><label>Correo confirmado con el cliente<input name="email" type="email" maxLength={254} required defaultValue={access?.email??""} disabled={busy}/></label><label className="admin-checkbox"><input name="active" type="checkbox" defaultChecked={access?.active??true} disabled={busy}/> Acceso habilitado</label><label className="admin-checkbox"><input name="verified" type="checkbox" required disabled={busy}/> He comprobado que este correo pertenece al cliente de esta reserva.</label><button className="button primary" disabled={busy}>{busy?"Guardando…":"Guardar acceso"}</button></div>}</form>
 <div className="info-card"><strong>Accesos habilitados: {rows.filter(r=>r.active).length}</strong><p>Comparte con el cliente el enlace a su portal. No solicites sus credenciales.</p><a href="/cliente/" target="_blank" rel="noopener noreferrer">Abrir portal</a></div></section>
}
