"use client";
import {acquisitionContext} from "@/lib/acquisition";
import {useEffect,useState, type FormEvent} from "react";
import {estimateHours} from "@/lib/estimate";
import {PHONE,ZONES} from "@/lib/catalog";
import {limaToday,validDate} from "@/lib/booking";

const labels={
 en:{title:"Get your cleaning quote",area:"Floor area",beds:"Bedrooms",baths:"Bathrooms",district:"District",date:"Preferred date",hours:"Estimated duration",unit:"hours",review:"Personal assessment required",submit:"Register request",note:"Final price and availability are confirmed before booking.",message:"Hello! I would like a cleaning quote in English.",name:"Your name",phone:"International phone number",consent:"I consent to the processing of my personal data to manage this request.",privacy:"Privacy policy",busy:"Registering…",error:"We could not register your request. Please try again.",invalid:"Enter a valid name, international phone number and date, and accept the privacy notice.",registered:"Request registered",code:"Tracking code",whatsapp:"Continue on WhatsApp",stored:"Your request is stored to coordinate the service. This is not a confirmed booking."},
 de:{title:"Reinigungsangebot anfragen",area:"Wohnfläche",beds:"Schlafzimmer",baths:"Badezimmer",district:"Stadtteil",date:"Wunschtermin",hours:"Geschätzte Dauer",unit:"Stunden",review:"Individuelle Einschätzung erforderlich",submit:"Anfrage registrieren",note:"Preis und Verfügbarkeit werden vor der Buchung bestätigt.",message:"Hallo! Ich möchte ein Reinigungsangebot auf Deutsch.",name:"Ihr Name",phone:"Internationale Telefonnummer",consent:"Ich stimme der Verarbeitung meiner personenbezogenen Daten zur Bearbeitung dieser Anfrage zu.",privacy:"Datenschutzerklärung",busy:"Anfrage wird registriert…",error:"Ihre Anfrage konnte nicht registriert werden. Bitte versuchen Sie es erneut.",invalid:"Geben Sie einen gültigen Namen, eine internationale Telefonnummer und ein gültiges Datum ein und stimmen Sie dem Datenschutz zu.",registered:"Anfrage registriert",code:"Vorgangsnummer",whatsapp:"Weiter zu WhatsApp",stored:"Ihre Anfrage wird zur Koordination der Reinigung gespeichert. Dies ist keine verbindliche Buchung."}
} as const;

export function LocalizedQuote({locale,initialDistrict,initialService="Mantenimiento"}:{locale:"en"|"de";initialDistrict?:string;initialService?:"Mantenimiento"|"Profunda"|"Recurrente"}){
 const t=labels[locale];
 const [area,A]=useState(70),[beds,B]=useState(2),[baths,C]=useState(1),[district,D]=useState<string>(initialDistrict||ZONES[0].name),[date,E]=useState("");
 const [name,setName]=useState(""),[phone,setPhone]=useState(""),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [registered,setRegistered]=useState<{code:string;url:string}|null>(null);
 const [fallback,setFallback]=useState<string|null>(null);
 const [today,setToday]=useState("");
 useEffect(()=>{setToday(limaToday())},[]);
 const estimate=estimateHours(area,beds,baths);
 function reset(){setRegistered(null);setError("");setFallback(null);}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(busy||registered)return;
  const normalized=phone.replace(/[\s()-]/g,"");
  if(name.trim().length<2||name.trim().length>100||!/^\+[1-9]\d{6,14}$/.test(normalized)||!consent||!validDate(date,limaToday())){setError(t.invalid);return;}
  const duration=estimate?.hours;
  const serviceName={en:{Mantenimiento:"Hourly cleaning",Profunda:"Deep cleaning",Recurrente:"Recurring cleaning"},de:{Mantenimiento:"Unterhaltsreinigung",Profunda:"Grundreinigung",Recurrente:"Regelmäßige Reinigung"}}[locale][initialService];
  const details=[serviceName,t.area+": "+area+" m²",t.beds+": "+beds,t.baths+": "+baths,t.hours+": "+(estimate?.requiresReview?t.review:(duration??"")+" "+t.unit)].join("\n");
  setBusy(true);setError("");setFallback(null);
  try{
   const response=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customer_name:name.trim(),customer_phone:normalized,district,service:initialService,service_date:date,duration_hours:typeof duration==="number"&&duration>=1&&duration<=12?duration:4,preferred_language:locale,consent,notes:[acquisitionContext(),details,"Duración y horario referenciales, pendientes de evaluación."].filter(Boolean).join(" | ")})});
   const result=await response.json();
   if(!response.ok||result.success!==true||typeof result.trackingCode!=="string"||!result.trackingCode)throw new Error(t.error);
   const message=[t.message,t.name+": "+name.trim(),t.phone+": "+normalized,t.district+": "+district,t.date+": "+date,details,t.code+": "+result.trackingCode].join("\n");
   setRegistered({code:result.trackingCode,url:"https://wa.me/"+PHONE+"?text="+encodeURIComponent(message)});
  }catch{setError(t.error);const message=[t.message,t.name+": "+name.trim(),t.phone+": "+normalized,t.district+": "+district,t.date+": "+date,details].join("\n");setFallback("https://wa.me/"+PHONE+"?text="+encodeURIComponent(message));}finally{setBusy(false);}
 }
 return <section id="quote" className="section container"><h2>{t.title}</h2>
 <form className="booking-form" onSubmit={submit}>
 <div className="field-grid">
 <label>{t.district}<select disabled={busy} value={district} onChange={e=>{D(e.target.value);reset()}}>{ZONES.map(z=><option key={z.slug}>{z.name}</option>)}</select></label>
 <label>{t.date}<input disabled={busy} type="date" min={today||undefined} required value={date} onChange={e=>{E(e.target.value);reset()}}/></label>
 <label>{t.area}: {area} m²<input disabled={busy} type="range" min="15" max="300" step="5" value={area} onChange={e=>{A(Number(e.target.value));reset()}}/></label>
 <label>{t.beds}<select disabled={busy} value={beds} onChange={e=>{B(Number(e.target.value));reset()}}>{Array.from({length:9},(_,i)=><option key={i}>{i}</option>)}</select></label>
 <label>{t.baths}<select disabled={busy} value={baths} onChange={e=>{C(Number(e.target.value));reset()}}>{Array.from({length:6},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
 </div>
 <label>{t.name}<input disabled={busy} required autoComplete="name" maxLength={100} value={name} onChange={e=>{setName(e.target.value);reset()}}/></label>
 <label>{t.phone}<input disabled={busy} type="tel" required autoComplete="tel" maxLength={30} placeholder="+51 999 999 999" value={phone} onChange={e=>{setPhone(e.target.value);reset()}}/></label>
 <label><span><input disabled={busy} type="checkbox" required checked={consent} onChange={e=>{setConsent(e.target.checked);reset()}}/> {t.consent} <a href="/privacidad/">{t.privacy}</a></span></label>
 <p aria-live="polite"><strong>{t.hours}: {estimate?.requiresReview?t.review:(estimate?.hours??"")+" "+t.unit}</strong></p>
 <p>{t.note}</p>
 {error&&<p className="form-error" role="alert">{error}</p>}
 {error&&fallback&&<a className="button secondary" href={fallback} target="_blank" rel="noopener noreferrer">{locale==="en"?"Contact on WhatsApp without registration confirmation":"WhatsApp-Kontakt ohne Registrierungsbestätigung"}</a>}
 {registered?<div className="prepared" role="status"><strong>{t.registered} — {registered.code}</strong><a className="button primary" href={registered.url} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a></div>:<button className="button primary" type="submit" disabled={busy}>{busy?t.busy:t.submit}</button>}
 <p className="small-print">{t.stored}</p>
 </form></section>
}
