"use client";
import {marketingMarker} from "@/lib/marketing";
import { useState, useEffect, type FormEvent } from "react";
import { SERVICES, ZONES, HOURLY_PLANS, type ServiceSlug } from "@/lib/catalog";
import { bookingUrl, limaToday, validateBooking, SLOTS, PROPERTY_TYPES, PRODUCTS, DISCOVERY_SOURCES, type BookingInput } from "@/lib/booking";
import { ArrowRight, Calendar, CheckCircle2, Clock } from "lucide-react";

export function BookingForm({ initialService="limpieza-mantenimiento", initialDistrict="", origin }: {initialService?:ServiceSlug; initialDistrict?:string; origin?:string}) {
  const [input,setInput] = useState<BookingInput>({
    service:initialService,district:initialDistrict,property:"Por definir",size:"",date:"",slot:"Por coordinar",products:"Por definir",name:"",notes:""
  });
  const [adjustHours,setAdjustHours]=useState(false);
  const [discovery,setDiscovery]=useState<string>("Por indicar");
  const [today,setToday]=useState("");
  const [prepared,setPrepared]=useState<string|null>(null);
  const [error,setError]=useState("");
  const [phone,setPhone]=useState("");
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [tracking,setTracking]=useState("");
  const [fallback,setFallback]=useState<string|null>(null);
  useEffect(()=>{
    setToday(limaToday());
    function choose(e:Event) {
      const choice=(e as CustomEvent<ServiceSlug>).detail;
      if(SERVICES.some(s=>s.slug===choice)){setInput(i=>({...i,service:choice,hours:undefined}));setPrepared(null);setError("");setFallback(null);}
    }
    function chooseHours(e:Event){ const hours=(e as CustomEvent<number>).detail; if(HOURLY_PLANS.some(p=>p.hours===hours)){setInput(i=>({...i,service:"limpieza-mantenimiento",hours}));setPrepared(null);setError("");} }
    function chooseEstimate(e:Event){const data=(e as CustomEvent<{hours:number;size:string;property?:string;frequency?:string}>).detail;if(HOURLY_PLANS.some(p=>p.hours===data.hours)&&typeof data.size==="string"&&data.size.length<=100){setInput(i=>({...i,service:"limpieza-mantenimiento",hours:data.hours,size:data.size,property:PROPERTY_TYPES.includes(data.property as typeof PROPERTY_TYPES[number])?data.property!:i.property,notes:[i.notes.replace(/(?:\n|^)Frecuencia solicitada: [^\n]*/g,"").trim(),data.frequency?"Frecuencia solicitada: "+data.frequency:""].filter(Boolean).join("\n").slice(0,400)}));setPrepared(null);setError("");}}
    function chooseExtras(e:Event){const items=(e as CustomEvent<string[]>).detail;if(Array.isArray(items)&&items.every(x=>typeof x==="string")){setInput(i=>({...i,notes:[i.notes.replace(/(?:\n|^)Extras solicitados: [^\n]*/g,"").trim(),items.length?"Extras solicitados: "+items.join(", "):""].filter(Boolean).join("\n").slice(0,400)}));setPrepared(null);setError("");}}
    window.addEventListener("limpiago-extras",chooseExtras);
    window.addEventListener("limpiago-estimate",chooseEstimate);
    window.addEventListener("limpiago-hours",chooseHours);
    window.addEventListener("hogar-service",choose);
    return ()=>{window.removeEventListener("limpiago-extras",chooseExtras);window.removeEventListener("limpiago-estimate",chooseEstimate);window.removeEventListener("hogar-service",choose);window.removeEventListener("limpiago-hours",chooseHours);};
  },[]);
  function change<K extends keyof BookingInput>(key:K,value:BookingInput[K]){
    setInput(prev=>({...prev,[key]:value,...(key==="service"?{hours:undefined}:{})}));setPrepared(null);setError("");
  }
  const plan=HOURLY_PLANS.find(p=>p.hours===input.hours);
  const selected=SERVICES.find(s=>s.slug===input.service) ?? SERVICES[0];
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!validateBooking(input)){
      setError("Revisa el nombre, distrito y una fecha válida de hoy en adelante.");
      return;
    }
    if(busy) return;
    const normalized=phone.replace(/[\s()-]/g,"");
    if(!/^\+[1-9]\d{6,14}$/.test(normalized)||!consent){setError("Indica un teléfono internacional válido y acepta la privacidad.");return;}
    setBusy(true);setError("");setPrepared(null);setFallback(null);
    try{
      const response=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customer_name:input.name,customer_phone:normalized,district:input.district,service:selected.label,service_date:input.date,duration_hours:input.hours??4,preferred_language:"es",consent,notes:[marketingMarker(window.location.search),input.property,input.size,input.slot,input.products,input.notes,origin,discovery,"Duración referencial"].filter(Boolean).join(" | ")})});
      const result=await response.json();
      if(!response.ok||!result.success||typeof result.trackingCode!=="string")throw new Error("No pudimos registrar tu consulta. Intenta nuevamente.");
      setTracking(result.trackingCode);
      setPrepared(bookingUrl(input,origin,discovery)+"%0A"+encodeURIComponent("Código de seguimiento: "+result.trackingCode));
    }catch{setError("No pudimos confirmar el registro de tu consulta. Puedes reintentar o contactar por WhatsApp.");setFallback(bookingUrl(input,origin,discovery));}finally{setBusy(false);}
  }
  return <div className="booking-shell" id="reservar">
    <div className="booking-intro">
      <p className="eyebrow">TU PRÓXIMA LIMPIEZA</p>
      <h2>Organiza tu visita.</h2>
      <p>Cuéntanos qué necesitas. Revisamos horarios y personal disponible, y te confirmamos el precio antes de reservar.</p>
      <div className="summary-card">
        <div className="summary-top"><Clock size={21}/><span>Servicio elegido</span></div>
        <h3>{selected.title}</h3><p>{plan?`${plan.hours} horas solicitadas`:selected.duration}</p>
        <div className="price-summary">{plan ? <strong>A confirmar</strong> : selected.price ? <><strong>S/ {selected.price}</strong><span>precio referencial</span></> : <strong>A cotizar</strong>}</div>
        <p className="muted">La zona, insumos y tareas pueden cambiar la tarifa. El envío de la consulta no confirma la visita ni cobra dinero.</p>
      </div>
    </div>
    <form className="booking-form" onSubmit={submit}>
      <h3>Solicita una cotización</h3>
      <div className="field-grid">
        <label>Servicio<select value={input.service} onChange={e=>change("service",e.target.value as ServiceSlug)}>{SERVICES.map(s=><option key={s.slug} value={s.slug}>{s.title}</option>)}</select></label>
        <label>Distrito<select aria-label="Distrito" required value={input.district} onChange={e=>change("district",e.target.value)}><option value="">Selecciona tu distrito</option>{ZONES.map(z=><option key={z.slug} value={z.name}>{z.name}</option>)}</select></label>
        <label>Fecha preferida<input type="date" min={today||undefined} required value={input.date} onChange={e=>change("date",e.target.value)}/></label>
        <label>Horario preferido<select value={input.slot} onChange={e=>change("slot",e.target.value)}>{SLOTS.map(s=><option key={s}>{s}</option>)}</select></label>
      </div>
      {input.service==="limpieza-mantenimiento"&&plan&&<div><button type="button" className="text-button" onClick={()=>setAdjustHours(v=>!v)}>{adjustHours?"Ocultar ajuste":"Ajustar duración (opcional)"}</button>{adjustHours&&<label>Duración deseada<select value={input.hours??""} onChange={e=>change("hours",Number(e.target.value))}>{HOURLY_PLANS.map(p=><option key={p.hours} value={p.hours}>{p.hours} horas</option>)}</select></label>}</div>}
      <label>Tu nombre<input autoComplete="given-name" maxLength={80} required value={input.name} placeholder="¿Cómo te llamas?" onChange={e=>change("name",e.target.value)}/></label>
      <label>Teléfono internacional<input type="tel" autoComplete="tel" required maxLength={30} placeholder="+51 999 999 999" value={phone} onChange={e=>{setPhone(e.target.value);setPrepared(null);setError("");setFallback(null)}}/></label>
      <label><span><input type="checkbox" required checked={consent} onChange={e=>{setConsent(e.target.checked);setPrepared(null);setError("");setFallback(null)}}/> Acepto el tratamiento de mis datos para gestionar la consulta según la <a href="/privacidad/">política de privacidad</a>.</span></label>
      <details className="quote-details" open={input.notes.includes("Extras solicitados:")||undefined}><summary>Cuéntanos más de tu hogar <span>Opcional</span></summary><div className="quote-details-body">
        <div className="field-grid"><label>Tipo de vivienda<select value={input.property} onChange={e=>change("property",e.target.value)}>{PROPERTY_TYPES.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Ambientes o tamaño<input maxLength={100} placeholder="Ej. 2 dormitorios, 1 baño" value={input.size} onChange={e=>change("size",e.target.value)}/></label></div>
        <label>Productos e implementos<select value={input.products} onChange={e=>change("products",e.target.value)}>{PRODUCTS.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>¿Cómo nos conociste? (opcional)<select value={discovery} onChange={e=>{setDiscovery(e.target.value);setPrepared(null);setError("");setFallback(null)}}>{DISCOVERY_SOURCES.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>¿Algo que debamos priorizar?<textarea maxLength={400} rows={3} value={input.notes} placeholder="Ej. cocina y baños. Evita escribir tu dirección exacta aquí." onChange={e=>change("notes",e.target.value)}/></label>
      </div></details>
      {error&&<p className="form-error" role="alert">{error}</p>}
      {error&&fallback&&<a className="button secondary" href={fallback} target="_blank" rel="noopener noreferrer">Contactar por WhatsApp sin confirmación de registro</a>}
      {prepared ? <div className="prepared" role="status"><CheckCircle2 size={22}/><div><strong>Consulta registrada: {tracking}</strong><p>Abre WhatsApp, revisa el resumen y envíalo para que podamos confirmarte.</p><a className="button primary" href={prepared} target="_blank" rel="noopener noreferrer">Abrir WhatsApp <ArrowRight size={18}/></a></div></div> : <button className="button primary form-cta" type="submit" disabled={busy}><Calendar size={19}/> {busy?"Registrando...":"Registrar solicitud"} <ArrowRight size={18}/></button>}
      <p className="small-print">Registramos tu consulta para coordinar el servicio. Puedes revisar el mensaje antes de enviarlo por WhatsApp. <a href="/privacidad/">Privacidad</a>.</p>
    </form>
  </div>
}
export function SelectService({service,children}:{service:ServiceSlug;children:React.ReactNode}){
  return <a href="#reservar" className="button secondary" onClick={()=>window.dispatchEvent(new CustomEvent("hogar-service",{detail:service}))}>{children}<ArrowRight size={17}/></a>
}
