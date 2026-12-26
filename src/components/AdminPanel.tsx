"use client";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import {createClient,type SupabaseClient,type Session} from "@supabase/supabase-js";
import {STATUSES,stats,money,dbMessage,type Booking,type Provider,type Status} from "@/lib/admin";
import {limaToday} from "@/lib/booking";
import {QualityPanel} from "./QualityPanel";
import {StaffAccess} from "./StaffAccess";
import {DispatchPanel} from "./DispatchPanel";
import {Workforce} from "./Workforce";
import {ProviderPayments} from "./ProviderPayments";
import {FinancePanel} from "./FinancePanel";
import {CustomerAccess} from "./CustomerAccess";
import {SITE_URL} from "@/lib/catalog";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let browserClient:SupabaseClient|null=null;
function getClient(){if(!url||!key)return null;return browserClient??=createClient(url,key,{auth:{storageKey:"hogar-calma-auth",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}
const str=(f:FormData,name:string)=>String(f.get(name)??"").trim();
const nullable=(f:FormData,name:string)=>str(f,name)||null;
const num=(f:FormData,name:string)=>str(f,name)===""?null:Number(str(f,name));
const scheduled=(s:Status)=>["confirmada","en_curso","completada"].includes(s);
type CommercialBooking=Booking & {tracking_code?:string|null;created_at?:string|null};

function Login({client,recoveryError=false}:{client:SupabaseClient;recoveryError?:boolean}){
 const [mode,setMode]=useState<"login"|"register"|"reset">(recoveryError?"reset":"login");
 const [busy,setBusy]=useState(false);const [notice,setNotice]=useState(recoveryError?"El enlace de recuperación no es válido o ha caducado. Solicita uno nuevo.":"");
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);const email=str(f,"email").toLowerCase();const password=String(f.get("password")??"");setBusy(true);setNotice("");
  try{
   if(mode==="reset"){const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:"https://limpiago.lat/admin/"});setNotice(error?"No se pudo solicitar el enlace. Verifica tu correo y vuelve a intentar.":"Si el correo está registrado, revisa tu bandeja de entrada.")}
   else if(mode==="register"){const {error,data}=await client.auth.signUp({email,password,options:{emailRedirectTo:SITE_URL+"/admin/"}});setNotice(error?"No se pudo activar la cuenta. Si ya existe, inicia sesión o recupera tu clave.":data.session?"Cuenta registrada.":"Revisa tu correo y confirma el enlace antes de ingresar.")}
   else {const {error}=await client.auth.signInWithPassword({email,password});if(error)setNotice("No se pudo iniciar sesión. Revisa tu clave y confirma tu correo.")}
  }catch{setNotice("No se pudo conectar. Vuelve a intentar.")}finally{setBusy(false)}
 }
 return <div className="admin-login"><p className="eyebrow">ACCESO PRIVADO</p><h1>Tu operación, en orden.</h1><p>Solo las cuentas autorizadas pueden acceder a las reservas y los cobros.</p><form className="booking-form" onSubmit={submit}>
 <h3>{mode==="login"?"Iniciar sesión":mode==="register"?"Activar cuenta autorizada":"Recuperar contraseña"}</h3>
 <label>Correo electrónico<input name="email" type="email" required autoComplete="email" maxLength={254}/></label>
 {mode!=="reset"&&<label>Contraseña<input name="password" type="password" required minLength={mode==="register"?12:1} autoComplete={mode==="register"?"new-password":"current-password"}/>{mode==="register"&&<small>Usa al menos 12 caracteres y confirma tu correo.</small>}</label>}
 {notice&&<p className="admin-notice" role="status">{notice}</p>}
 <button type="submit" className="button primary" disabled={busy}>{busy?"Procesando…":mode==="login"?"Ingresar":mode==="register"?"Activar cuenta":"Solicitar enlace"}</button>
 <div className="admin-actions">{mode!=="login"&&<button type="button" className="text-button admin-link" onClick={()=>{setMode("login");setNotice("")}}>Volver a ingresar</button>}{mode!=="register"&&<button type="button" className="text-button admin-link" onClick={()=>{setMode("register");setNotice("")}}>Primer acceso</button>}{mode!=="reset"&&<button type="button" className="text-button admin-link" onClick={()=>{setMode("reset");setNotice("")}}>Olvidé mi clave</button>}</div>
 </form></div>
}

function ResetPassword({client,onFinish}:{client:SupabaseClient;onFinish:()=>void}){
 const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);const f=new FormData(e.currentTarget),password=String(f.get("password")??"");if(password!==String(f.get("confirmPassword")??"")){setMessage("Las contraseñas no coinciden.");setBusy(false);return}try{const {error}=await client.auth.updateUser({password});if(error)setMessage("No se pudo cambiar la contraseña.");else {await client.auth.signOut();onFinish()}}catch{setMessage("No se pudo conectar.")}finally{setBusy(false)}}
 return <form onSubmit={submit} className="booking-form admin-login"><h2>Nueva contraseña</h2><label>Contraseña nueva (mínimo 12 caracteres)<input name="password" type="password" minLength={12} required autoComplete="new-password"/></label><label>Confirmar contraseña<input name="confirmPassword" type="password" minLength={12} required autoComplete="new-password"/></label>{message&&<p role="alert">{message}</p>}<button className="button primary" disabled={busy}>Guardar contraseña</button></form>
}

function ProviderForm({row,onSave,onCancel,busy}:{row:Provider|null;onSave:(f:FormData)=>void;onCancel:()=>void;busy:boolean}){
 return <form className="booking-form admin-editor" onSubmit={e=>{e.preventDefault();onSave(new FormData(e.currentTarget))}}>
 <div className="admin-heading"><h3>{row?"Editar colaborador":"Registrar personal o aliado"}</h3><button className="button secondary" type="button" onClick={onCancel}>Cerrar</button></div>
 <div className="field-grid"><label>Nombre o empresa<input name="name" maxLength={100} required defaultValue={row?.name}/></label><label>Teléfono<input name="phone" type="tel" maxLength={30} defaultValue={row?.phone??""}/></label></div>
 <div className="field-grid">{(["spanish_level","english_level","german_level"] as const).map((key,i)=><label key={key}>{["Español","Inglés","Alemán"][i]}<select name={key} defaultValue={row?.[key]??""}><option value="">No registrado</option>{["No habla","Básico","Intermedio","Avanzado","Nativo"].map((v,n)=><option key={n} value={n}>{v}</option>)}</select></label>)}</div><label>Zonas y disponibilidad<input name="zones" maxLength={250} defaultValue={row?.zones??""}/></label><label>Observaciones<textarea name="notes" maxLength={1000} rows={2} defaultValue={row?.notes??""}/></label>
 <label className="admin-checkbox"><input type="checkbox" name="active" defaultChecked={row?.active??true}/> Disponible para asignar</label>
 <button className="button primary" disabled={busy}>{busy?"Guardando…":"Guardar colaborador"}</button></form>
}

function BookingForm({row,providers,bookings,onSave,onCancel,busy}:{row:Booking|null;providers:Provider[];bookings:Booking[];onSave:(f:FormData)=>void;onCancel:()=>void;busy:boolean}){
 const [status,setStatus]=useState<Status>(row?.status??"consulta");
 const [language,setLanguage]=useState(row?.preferred_language??"");
 const [district,setDistrict]=useState(row?.district??"");
 const [date,setDate]=useState(row?.service_date??limaToday());
 const [start,setStart]=useState(row?.start_time.slice(0,5)??"09:00");
 const [duration,setDuration]=useState(row?.duration_hours??4);
 const minutes=(v:string)=>Number(v.slice(0,2))*60+Number(v.slice(3,5));
 const normalize=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const candidates=providers.filter(p=>p.active||p.id===row?.provider_id).map(p=>{
 const level=language==="es"?p.spanish_level:language==="en"?p.english_level:language==="de"?p.german_level:null;
 const conflict=bookings.some(b=>b.id!==row?.id&&b.provider_id===p.id&&b.service_date===date&&["confirmada","en_curso","completada"].includes(b.status)&&minutes(b.start_time)<minutes(start)+duration*60&&minutes(start)<minutes(b.start_time)+b.duration_hours*60);
 const zone=!!district.trim()&&normalize(p.zones??"").includes(normalize(district));
 return {p,level,conflict,zone,score:(conflict||!p.active?-100:0)+(zone?10:0)+(language?(level??-1)*5:0)};
 }).sort((a,b)=>b.score-a.score);
 return <form className="booking-form admin-editor" onSubmit={e=>{e.preventDefault();onSave(new FormData(e.currentTarget))}}>
 <div className="admin-heading"><h3>{row?"Editar reserva":"Registrar consulta de WhatsApp"}</h3><button type="button" className="button secondary" onClick={onCancel}>Cerrar</button></div>
 <div className="field-grid">
 <label>Nombre del cliente<input name="customer_name" maxLength={100} required defaultValue={row?.customer_name}/></label>
 <label>Teléfono<input name="customer_phone" type="tel" minLength={7} maxLength={30} required defaultValue={row?.customer_phone}/></label>
 <label>Idioma preferido<select name="preferred_language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="">No registrado</option><option value="es">Español</option><option value="en">Inglés</option><option value="de">Alemán</option></select></label><label>Distrito<input name="district" maxLength={100} required value={district} onChange={e=>setDistrict(e.target.value)}/></label>
 <label>Dirección o sector (si es necesario)<input name="address_note" maxLength={250} defaultValue={row?.address_note??""}/></label>
 <label>Servicio<select name="service" defaultValue={row?.service??"Mantenimiento"}><option>Mantenimiento</option><option>Profunda</option><option>Recurrente</option></select></label>
 <label>Estado<select name="status" value={status} onChange={e=>setStatus(e.target.value as Status)}>{Object.entries(STATUSES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label>Fecha<input name="service_date" type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label>Inicio (hora Lima)<input name="start_time" type="time" required value={start} onChange={e=>setStart(e.target.value)}/></label>
 <label>Duración (horas)<input name="duration_hours" type="number" min={1} max={12} step={1} required value={duration} onChange={e=>setDuration(Number(e.target.value))}/></label>
 <label>Personal / aliado<select name="provider_id" required={scheduled(status)} defaultValue={row?.provider_id??""}><option value="">Sin asignar</option>{candidates.map(({p,level,conflict,zone})=><option key={p.id} value={p.id} disabled={conflict||!p.active}>{p.name}{conflict?" · horario ocupado":!p.active?" · inactivo":""}{zone?" · zona compatible":""}{language?" · idioma "+(level==null?"sin verificar":["no habla","básico","intermedio","avanzado","nativo"][level]):""}</option>)}</select></label>
 <label>Precio acordado (S/)<input type="number" name="price" min="0" step=".01" max="99999999.99" required={scheduled(status)} defaultValue={row?.price??""}/></label>
 <label>Costo del personal (S/)<input type="number" name="provider_cost" min="0" step=".01" max="99999999.99" required={scheduled(status)} defaultValue={row?.provider_cost??""}/></label>
 <label>Monto cobrado (S/)<input type="number" name="paid" readOnly value={row?.paid??0}/><small>Registra los cobros efectivos desde Finanzas.</small></label>
 </div>
 <label>Notas de coordinación<textarea name="notes" rows={3} maxLength={1500} defaultValue={row?.notes??""}/></label>
 <p className="small-print">El personal se ordena por compatibilidad de idioma y zona; confirma su disponibilidad real antes de asignar. Registrar aquí no envía mensajes al cliente. Confirma fecha, alcance y precio por WhatsApp antes de cambiar el estado.</p>
 <button className="button primary" disabled={busy}>{busy?"Guardando…":"Guardar reserva"}</button></form>
}

const languageLabels:Record<string,string>={es:"Español",en:"Inglés",de:"Alemán"};
const contactPhone=(value:string)=>{const p=value.replace(/[\s()-]/g,"");if(/^\+?[1-9]\d{6,14}$/.test(p)){const digits=p.replace(/^\+/,"");return /^9\d{8}$/.test(digits)?"51"+digits:digits}return ""};
function contactLink(b:CommercialBooking){
 const phone=contactPhone(b.customer_phone);
 if(!phone)return null;
 const messages={es:"Hola, te contactamos de LimpiaGo para coordinar tu solicitud de limpieza.",en:"Hello, this is LimpiaGo. We are contacting you to coordinate your cleaning request.",de:"Hallo, hier ist LimpiaGo. Wir möchten Ihre Reinigungsanfrage mit Ihnen abstimmen."};
 const lang=b.preferred_language==="en"?"en":b.preferred_language==="de"?"de":"es";
 return "https://wa.me/"+phone+"?text="+encodeURIComponent(messages[lang]+(b.tracking_code?" ("+b.tracking_code+")":""));
}
function CommercialPanel({bookings,onEdit}:{bookings:CommercialBooking[];onEdit:(b:CommercialBooking)=>void}){
 const [stage,setStage]=useState<Status|"todos">("todos");
 const [language,setLanguage]=useState("todos"),[query,setQuery]=useState(""),[aging,setAging]=useState(false),[history,setHistory]=useState<string|null>(null);
 const now=Date.now();
 const pending=(b:CommercialBooking)=>b.status==="consulta"||b.status==="cotizada";
 const stale=(b:CommercialBooking)=>pending(b)&&now-Date.parse(b.updated_at)>=86400000;
 const term=query.trim().toLowerCase();
 const visible=bookings.filter(b=>(stage==="todos"||stage===b.status)&&(language==="todos"||(b.preferred_language||"sin")==language)&&(!aging||stale(b))&&[b.customer_name,b.customer_phone,b.district,b.service,b.tracking_code||""].some(v=>v.toLowerCase().includes(term))).sort((a,b)=>Number(pending(b))-Number(pending(a))||Date.parse(b.created_at||b.updated_at)-Date.parse(a.created_at||a.updated_at));
 const past=history?bookings.filter(b=>contactPhone(b.customer_phone)===history).sort((a,b)=>b.service_date.localeCompare(a.service_date)):[];
 const stageRows=Object.entries(STATUSES) as [Status,string][];
 return <section aria-label="Gestión comercial">
 <div className="admin-heading"><div><p className="eyebrow">CRM COMERCIAL</p><h2>Embudo y seguimiento</h2><p>Gestiona las consultas web y manuales desde el primer contacto hasta el cierre.</p></div></div>
 <div className="admin-kpis">{stageRows.map(([k,label])=><article key={k}><small>{label}</small><strong>{bookings.filter(b=>b.status===k).length}</strong><button type="button" className={"button "+(stage===k?"primary":"secondary")} aria-pressed={stage===k} onClick={()=>setStage(stage===k?"todos":k)}>Ver</button></article>)}</div>
 <p className="admin-notice">{bookings.filter(stale).length} consultas o cotizaciones sin cambios en 24 horas o más. La fecha de actualización no equivale a una confirmación de contacto.</p>
 <div className="admin-search"><label>Buscar<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cliente, código LG, teléfono o distrito"/></label><label>Estado<select value={stage} onChange={e=>setStage(e.target.value as Status|"todos")}><option value="todos">Todos</option>{stageRows.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Idioma<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="todos">Todos</option><option value="es">Español</option><option value="en">Inglés</option><option value="de">Alemán</option><option value="sin">No registrado</option></select></label></div>
 <label className="admin-checkbox"><input type="checkbox" checked={aging} onChange={e=>setAging(e.target.checked)}/> Solo pendientes sin cambios durante 24 h</label>
 {history&&<div className="info-card"><div className="admin-heading"><h3>Historial del cliente ({past.length})</h3><button type="button" className="button secondary" onClick={()=>setHistory(null)}>Cerrar historial</button></div>{past.map(b=><p key={b.id}>{b.service_date} · {b.service} · {STATUSES[b.status]} · {b.price===null?"Por cotizar":money(b.price)} <button type="button" className="text-button admin-link" onClick={()=>onEdit(b)}>Abrir</button></p>)}</div>}
 <div className="admin-list">{visible.length?visible.map(b=>{const link=contactLink(b),phone=contactPhone(b.customer_phone);return <article key={b.id} className="admin-record">
 <div className="admin-heading"><span className={"admin-tag "+b.status}>{STATUSES[b.status]}</span><span>{b.tracking_code||"Sin código web"}</span></div>
 <h3>{b.customer_name}</h3><p>{b.district} · {b.service}<br/>{b.customer_phone} · {languageLabels[b.preferred_language||""]||"Idioma no registrado"}<br/>{pending(b)?"Fecha preferida":"Fecha del servicio"}: {b.service_date}</p>
 {stale(b)&&<p className="small-print">Requiere revisión: sin cambios durante 24 h o más.</p>}
 <div className="admin-record-money"><span>Precio <strong>{b.price===null?"Por cotizar":money(b.price)}</strong></span><span>Saldo <strong>{b.price===null?"Pendiente":money(Math.max(0,b.price-b.paid))}</strong></span></div>
 <div className="admin-actions"><button type="button" className="button primary" onClick={()=>onEdit(b)}>{b.status==="consulta"?"Gestionar consulta":b.status==="cotizada"?"Revisar cotización":"Ver servicio"}</button>{link&&<a className="button secondary" href={link} target="_blank" rel="noopener noreferrer">WhatsApp</a>}{phone&&<button type="button" className="button secondary" onClick={()=>setHistory(phone)}>Historial</button>}</div>
 </article>}):<div className="info-card"><h3>No hay consultas que coincidan</h3><p>Cuando lleguen nuevas solicitudes, aparecerán aquí. También puedes registrarlas manualmente.</p></div>}</div>
 </section>
}

function Workspace({client,session}:{client:SupabaseClient;session:Session}){
 const [authorized,setAuthorized]=useState<boolean|null>(null);
 const [bookings,setBookings]=useState<CommercialBooking[]>([]);const [providers,setProviders]=useState<Provider[]>([]);
 const [tab,setTab]=useState<"comercial"|"reservas"|"personal"|"calidad"|"operaciones"|"finanzas"|"clientes">("comercial");const [filter,setFilter]=useState<"todos"|Status>("todos");const [query,setQuery]=useState("");
 const [editor,setEditor]=useState<"booking"|"provider"|null>(null);const [booking,setBooking]=useState<Booking|null>(null);const [provider,setProvider]=useState<Provider|null>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [message,setMessage]=useState("");
 const seen=useRef<Set<string>|null>(null);const [newCount,setNewCount]=useState(0);
 const reload=useCallback(async()=>{
  setError("");const {data:membership,error:memberError}=await client.from("hogar_members").select("role").maybeSingle();
  if(memberError){setAuthorized(null);setError("No se pudo comprobar el acceso. Actualiza e inténtalo nuevamente.");return}
  if(!membership){setAuthorized(false);setBookings([]);setProviders([]);seen.current=null;setNewCount(0);return}
  setAuthorized(true);
  const [b,p]=await Promise.all([client.from("hogar_bookings").select("*").order("service_date").order("start_time"),client.from("hogar_providers").select("*").order("name")]);
  if(b.error||p.error){setError("No se pudieron cargar todos los datos. Actualiza para volver a intentar.");return}
  const rows=(b.data??[]) as CommercialBooking[];const ids=new Set(rows.map(row=>row.id));if(seen.current){const previous=seen.current;const added=rows.filter(row=>row.status==="consulta"&&!previous.has(row.id)).length;if(added)setNewCount(n=>n+added)}seen.current=ids;setBookings(rows);setProviders((p.data??[]) as Provider[]);
 },[client]);
 useEffect(()=>{void reload()},[reload]);
 useEffect(()=>{if(authorized!==true||editor||busy)return;const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void reload()},60000);return ()=>window.clearInterval(timer)},[authorized,editor,busy,reload]);
 const close=()=>{setEditor(null);setError("");setMessage("")};
 async function save(f:FormData,kind:"booking"|"provider"){
  setBusy(true);setError("");setMessage("");
  try{
   let result;
   if(kind==="booking"){
    const payload={preferred_language:nullable(f,"preferred_language"),customer_name:str(f,"customer_name"),customer_phone:str(f,"customer_phone"),district:str(f,"district"),address_note:nullable(f,"address_note"),service:str(f,"service"),service_date:str(f,"service_date"),start_time:str(f,"start_time"),duration_hours:Number(str(f,"duration_hours")),status:str(f,"status"),provider_id:nullable(f,"provider_id"),price:num(f,"price"),provider_cost:num(f,"provider_cost"),paid:booking?.paid??0,notes:nullable(f,"notes")};
    if(payload.paid>(payload.price??0)){setError("El monto cobrado no puede superar el precio acordado.");return}
    const table=client.from("hogar_bookings");result=booking?await table.update(payload).eq("id",booking.id).eq("updated_at",booking.updated_at).select("id").single():await table.insert(payload).select("id").single();
   }else{
    const payload={spanish_level:num(f,"spanish_level"),english_level:num(f,"english_level"),german_level:num(f,"german_level"),name:str(f,"name"),phone:nullable(f,"phone"),zones:nullable(f,"zones"),notes:nullable(f,"notes"),active:f.has("active")};
    const table=client.from("hogar_providers");result=provider?await table.update(payload).eq("id",provider.id).select("id").single():await table.insert(payload).select("id").single();
   }
   if(result.error){setError(result.error.code==="PGRST116"?"El registro cambió. Cierra y actualiza antes de volver a editar.":dbMessage(result.error.code));return}
   setEditor(null);await reload();setMessage("Cambios guardados.");
  }catch{setError("No se pudo conectar. Vuelve a intentar.")}finally{setBusy(false)}
 }
 if(authorized!==true)return <div className="admin-login"><h2>{authorized===null?"Verificando acceso…":"Acceso no autorizado"}</h2><p>{authorized===false?"Tu correo no está habilitado para el panel. Contacta al administrador.":error||"Estamos comprobando tus permisos."}</p><div className="admin-actions"><button className="button secondary" onClick={()=>void reload()}>Reintentar</button><button className="button secondary" onClick={()=>void client.auth.signOut()}>Cerrar sesión</button></div></div>;
 const totals=stats(bookings),q=query.toLowerCase().trim();
 const visible=bookings.filter(b=>(filter==="todos"||b.status===filter)&&[b.customer_name,b.district,b.customer_phone,b.service,b.tracking_code||""].some(v=>v.toLowerCase().includes(q)));
 return <>
 <div className="admin-heading"><div><p className="eyebrow">OPERACIÓN INTERNA · LIMA</p><h1>Panel de gestión LimpiaGo</h1><p className="admin-user">{session.user.email}</p></div><div className="admin-actions"><button className="button secondary" onClick={()=>void reload()}>Actualizar</button><button className="button secondary" onClick={()=>void client.auth.signOut()}>Salir</button></div></div>
 <div className="admin-kpis">{[["Consultas pendientes",totals.pending],["Servicios programados",totals.scheduled],["Cobrado registrado",money(totals.collected)],["Saldo por cobrar",money(totals.outstanding)],["Margen completado*",money(totals.margin)]].map(([label,value])=><article key={label}><small>{label}</small><strong>{value}</strong></article>)}</div><p className="small-print">* Margen bruto de servicios completados: precio menos costo de personal; no incluye otros gastos ni impuestos.</p>
 {newCount>0&&<div className="admin-notice" role="status">{newCount} consultas nuevas desde la última revisión. <button type="button" className="text-button admin-link" onClick={()=>{setNewCount(0);close();setTab("comercial")}}>Ver CRM y marcar aviso como leído</button></div>}
 <div className="admin-toolbar"><div className="admin-actions"><button className={"button "+(tab==="comercial"?"primary":"secondary")} onClick={()=>{close();setTab("comercial")}}>CRM comercial</button><button className={"button "+(tab==="reservas"?"primary":"secondary")} onClick={()=>{close();setTab("reservas")}}>Reservas</button><button className={"button "+(tab==="personal"?"primary":"secondary")} onClick={()=>{close();setTab("personal")}}>Personal y aliados</button><button className={"button "+(tab==="calidad"?"primary":"secondary")} onClick={()=>{close();setTab("calidad")}}>Calidad</button><button className={"button "+(tab==="operaciones"?"primary":"secondary")} onClick={()=>{close();setTab("operaciones")}}>Operaciones</button><button className={"button "+(tab==="finanzas"?"primary":"secondary")} onClick={()=>{close();setTab("finanzas")}}>Finanzas</button><button className={"button "+(tab==="clientes"?"primary":"secondary")} onClick={()=>{close();setTab("clientes")}}>Clientes</button></div>{(tab==="comercial"||tab==="reservas"||tab==="personal")&&<button className="button primary" disabled={busy} onClick={()=>{setError("");setMessage("");setBooking(null);setProvider(null);setEditor(tab==="personal"?"provider":"booking")}}>{tab==="personal"?"+ Nuevo personal":"+ Nueva consulta"}</button>}</div>
 {error&&<p className="form-error admin-notice" role="alert">{error}</p>}{message&&<p className="admin-notice" role="status">{message}</p>}
 {editor==="booking"&&<BookingForm key={booking?.id??"new"} row={booking} providers={providers} bookings={bookings} onSave={f=>void save(f,"booking")} onCancel={close} busy={busy}/>}
 {editor==="provider"&&<ProviderForm key={provider?.id??"new"} row={provider} onSave={f=>void save(f,"provider")} onCancel={close} busy={busy}/>}
 {tab==="clientes"?<CustomerAccess client={client} bookings={bookings}/>:tab==="finanzas"?<FinancePanel client={client} onChange={reload}/>:tab==="comercial"?<CommercialPanel bookings={bookings} onEdit={b=>{setBooking(b);setEditor("booking");setError("");setMessage("");window.scrollTo({top:0,behavior:"smooth"})}}/>:tab==="reservas"?<>
 <div className="admin-search"><label>Buscar<input placeholder="Cliente, teléfono, distrito, código…" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Estado<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="todos">Todos</option>{Object.entries(STATUSES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
 <div className="admin-list">{visible.length?visible.map(b=><article key={b.id} className="admin-record"><div className="admin-heading"><span className={"admin-tag "+b.status}>{STATUSES[b.status]}</span><button className="button secondary" onClick={()=>{setBooking(b);setEditor("booking");setError("");setMessage("");window.scrollTo({top:0,behavior:"smooth"})}}>Editar</button></div><h3>{b.customer_name}</h3>{b.tracking_code&&<p>Código: {b.tracking_code} · {languageLabels[b.preferred_language||""]||"Idioma no registrado"}</p>}<p>{b.service} · {b.district}<br/>{b.service_date} · {b.start_time.slice(0,5)} · {b.duration_hours} h</p><p>{b.customer_phone}<br/>Personal: {providers.find(p=>p.id===b.provider_id)?.name??"Sin asignar"}</p><div className="admin-record-money"><span>Precio <strong>{b.price===null?"Por cotizar":money(b.price)}</strong></span><span>Cobrado <strong>{money(b.paid)}</strong></span><span>Costo <strong>{b.provider_cost===null?"Pendiente":money(b.provider_cost)}</strong></span></div></article>):<div className="info-card"><h3>Sin reservas para mostrar</h3><p>Registra una consulta cuando un cliente te contacte por WhatsApp.</p></div>}</div>
 </>:tab==="personal"?<div className="admin-list">{providers.length?providers.map(p=><article className="admin-record" key={p.id}><div className="admin-heading"><span className="admin-tag">{p.active?"Disponible":"Inactivo"}</span><button className="button secondary" onClick={()=>{setProvider(p);setEditor("provider");setError("");setMessage("");window.scrollTo({top:0,behavior:"smooth"})}}>Editar</button></div><h3>{p.name}</h3><p>{p.phone??"Sin teléfono"}<br/>{p.zones??"Zonas por definir"}</p></article>):<div className="info-card"><h3>Tu equipo todavía está vacío</h3><p>Agrega personal o empresas aliadas para asignar tus servicios.</p></div>}</div>:tab==="calidad"?<QualityPanel client={client} bookings={bookings} providers={providers}/>:<DispatchPanel bookings={bookings} providers={providers} onEdit={b=>{setTab("reservas");setBooking(b);setEditor("booking");window.scrollTo({top:0,behavior:"smooth"})}}/>}
 {tab==="personal"&&<><StaffAccess client={client} providers={providers}/><Workforce client={client} bookings={bookings} providers={providers}/><ProviderPayments client={client} bookings={bookings} providers={providers}/></>}
 </>
}

export default function AdminPanel(){
 const [client,setClient]=useState<SupabaseClient|null>(null);const [session,setSession]=useState<Session|null>(null);const [ready,setReady]=useState(false);const [recovery,setRecovery]=useState(false);const [recoveryError,setRecoveryError]=useState(false);
 useEffect(()=>{
  const hash=new URLSearchParams(window.location.hash.slice(1));const query=new URLSearchParams(window.location.search);if(hash.get("error_code")||query.get("error_code")){setRecoveryError(true);window.history.replaceState(null,"",window.location.pathname)}
  const c=getClient();setClient(c);if(!c){setReady(true);return}
  const {data:{subscription}}=c.auth.onAuthStateChange((event,s)=>{if(event==="PASSWORD_RECOVERY")setRecovery(true);setSession(s);setReady(true)});
  return ()=>subscription.unsubscribe();
 },[]);
 if(!ready)return <p className="admin-login" role="status">Preparando el panel…</p>;
 if(!client)return <div className="admin-login"><h2>Panel no configurado</h2><p>Faltan los datos de conexión. Contacta al administrador.</p></div>;
 return recovery&&session?<ResetPassword client={client} onFinish={()=>setRecovery(false)}/>:session?<Workspace key={session.user.id} client={client} session={session}/>:<Login client={client} recoveryError={recoveryError}/>;
}
