import type {Booking} from "./admin";
import {addDays,formatDay} from "./calendar.ts";
export type Purpose="reminder"|"followup"|"reactivation"|"loyalty";
export type Language="es"|"en"|"de";
export type Outcome="sent"|"replied"|"no_response"|"skipped";
export type ContactBooking=Booking & {tracking_code?:string|null};
export type Preference={phone:string;marketing_allowed:boolean;contact_blocked:boolean;consent_reference:string;updated_at:string};
export type ContactEvent={id:string;booking_id:string;phone:string;purpose:Purpose;outcome:Outcome;language:Language;note:string;created_at:string};
export type Followup={booking:ContactBooking;phone:string;purpose:Purpose;due:string;language:Language};
export const PURPOSES:Record<Purpose,string>={reminder:"Recordatorio de servicio",followup:"Seguimiento de consulta o cotización",reactivation:"Reactivación",loyalty:"Fidelización"};
export const OUTCOMES:Record<Outcome,string>={sent:"Enviado externamente",replied:"Respuesta recibida",no_response:"Sin respuesta",skipped:"Omitido"};
export const normalizePhone=(value:string)=>{const digits=value.replace(/[\s()+-]/g,"");const p=/^9\d{8}$/.test(digits)?"51"+digits:digits;return /^[1-9]\d{6,14}$/.test(p)?p:""};
export const languageFor=(b:ContactBooking):Language=>b.preferred_language==="en"?"en":b.preferred_language==="de"?"de":"es";
export const isMarketing=(p:Purpose)=>p==="loyalty"||p==="reactivation";
export function buildQueue(bookings:ContactBooking[],preferences:Preference[],events:ContactEvent[],today:string,now=Date.now()){
 const prefs=new Map(preferences.map(p=>[p.phone,p])),queue:Followup[]=[];
 const lastCompleted=new Map<string,ContactBooking>(),future=new Set<string>();
 const elapsed=(e:ContactEvent,days:number)=>now-Date.parse(e.created_at)<days*86400000;
 const add=(b:ContactBooking,purpose:Purpose,due:string)=>{
  const phone=normalizePhone(b.customer_phone),pref=prefs.get(phone);
  if(!phone||pref?.contact_blocked||isMarketing(purpose)&&!pref?.marketing_allowed)return;
  const same=events.filter(e=>e.phone===phone&&e.purpose===purpose&&(isMarketing(purpose)||e.booking_id===b.id));
  if(purpose==="reminder"&&same.length)return;
  if(purpose==="followup"&&same.some(e=>e.outcome==="replied"&&Date.parse(e.created_at)>=Date.parse(b.updated_at)||elapsed(e,3)))return;
  if(isMarketing(purpose)&&events.some(e=>e.phone===phone&&isMarketing(e.purpose)&&elapsed(e,30)))return;
  queue.push({booking:b,phone,purpose,due,language:languageFor(b)});
 };
 for(const b of bookings){
  const phone=normalizePhone(b.customer_phone);if(!phone)continue;
  if(["confirmada","en_curso","consulta","cotizada"].includes(b.status)&&b.service_date>=today)future.add(phone);
  if(b.status==="completada"&&b.service_date<=today){const previous=lastCompleted.get(phone);if(!previous||previous.service_date<b.service_date)lastCompleted.set(phone,b)}
  if(b.status==="confirmada"&&b.service_date>=today&&b.service_date<=addDays(today,2))add(b,"reminder",b.service_date);
  if(["consulta","cotizada"].includes(b.status)&&b.service_date>=today&&now-Date.parse(b.updated_at)>=86400000)add(b,"followup",today);
 }
 for(const [phone,b] of lastCompleted){
  if(future.has(phone))continue;
  if(b.service_date<=addDays(today,-45))add(b,"reactivation",today);
  else if(b.service_date<=addDays(today,-7))add(b,"loyalty",today);
 }
 const order={reminder:0,followup:1,reactivation:2,loyalty:3};
 return queue.sort((a,b)=>order[a.purpose]-order[b.purpose]||a.due.localeCompare(b.due)||a.booking.id.localeCompare(b.booking.id));
}
export function messageFor(item:Followup,language:Language=item.language){
 const b=item.booking,name=b.customer_name.trim(),date=formatDay(b.service_date),time=b.start_time.slice(0,5),code=b.tracking_code?" ("+b.tracking_code+")":"";
 const messages:Record<Language,Record<Purpose,string>>={
 es:{reminder:"Hola "+name+", te recordamos tu limpieza confirmada con LimpiaGo el "+date+" a las "+time+" (hora de Lima)"+code+". ¿Todo listo para la visita?",followup:"Hola "+name+", somos LimpiaGo. Queríamos saber si podemos ayudarte a continuar con tu solicitud de limpieza"+code+". Podemos revisar la fecha, el alcance y la tarifa contigo.",reactivation:"Hola "+name+", hace un tiempo realizamos una limpieza contigo. Si te interesa coordinar otra visita, estaremos encantados de ayudarte. Si prefieres no recibir estos mensajes, avísanos.",loyalty:"Hola "+name+", gracias por elegir LimpiaGo. Si quieres mantener tu hogar limpio con visitas periódicas, podemos revisar las opciones contigo. Si prefieres no recibir estos mensajes, avísanos."},
 en:{reminder:"Hi "+name+", this is a reminder of your confirmed LimpiaGo cleaning on "+date+" at "+time+" (Lima time)"+code+". Is everything ready for our visit?",followup:"Hi "+name+", this is LimpiaGo. Would you like help continuing your cleaning request"+code+"? We can review the date, scope and price together.",reactivation:"Hi "+name+", it has been a while since your last cleaning. If you would like to arrange another visit, we would be happy to help. Let us know if you prefer not to receive these messages.",loyalty:"Hi "+name+", thank you for choosing LimpiaGo. If you are interested in regular cleaning visits, we can discuss your options. Let us know if you prefer not to receive these messages."},
 de:{reminder:"Hallo "+name+", wir erinnern Sie an Ihre bestätigte Reinigung mit LimpiaGo am "+date+" um "+time+" Uhr (Ortszeit Lima)"+code+". Ist alles für den Besuch bereit?",followup:"Hallo "+name+", hier ist LimpiaGo. Möchten Sie Ihre Reinigungsanfrage"+code+" weiter besprechen? Gerne klären wir Termin, Umfang und Preis gemeinsam.",reactivation:"Hallo "+name+", Ihre letzte Reinigung liegt schon eine Weile zurück. Gerne helfen wir Ihnen, einen weiteren Termin zu vereinbaren. Bitte teilen Sie uns mit, falls Sie solche Nachrichten nicht erhalten möchten.",loyalty:"Hallo "+name+", vielen Dank, dass Sie LimpiaGo gewählt haben. Bei Interesse an regelmäßigen Reinigungen besprechen wir gerne Ihre Möglichkeiten. Bitte teilen Sie uns mit, falls Sie solche Nachrichten nicht erhalten möchten."}
 };
 return messages[language][item.purpose];
}
