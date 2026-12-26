import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {ArrowRight, MapPin, CheckCircle2, MessageCircle} from "lucide-react";
import {BookingForm} from "@/components/BookingForm";
import {ZONES,SERVICES,SITE_URL} from "@/lib/catalog";
import {contactUrl} from "@/lib/booking";
import {Schema} from "@/components/Schema";
export function generateStaticParams(){return ZONES.map(z=>({slug:z.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const z=ZONES.find(x=>x.slug===slug);if(!z)return {};
 return {title:`Limpieza a domicilio por horas en ${z.name}, Lima`,description:`Consulta limpieza a domicilio en ${z.name}. S/90 por cuatro horas de mantenimiento como referencia. Cotiza según sector, tareas y disponibilidad.`,alternates:{canonical:`/zonas/${slug}/`,languages:{"es-PE":`/zonas/${slug}/`,en:`/en/${slug}/`,de:`/de/${slug}/`,"x-default":`/zonas/${slug}/`}},openGraph:{siteName:"LimpiaGo",type:"website",locale:"es_PE",images:[{url:"/og.png",width:1200,height:630,alt:"LimpiaGo"}],url:`/zonas/${slug}/`,title:`Limpieza a domicilio en ${z.name} | LimpiaGo`,description:z.intro}}
}
export default async function ZonePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const zone=ZONES.find(x=>x.slug===slug);if(!zone)notFound();
 return <>
 <Schema data={{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Inicio",item:SITE_URL+"/"},{"@type":"ListItem",position:2,name:zone.name,item:SITE_URL+`/zonas/${slug}/`}]}}/>
  <Schema data={{"@context":"https://schema.org","@type":"WebPage",name:`Consulta limpieza en ${zone.name}`,url:SITE_URL+`/zonas/${slug}/`,description:zone.intro,publisher:{"@type":"Organization",name:"LimpiaGo",url:SITE_URL}}}/>
  <Schema data={{"@context":"https://schema.org","@type":"FAQPage",mainEntity:zone.faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}}/>
  <section className="detail-hero"><div className="container"><p className="breadcrumbs"><Link href="/">Inicio</Link> / Zonas / {zone.name}</p><p className="eyebrow"><MapPin size={16}/> LIMA · ZONAS POR CONFIRMAR</p><h1>Limpieza de casas y departamentos en {zone.name}</h1><p>{zone.intro}</p><div className="local-cta"><a className="button primary" href="#reservar">Consultar visita en {zone.name} <ArrowRight size={19}/></a><a className="button secondary" href={contactUrl(`Hola LimpiaGo, quiero consultar una visita en ${zone.name}. ¿Podemos coordinar cobertura, tarifa y horario?`)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/> WhatsApp directo</a></div></div></section>
  <section className="section"><div className="container detail-grid"><article className="info-card"><h2>Antes de coordinar</h2><p>{zone.tip}</p><ul><li><CheckCircle2 size={19}/> Indica fecha, franja horaria y sector</li><li><CheckCircle2 size={19}/> Describe tamaño, ambientes e insumos disponibles</li><li><CheckCircle2 size={19}/> Confirma la tarifa y el personal antes de reservar</li></ul></article><article className="info-card"><h2>Servicios disponibles para consulta</h2><p>El precio de referencia del mantenimiento de 4 horas es S/90. Verificamos la tarifa final y cobertura de cada solicitud; no garantizamos un cupo hasta confirmarlo.</p><div className="related-links">{SERVICES.map(s=><Link key={s.slug} href={`/servicios/${s.slug}/`}>{s.title} ↗</Link>)}</div></article></div></section>
  <section className="section local-faq"><div className="container faq-layout"><div><p className="eyebrow">ANTES DE RESERVAR</p><h2>Preguntas sobre limpieza en {zone.name}</h2><p><Link href="/guias/cuanto-cuesta-limpieza-por-horas-lima/">Lee la guía de precios y cotización ↗</Link></p></div><div className="faqs">{zone.faqs.map(f=><details key={f.q}><summary>{f.q}<span>+</span></summary><p>{f.a}</p></details>)}</div></div></section>
  <section className="section booking-section"><div className="container"><BookingForm initialDistrict={zone.name} origin={`Zona: ${zone.name}`}/></div></section>
 </>
}
