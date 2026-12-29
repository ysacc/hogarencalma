import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight,Check} from "lucide-react";
import {SERVICES} from "@/lib/catalog";
import {QuoteLink} from "@/components/QuoteLink";
import {sectionAlternates} from "@/lib/site-navigation";
export const metadata:Metadata={title:"Servicios de limpieza para casas y departamentos en Lima",description:"Consulta el alcance de limpieza de mantenimiento, profunda y recurrente en Lima. Tarifas y horarios sujetos a confirmación.",alternates:sectionAlternates("services","es")};
export default function Page(){return <section className="container lg-section-page"><h1>Servicios de limpieza en Lima</h1><p>Elige el servicio según las necesidades de tu hogar.</p><div className="lg-service-directory">{SERVICES.map((s,i)=><article key={s.slug}><img src={"/media/"+["mantenimiento","profunda","recurrente"][i]+".webp"} alt="" width="720" height="480" loading="lazy"/><div><h2>{s.title}</h2><p>{s.short}</p><strong>{s.price?"Desde S/ "+s.price+" · "+s.duration:s.duration}</strong><ul>{s.includes.slice(0,3).map(x=><li key={x}><Check size={15}/>{x}</li>)}</ul><Link className="button secondary" href={"/servicios/"+s.slug+"/"}>Ver alcance y cotizar <ArrowUpRight size={16}/></Link></div></article>)}</div><QuoteLink className="button primary">Solicitar cotización</QuoteLink></section>}
