import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { BookingForm } from "@/components/BookingForm";
import { Schema } from "@/components/Schema";
import { SERVICES,SITE_URL } from "@/lib/catalog";
export function generateStaticParams(){return SERVICES.map(s=>({slug:s.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const service=SERVICES.find(x=>x.slug===slug);if(!service)return {};
 const title=slug==="limpieza-mantenimiento"?"Limpieza por horas a domicilio en Lima":`${service.title} de casas y departamentos en Lima`;
 return {title,description:service.intro,alternates:{canonical:`/servicios/${slug}/`,languages:{"es-PE":`/servicios/${slug}/`,en:`/en/${slug}/`,de:`/de/${slug}/`,"x-default":`/servicios/${slug}/`}},openGraph:{siteName:"LimpiaGo",type:"website",locale:"es_PE",images:[{url:"/og.png",width:1200,height:630,alt:"LimpiaGo"}],url:`/servicios/${slug}/`,title:`${title} | LimpiaGo`,description:service.intro}}
}
export default async function ServicePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const service=SERVICES.find(x=>x.slug===slug);if(!service)notFound();
 return <>
 <Schema data={{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Inicio",item:SITE_URL+"/"},{"@type":"ListItem",position:2,name:service.title,item:SITE_URL+`/servicios/${slug}/`}]}}/>
 <Schema data={{"@context":"https://schema.org","@type":"Service",name:slug==="limpieza-mantenimiento"?"Limpieza por horas a domicilio":service.title,serviceType:service.title,description:service.intro,provider:{"@id":SITE_URL+"/#org"},areaServed:{"@type":"City",name:"Lima"},url:SITE_URL+`/servicios/${slug}/`}}/>
 <section className="detail-hero"><div className="container"><p className="breadcrumbs"><Link href="/">Inicio</Link> / Servicios / {service.label}</p><p className="eyebrow">{service.tag}</p><h1>{service.title} en Lima</h1><p>{service.intro}</p><a className="button primary" href="#reservar">Consultar disponibilidad <ArrowRight size={19}/></a></div></section>
 <section className="section"><div className="container detail-grid"><article className="info-card"><h2>Qué podemos atender</h2><ul>{service.includes.map(x=><li key={x}><CheckCircle2 size={19}/>{x}</li>)}</ul></article><article className="info-card"><h2>Para cotizar tu visita</h2><ul>{service.prep.map(x=><li key={x}><CheckCircle2 size={19}/>{x}</li>)}</ul><p><strong>Ten en cuenta:</strong> {service.limits}</p></article></div></section>
 <section className="section booking-section"><div className="container"><BookingForm initialService={service.slug} origin={`Servicio: ${service.title}`}/></div></section>
 <section className="section"><div className="container"><h2>Explora otros servicios</h2><div className="related-links">{SERVICES.filter(s=>s.slug!==slug).map(s=><Link key={s.slug} href={`/servicios/${s.slug}/`}>{s.title} ↗</Link>)}</div></div></section>
 </>
}
