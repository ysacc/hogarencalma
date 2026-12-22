import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {ArrowRight, MapPin, CheckCircle2} from "lucide-react";
import {BookingForm} from "@/components/BookingForm";
import {ZONES,SERVICES,SITE_URL} from "@/lib/catalog";
import {Schema} from "@/components/Schema";
export function generateStaticParams(){return ZONES.map(z=>({slug:z.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const z=ZONES.find(x=>x.slug===slug);if(!z)return {};
 return {title:`Servicio de limpieza de casas en ${z.name}, Lima`,description:z.intro,alternates:{canonical:`/zonas/${slug}/`},openGraph:{siteName:"Hogar en Calma",type:"website",locale:"es_PE",images:[{url:"/og.png",width:1200,height:630,alt:"Hogar en Calma"}],url:`/zonas/${slug}/`,title:`Limpieza a domicilio en ${z.name} | Hogar en Calma`,description:z.intro}}
}
export default async function ZonePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const zone=ZONES.find(x=>x.slug===slug);if(!zone)notFound();
 return <>
  <Schema data={{"@context":"https://schema.org","@type":"WebPage",name:`Consulta limpieza en ${zone.name}`,url:SITE_URL+`/zonas/${slug}/`,description:zone.intro,publisher:{"@type":"Organization",name:"Hogar en Calma",url:SITE_URL}}}/>
  <section className="detail-hero"><div className="container"><p className="breadcrumbs"><Link href="/">Inicio</Link> / Zonas / {zone.name}</p><p className="eyebrow"><MapPin size={16}/> LIMA · ZONAS POR CONFIRMAR</p><h1>Limpieza de casas y departamentos en {zone.name}</h1><p>{zone.intro}</p><a className="button primary" href="#reservar">Consultar visita en {zone.name} <ArrowRight size={19}/></a></div></section>
  <section className="section"><div className="container detail-grid"><article className="info-card"><h2>Antes de coordinar</h2><p>{zone.tip}</p><ul><li><CheckCircle2 size={19}/> Indica fecha, franja horaria y sector</li><li><CheckCircle2 size={19}/> Describe tamaño, ambientes e insumos disponibles</li><li><CheckCircle2 size={19}/> Confirma la tarifa y el personal antes de reservar</li></ul></article><article className="info-card"><h2>Servicios disponibles para consulta</h2><p>El precio de referencia del mantenimiento de 4 horas es S/90. Verificamos la tarifa final y cobertura de cada solicitud; no garantizamos un cupo hasta confirmarlo.</p><div className="related-links">{SERVICES.map(s=><Link key={s.slug} href={`/servicios/${s.slug}/`}>{s.title} ↗</Link>)}</div></article></div></section>
  <section className="section booking-section"><div className="container"><BookingForm initialDistrict={zone.name}/></div></section>
 </>
}
