import { Buffer } from "node:buffer";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import crypto from "node:crypto";
const ZONES=[{"name":"Miraflores"},{"name":"San Isidro"},{"name":"Santiago de Surco"},{"name":"San Borja"},{"name":"Barranco"},{"name":"Magdalena del Mar"},{"name":"Jesús María"},{"name":"Pueblo Libre"},{"name":"San Miguel"},{"name":"Lince"},{"name":"Surquillo"},{"name":"Ate"},{"name":"Santa Anita"},{"name":"La Molina"},{"name":"Chorrillos"}];
function limaToday(){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Lima",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(type=>parts.find(p=>p.type===type).value).join("-");}
function validDate(value,today){if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<today)return false;const d=new Date(value+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}

const fail=(status,error)=>Response.json({error},{status});
Deno.serve(async(request)=>{
 if(request.method!=="POST")return fail(405,"Method not allowed");
 const supplied=request.headers.get("x-booking-token")||"";
 const expected=Buffer.from("9c46d80e715104b02027b96845096d0addadf1ee5e2133ab3305787eeeb7e3eb","hex");
 const actual=crypto.createHash("sha256").update(supplied).digest();
 if(!crypto.timingSafeEqual(expected,actual))return fail(401,"Unauthorized");
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default;
 if(!url||!key)return fail(503,"Service unavailable");
 try{
  if(!request.headers.get("content-type")?.includes("application/json"))return fail(415,"Invalid content type");
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const ip=request.headers.get("x-booking-client-ip")||"unknown";
  const bucket=crypto.createHmac("sha256",key).update(ip).digest("hex");
  const limit=await db.rpc("hogar_booking_rate_limit",{p_bucket:bucket});
  if(limit.error)return fail(503,"Service unavailable");
  if(limit.data!==true)return fail(429,"Too many requests");
  if(Number(request.headers.get("content-length")||0)>8192)return fail(413,"Request too large");
  const reader=request.body?.getReader();
  if(!reader)return fail(400,"Invalid request");
  const chunks=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return fail(413,"Request too large");}chunks.push(value);}
  let b;try{b=JSON.parse(Buffer.concat(chunks).toString("utf8"));}catch{return fail(400,"Invalid JSON");}
  if(!b||typeof b!=="object"||Array.isArray(b))return fail(400,"Invalid request");
  const {customer_name,customer_phone,district,service,service_date,duration_hours,preferred_language,consent,notes,address_note,start_time}=b;
  if(consent!==true||typeof customer_name!=="string"||customer_name.trim().length<2||customer_name.length>100||typeof customer_phone!=="string"||customer_phone.length>30)return fail(400,"Invalid contact or consent");
  const phone=customer_phone.replace(/[\s()-]/g,"");
  if(!/^\+[1-9]\d{6,14}$/.test(phone))return fail(400,"Invalid phone");
  if(typeof district!=="string"||district.length>80||!ZONES.some(z=>z.name.toLowerCase()===district.trim().toLowerCase()))return fail(400,"Invalid district");
  if(!["Mantenimiento","Profunda","Recurrente"].includes(service)||!["es","en","de"].includes(preferred_language)||typeof service_date!=="string"||!validDate(service_date,limaToday()))return fail(400,"Invalid service, language or date");
  if(typeof duration_hours!=="number"||!Number.isFinite(duration_hours)||duration_hours<1||duration_hours>12)return fail(400,"Invalid duration");
  if((notes!=null&&(typeof notes!=="string"||notes.length>1200))||(address_note!=null&&(typeof address_note!=="string"||address_note.length>250))||(start_time!=null&&(typeof start_time!=="string"||!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(start_time))))return fail(400,"Invalid details");
  const data={customer_name:customer_name.trim(),customer_phone:phone,district:district.trim(),service,service_date,duration_hours,preferred_language,address_note:address_note?.trim()||null,start_time:start_time||"09:00:00"};
  // Identical normalized requests share a key; the database enforces uniqueness.
  const idempotency_key=crypto.createHmac("sha256",key).update(JSON.stringify({...data,notes:notes||""})).digest("hex");
  const lookup=()=>db.from("hogar_bookings").select("tracking_code").eq("idempotency_key",idempotency_key).maybeSingle();
  const existing=await lookup();
  if(existing.error)return fail(503,"Service unavailable");
  if(existing.data?.tracking_code)return Response.json({success:true,trackingCode:existing.data.tracking_code,idempotent:true});
  for(let attempt=0;attempt<3;attempt++){
   const tracking_code="LG-"+crypto.randomBytes(6).toString("hex").toUpperCase();
   const result=await db.from("hogar_bookings").insert({...data,tracking_code,idempotency_key,status:"consulta",notes:["Código de seguimiento: "+tracking_code,notes||"","Horario y duración referenciales; consentimiento registrado."].join(" | ").slice(0,1500)}).select("tracking_code").single();
   if(!result.error&&result.data?.tracking_code)return Response.json({success:true,trackingCode:result.data.tracking_code});
   if(result.error?.code!=="23505")return fail(503,"Service unavailable");
   const retry=await lookup();
   if(retry.error)return fail(503,"Service unavailable");
   if(retry.data?.tracking_code)return Response.json({success:true,trackingCode:retry.data.tracking_code,idempotent:true});
  }
  return fail(503,"Service unavailable");
 }catch{return fail(503,"Service unavailable");}
});
