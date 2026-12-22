import Link from "next/link";
import { CalendarCheck, Sparkles, BrushCleaning, Check, ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/lib/catalog";
import { SelectService } from "./BookingForm";
export function Services() {
 const icons={sparkles:Sparkles,shine:BrushCleaning,calendar:CalendarCheck};
 return <div className="service-grid">{SERVICES.map((s,i)=>{
   const Icon=icons[s.icon];
   return <article key={s.slug} className={`service-card ${i===0?"featured":""}`}><div className="service-top"><span className="service-icon"><Icon size={24}/></span><span className="service-tag">{s.tag}</span></div><h3>{s.title}</h3><p>{s.short}</p><div className="service-price">{s.price ? <><strong>S/ {s.price}</strong><small>referencial · {s.duration}</small></> : <><strong>A cotizar</strong><small>{s.duration}</small></>}</div><ul>{s.includes.slice(0,3).map(x=><li key={x}><Check size={16}/>{x}</li>)}</ul><SelectService service={s.slug}>Consultar este servicio</SelectService><Link className="more-link" href={`/servicios/${s.slug}/`}>Ver alcance <ArrowUpRight size={15}/></Link></article>
 })}</div>
}
