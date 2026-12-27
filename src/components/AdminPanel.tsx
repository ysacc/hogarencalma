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
import {BookingTable} from "./BookingTable";
import {RecurringPanel} from "./RecurringPanel";
import {CommercialFollowup} from "./CommercialFollowup";
import {MarketingPanel} from "./MarketingPanel";
import {InsightsPanel} from "./InsightsPanel";
import {InventoryPanel} from "./InventoryPanel";
import {PurchasingPanel} from "./PurchasingPanel";
import {WebsiteVideoAdmin} from "./WebsiteVideoAdmin";
import {EnterprisePanel} from "./EnterprisePanel";
import {bookingInterval,blockedForBooking,overlaps,scheduledBooking,type AvailabilityBlock} from "@/lib/calendar";
import {LayoutDashboard,CalendarDays,Users,UserRound,Star,ClipboardList,Wallet,RefreshCw,LogOut,Plus,Menu,ChevronDown,Repeat,Bell,TrendingUp,BarChart3,Package,Truck,ShieldCheck,Video} from "lucide-react";
import {toast} from "sonner";
import {SITE_URL} from "@/lib/catalog";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let browserClient:SupabaseClient|null=null;
function getClient(){if(!url||!key)return null;return browserClient??=createClient(url,key,{auth:{storageKey:"hogar-calma-auth",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}
const str=(f:FormData,name:string)=>String(f.get(name)??"").trim();
const nullable=(f:FormData,name:string)=>str(f,name)||null;
const num=(f:FormData,name:string)=>str(f,name)===""?null:Number(str(f,name));
const scheduled=(s:Status)=>["confirmada","en_curso","completada"].includes(s);
type CommercialBooking=Booking & {tracking_code?:string|null;created_at?:string|null;recurring_plan_id?:string|null;occurrence_date?:string|null};
const navItems=[{id:"inteligencia",label:"Inteligencia",icon:BarChart3},{id:"comercial",label:"CRM comercial",icon:LayoutDashboard},{id:"seguimiento",label:"Seguimiento",icon:Bell},{id:"marketing",label:"Marketing",icon:TrendingUp},{id:"videos",label:"Videos web",icon:Video},{id:"reservas",label:"Reservas",icon:CalendarDays},{id:"clientes",label:"Clientes",icon:UserRound},{id:"personal",label:"Personal y aliados",icon:Users},{id:"operaciones",label:"Operaciones",icon:ClipboardList},{id:"recurrentes",label:"Recurrentes",icon:Repeat},{id:"calidad",label:"Calidad",icon:Star},{id:"inventario",label:"Inventario",icon:Package},{id:"compras",label:"Proveedores y compras",icon:Truck},{id:"finanzas",label:"Finanzas",icon:Wallet},{id:"seguridad",label:"Gestión y seguridad",icon:ShieldCheck}] as const;
type AdminTab=typeof navItems[number]["id"];
const navGroups:{id:string;label:string;tabs:AdminTab[]}[]=[
 {id:"overview",label:"Resumen",tabs:["inteligencia"]},
 {id:"sales",label:"Comercial",tabs:["comercial","seguimiento","clientes","marketing","videos"]},
 {id:"service",label:"Operación",tabs:["reservas","operaciones","recurrentes","personal","calidad"]},
 {id:"resources",label:"Recursos",tabs:["inventario","compras","finanzas"]},
 {id:"settings",label:"Administración",tabs:["seguridad"]}
];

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
 return <div className="admin-login"><a className="lg-private-home" href="/"><img src="/limpiago-logo.svg" alt="LimpiaGo, inicio" width={132} height={38}/></a><p className="eyebrow">ACCESO PRIVADO</p><h1>Tu operación, en orden.</h1><p>Solo las cuentas autorizadas pueden acceder a las reservas y los cobros.</p><form className="booking-form" onSubmit={submit}>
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

function BookingForm({row,providers,bookings,blocks,initialProviderId,onSave,onCancel,busy}:{row:Booking|null;providers:Provider[];bookings:Booking[];blocks:AvailabilityBlock[];initialProviderId?:string;onSave:(f:FormData)=>void;onCancel:()=>void;busy:boolean}){
 const [status,setStatus]=useState<Status>(row?.status??"consulta");
 const [language,setLanguage]=useState(row?.preferred_language??"");
 const [district,setDistrict]=useState(row?.district??"");
 const [date,setDate]=useState(row?.service_date??limaToday());
 const [start,setStart]=useState(row?.start_time.slice(0,5)??"09:00");
 const [duration,setDuration]=useState(row?.duration_hours??4);
 const [providerChoice,setProviderChoice]=useState(initialProviderId??row?.provider_id??"");
 const proposed={service_date:date,start_time:start,duration_hours:duration};
 const [from,to]=bookingInterval(proposed);
 const normalize=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const candidates=providers.filter(p=>p.active||p.id===row?.provider_id).map(p=>{
 const level=language==="es"?p.spanish_level:language==="en"?p.english_level:language==="de"?p.german_level:null;
 const conflict=bookings.some(b=>{if(b.id===row?.id||b.provider_id!==p.id||!scheduledBooking(b))return false;const [a,z]=bookingInterval(b);return overlaps(a,z,from,to)});
 const blocked=blockedForBooking(proposed,p.id,blocks);
 const zone=!!district.trim()&&normalize(p.zones??"").includes(normalize(district));
 return {p,level,conflict,blocked,zone,score:(conflict||blocked||!p.active?-100:0)+(zone?10:0)+(language?(level??-1)*5:0)};
 }).sort((a,b)=>b.score-a.score);
 const unchangedAssignment=!!row&&scheduled(row.status)&&providerChoice===row.provider_id&&date===row.service_date&&start===row.start_time.slice(0,5)&&duration===row.duration_hours;
 const invalidProvider=scheduled(status)&&(!providerChoice||(!unchangedAssignment&&!candidates.some(c=>c.p.id===providerChoice&&c.p.active&&!c.conflict&&!c.blocked)));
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
 <label>Personal / aliado<select name="provider_id" required={scheduled(status)} value={providerChoice} onChange={e=>setProviderChoice(e.target.value)}><option value="">Sin asignar</option>{candidates.map(({p,level,conflict,blocked,zone})=><option key={p.id} value={p.id} disabled={(conflict||blocked||!p.active)&&p.id!==providerChoice}>{p.name}{conflict?" · horario ocupado":blocked?" · indisponible":!p.active?" · inactivo":""}{zone?" · zona compatible":""}{language?" · idioma "+(level==null?"sin verificar":["no habla","básico","intermedio","avanzado","nativo"][level]):""}</option>)}</select></label>
 <label>Precio acordado (S/)<input type="number" name="price" min="0" step=".01" max="99999999.99" required={scheduled(status)} defaultValue={row?.price??""}/></label>
 <label>Costo del personal (S/)<input type="number" name="provider_cost" min="0" step=".01" max="99999999.99" required={scheduled(status)} defaultValue={row?.provider_cost??""}/></label>
 <label>Monto cobrado (S/)<input type="number" name="paid" readOnly value={row?.paid??0}/><small>Registra los cobros efectivos desde Finanzas.</small></label>
 </div>
 <label>Notas de coordinación<textarea name="notes" rows={3} maxLength={1500} defaultValue={row?.notes??""}/></label>
 <p className="small-print">El personal se ordena por compatibilidad de idioma y zona; confirma su disponibilidad real antes de asignar. Registrar aquí no envía mensajes al cliente. Confirma fecha, alcance y precio por WhatsApp antes de cambiar el estado.</p>
 {invalidProvider&&<p className="form-error" role="status">Para confirmar, selecciona personal activo sin conflictos ni bloqueos registrados.</p>}
 <button className="button primary" disabled={busy||invalidProvider}>{busy?"Guardando…":"Guardar reserva"}</button></form>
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
 const [history,setHistory]=useState<string|null>(null);
 const now=Date.now();
 const pending=(b:CommercialBooking)=>b.status==="consulta"||b.status==="cotizada";
 const stale=(b:CommercialBooking)=>pending(b)&&now-Date.parse(b.updated_at)>=86400000;
 const past=history?bookings.filter(b=>contactPhone(b.customer_phone)===history).sort((a,b)=>b.service_date.localeCompare(a.service_date)):[];
 const stageRows=Object.entries(STATUSES) as [Status,string][];
 return <section aria-label="Gestión comercial">
 <div className="admin-heading"><div><p className="eyebrow">CRM COMERCIAL</p><h2>Embudo y seguimiento</h2><p>Gestiona las consultas web y manuales desde el primer contacto hasta el cierre.</p></div></div>
 <div className="lg-pipeline"><div className="admin-heading"><h3>Distribución de solicitudes</h3><button type="button" className="button secondary" onClick={()=>setStage("todos")}>Ver todas</button></div><div className="lg-pipeline-grid">{stageRows.map(([k,label])=>{const count=bookings.filter(b=>b.status===k).length;return <button key={k} type="button" className={"lg-stage "+(stage===k?"selected":"")} aria-pressed={stage===k} onClick={()=>setStage(stage===k?"todos":k)}><span>{label}</span><strong>{count}</strong><span className="lg-stage-track"><span style={{width:(bookings.length?count/bookings.length*100:0)+"%"}}/></span></button>})}</div><p className="small-print">Selecciona un estado para filtrar la tabla.</p></div>
 {bookings.some(stale)&&<p className="admin-notice">{bookings.filter(stale).length} consultas o cotizaciones sin cambios en 24 horas o más.</p>}
 {history&&<div className="info-card"><div className="admin-heading"><h3>Historial del cliente ({past.length})</h3><button type="button" className="button secondary" onClick={()=>setHistory(null)}>Cerrar historial</button></div>{past.map(b=><p key={b.id}>{b.service_date} · {b.service} · {STATUSES[b.status]} · {b.price===null?"Por cotizar":money(b.price)} <button type="button" className="text-button admin-link" onClick={()=>onEdit(b)}>Abrir</button></p>)}</div>}
 <BookingTable bookings={bookings} stage={stage} onStage={setStage} onEdit={onEdit} onContact={contactLink} onHistory={b=>{const phone=contactPhone(b.customer_phone);if(phone)setHistory(phone);else toast.error("El teléfono no es válido para agrupar el historial.")}} commercial/>
 </section>
}

function Workspace({client,session}:{client:SupabaseClient;session:Session}){
 const [authorized,setAuthorized]=useState<boolean|null>(null);const [role,setRole]=useState<string|null>(null);
 const [bookings,setBookings]=useState<CommercialBooking[]>([]);const [providers,setProviders]=useState<Provider[]>([]);const [blocks,setBlocks]=useState<AvailabilityBlock[]>([]);const [initialProviderId,setInitialProviderId]=useState<string|undefined>();
 const [tab,setTab]=useState<AdminTab>("comercial");const [filter,setFilter]=useState<"todos"|Status>("todos");const [menuOpen,setMenuOpen]=useState(false);const [refreshing,setRefreshing]=useState(false);
 const [navGroup,setNavGroup]=useState("sales");const [staffTab,setStaffTab]=useState<"directory"|"access"|"hours"|"payments">("directory");const [staffQuery,setStaffQuery]=useState("");const [staffPage,setStaffPage]=useState(1);
 const [editor,setEditor]=useState<"booking"|"provider"|null>(null);const [booking,setBooking]=useState<Booking|null>(null);const [provider,setProvider]=useState<Provider|null>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [message,setMessage]=useState("");
 const seen=useRef<Set<string>|null>(null);const [newCount,setNewCount]=useState(0);
 const reloading=useRef(false);
 const reload=useCallback(async()=>{
  if(reloading.current)return;reloading.current=true;setRefreshing(true);try{
  setError("");const {data:membership,error:memberError}=await client.from("hogar_members").select("role").maybeSingle();
  if(memberError){setRole(null);setAuthorized(null);setError("No se pudo comprobar el acceso. Actualiza e inténtalo nuevamente.");return}
  if(!membership){setRole(null);setAuthorized(false);setBookings([]);setProviders([]);setBlocks([]);seen.current=null;setNewCount(0);return}
  setRole(membership.role);if(membership.role!=="admin"){setTab(t=>t==="seguridad"||t==="videos"?"comercial":t);setNavGroup(g=>g==="settings"?"sales":g)}setAuthorized(true);
  const fetchAll=async(table:string)=>{const rows:unknown[]=[];for(let offset=0;;offset+=500){const result=await client.from(table).select("*").order("id").range(offset,offset+499);if(result.error)throw Error("read");rows.push(...(result.data??[]));if((result.data??[]).length<500)return rows}};
  const [b,p,a]=await Promise.all([fetchAll("hogar_bookings"),fetchAll("hogar_providers"),fetchAll("hogar_availability_blocks")]);
  const rows=(b as CommercialBooking[]).sort((a,b)=>a.service_date.localeCompare(b.service_date)||a.start_time.localeCompare(b.start_time));const ids=new Set(rows.map(row=>row.id));if(seen.current){const previous=seen.current;const added=rows.filter(row=>row.status==="consulta"&&!previous.has(row.id)).length;if(added)setNewCount(n=>n+added)}seen.current=ids;setBookings(rows);setProviders((p as Provider[]).sort((a,b)=>a.name.localeCompare(b.name,"es")));setBlocks(a as AvailabilityBlock[]);
  }catch{setError("No se pudieron cargar todos los datos. Actualiza para volver a intentar.")}finally{reloading.current=false;setRefreshing(false)}
 },[client]);
 useEffect(()=>{void reload()},[reload]);
 useEffect(()=>{if(authorized!==true||editor||busy)return;const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void reload()},60000);return ()=>window.clearInterval(timer)},[authorized,editor,busy,reload]);
 const close=()=>{setEditor(null);setInitialProviderId(undefined);setError("");setMessage("")};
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
   setEditor(null);await reload();setMessage("Cambios guardados.");toast.success("Cambios guardados");
  }catch{setError("No se pudo conectar. Vuelve a intentar.")}finally{setBusy(false)}
 }
 if(authorized!==true)return <div className="admin-login"><h2>{authorized===null?"Verificando acceso…":"Acceso no autorizado"}</h2><p>{authorized===false?"Tu correo no está habilitado para el panel. Contacta al administrador.":error||"Estamos comprobando tus permisos."}</p><div className="admin-actions"><button className="button secondary" onClick={()=>void reload()}>Reintentar</button><button className="button secondary" onClick={()=>void client.auth.signOut()}>Cerrar sesión</button></div></div>;
 const totals=stats(bookings);
 const allowed=navItems.filter(n=>(n.id!=="seguridad"&&n.id!=="videos")||role==="admin");
 const group=navGroups.find(g=>g.id===navGroup)||navGroups[1];
 const navigate=(next:AdminTab)=>{close();setTab(next);setNavGroup(navGroups.find(g=>g.tabs.includes(next))?.id||"sales");setMenuOpen(false);window.scrollTo({top:0,behavior:"instant"})};
 const staffRows=providers.filter(p=>[p.name,p.phone||"",p.zones||""].some(v=>v.toLowerCase().includes(staffQuery.toLowerCase())));const staffPages=Math.max(1,Math.ceil(staffRows.length/8));const currentStaffPage=Math.min(staffPage,staffPages);
 const selectedNav=navItems.find(n=>n.id===tab)!;
 const openBooking=(b:CommercialBooking,suggested?:string)=>{setInitialProviderId(suggested);setBooking(b);setEditor("booking");setError("");setMessage("");window.scrollTo({top:0,behavior:"smooth"})};
 return <div className="lg-admin-shell">
 <aside className="lg-admin-sidebar"><div className="lg-sidebar-brand"><img src="/limpiago-logo.svg" alt="LimpiaGo" width={116} height={34}/><small>Panel interno</small></div><button className="lg-mobile-menu" type="button" aria-expanded={menuOpen} aria-controls="lg-admin-nav" onClick={()=>setMenuOpen(v=>!v)}><Menu size={20}/> {selectedNav.label}<ChevronDown size={16}/></button><nav id="lg-admin-nav" aria-label="Módulos de administración" className={"lg-admin-nav "+(menuOpen?"is-open":"")}><div className="lg-nav-groups" role="group" aria-label="Áreas de gestión">{navGroups.filter(g=>g.tabs.some(id=>allowed.some(n=>n.id===id))).map(g=><button type="button" key={g.id} aria-pressed={g.id===group.id} disabled={busy} onClick={()=>{setNavGroup(g.id);if(g.tabs.length===1)navigate(g.tabs[0])}}>{g.label}<ChevronDown size={15}/></button>)}</div><div className="lg-nav-modules">{allowed.filter(n=>group.tabs.includes(n.id)).map(({id,label,icon:Icon})=><button key={id} type="button" aria-current={tab===id?"page":undefined} disabled={busy} onClick={()=>navigate(id)}><Icon size={19}/><span>{label}</span>{id==="comercial"&&newCount>0&&<span className="lg-nav-count">{newCount}</span>}</button>)}</div></nav><details className="lg-sidebar-account"><summary>{role==="admin"?"Administrador":"Coordinador"} <ChevronDown size={15}/></summary><strong>{session.user.email}</strong><button className="button secondary" type="button" disabled={busy} onClick={()=>void client.auth.signOut()}><LogOut size={16}/> Cerrar sesión</button></details></aside>
 <div className="lg-admin-main"><div className="lg-admin-topbar"><div><p className="eyebrow">{navGroups.find(g=>g.tabs.includes(tab))?.label} · LIMA</p><h1>{selectedNav.label}</h1></div><div className="admin-actions"><button className="button secondary" disabled={refreshing||busy} onClick={()=>void reload()}><RefreshCw size={17} className={refreshing?"lg-spin":undefined}/> {refreshing?"Actualizando…":"Actualizar"}</button>{(tab==="comercial"||tab==="reservas"||tab==="personal")&&<button className="button primary" disabled={busy} onClick={()=>{setError("");setMessage("");setBooking(null);setProvider(null);setInitialProviderId(undefined);if(tab==="personal")setStaffTab("directory");setEditor(tab==="personal"?"provider":"booking")}}><Plus size={18}/>{tab==="personal"?"Nuevo personal":"Nueva consulta"}</button>}</div></div>
 {tab==="comercial"&&!editor&&<div className="lg-action-summary" aria-label="Accesos rápidos"><button type="button" onClick={()=>navigate("reservas")}><CalendarDays size={19}/><span>Programados<strong>{totals.scheduled}</strong></span></button><button type="button" onClick={()=>navigate("finanzas")}><Wallet size={19}/><span>Por cobrar<strong>{money(totals.outstanding)}</strong></span></button><button type="button" onClick={()=>navigate("inteligencia")}><BarChart3 size={19}/><span>Indicadores<strong>Ver resumen</strong></span></button></div>}
 {newCount>0&&<div className="admin-notice" role="status">{newCount} consultas nuevas desde la última revisión. <button type="button" className="text-button admin-link" onClick={()=>{setNewCount(0);navigate("comercial")}}>Ver CRM y marcar aviso como leído</button></div>}
 {error&&<p className="form-error admin-notice" role="alert">{error}</p>}{message&&<p className="admin-notice" role="status">{message}</p>}
 {editor==="booking"&&<BookingForm key={(booking?.id??"new")+":"+(initialProviderId??"")} row={booking} providers={providers} bookings={bookings} blocks={blocks} initialProviderId={initialProviderId} onSave={f=>void save(f,"booking")} onCancel={close} busy={busy}/>}
 {editor==="provider"&&<ProviderForm key={provider?.id??"new"} row={provider} onSave={f=>void save(f,"provider")} onCancel={close} busy={busy}/>}
 {tab==="videos"?(role==="admin"?<WebsiteVideoAdmin client={client}/>:<p role="alert">Acceso restringido.</p>):tab==="seguridad"?(role==="admin"?<EnterprisePanel client={client}/>:<p role="alert">Acceso restringido.</p>):tab==="compras"?<PurchasingPanel client={client}/>:tab==="inventario"?<InventoryPanel client={client} bookings={bookings}/>:tab==="inteligencia"?<InsightsPanel bookings={bookings} providers={providers} onReload={reload} onNavigate={navigate}/>:tab==="marketing"?<MarketingPanel client={client} bookings={bookings} onReload={reload}/>:tab==="seguimiento"?<CommercialFollowup client={client} bookings={bookings} onReload={reload}/>:tab==="recurrentes"?<RecurringPanel client={client} bookings={bookings} providers={providers} blocks={blocks} onReload={reload} onEdit={openBooking}/>:tab==="clientes"?<CustomerAccess client={client} bookings={bookings}/>:tab==="finanzas"?<FinancePanel client={client} onChange={reload}/>:tab==="comercial"?<CommercialPanel bookings={bookings} onEdit={openBooking}/>:tab==="reservas"?<>
 <BookingTable bookings={bookings} providers={providers} stage={filter} onStage={setFilter} onEdit={openBooking} onContact={contactLink}/>
 </>:tab==="personal"?<><div className="lg-subnav" role="group" aria-label="Gestión de personal">{([["directory","Equipo"],["access","Accesos"],["hours","Asistencia"],["payments","Pagos"]] as const).map(([id,label])=><button type="button" key={id} aria-pressed={staffTab===id} disabled={busy} onClick={()=>{close();setStaffTab(id)}}>{label}</button>)}</div>{staffTab==="directory"?<><div className="admin-search"><label>Buscar personal<input value={staffQuery} onChange={e=>{setStaffQuery(e.target.value);setStaffPage(1)}} placeholder="Nombre, teléfono o zona"/></label></div><div className="admin-list">{staffRows.length?staffRows.slice((currentStaffPage-1)*8,currentStaffPage*8).map(p=><article className="admin-record" key={p.id}><div className="admin-heading"><span className="admin-tag">{p.active?"Disponible":"Inactivo"}</span><button className="button secondary" onClick={()=>{setProvider(p);setEditor("provider");setError("");setMessage("");window.scrollTo({top:0,behavior:"smooth"})}}>Editar</button></div><h3>{p.name}</h3><p>{p.phone??"Sin teléfono"}<br/>{p.zones??"Zonas por definir"}</p></article>):<div className="info-card"><h3>Tu equipo todavía está vacío</h3><p>Agrega personal o empresas aliadas, o cambia el filtro de búsqueda.</p></div>}</div>{staffPages>1&&<div className="lg-pagination"><span>{staffRows.length} colaboradores · {currentStaffPage}/{staffPages}</span><button type="button" className="button secondary" disabled={currentStaffPage<=1} onClick={()=>setStaffPage(currentStaffPage-1)}>Anterior</button><button type="button" className="button secondary" disabled={currentStaffPage>=staffPages} onClick={()=>setStaffPage(currentStaffPage+1)}>Siguiente</button></div>}</>:staffTab==="access"?<StaffAccess client={client} providers={providers}/>:staffTab==="hours"?<Workforce client={client} bookings={bookings} providers={providers}/>:<ProviderPayments client={client} bookings={bookings} providers={providers}/>}</>:tab==="calidad"?<QualityPanel client={client} bookings={bookings} providers={providers}/>:<DispatchPanel client={client} bookings={bookings} providers={providers} blocks={blocks} onReload={reload} onEdit={openBooking}/>}

 </div></div>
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
