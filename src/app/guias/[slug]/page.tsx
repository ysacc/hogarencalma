import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {ArrowRight,MessageCircle} from "lucide-react";
import {GUIDES} from "@/lib/guides";
import {SITE_URL,SERVICES,ZONES} from "@/lib/catalog";
import {contactUrl} from "@/lib/booking";
import {GuideCards} from "@/components/GuideCards";
import {BookingForm} from "@/components/BookingForm";
import {Schema} from "@/components/Schema";

export function generateStaticParams(){return GUIDES.map(g=>({slug:g.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const guide=GUIDES.find(g=>g.slug===slug);if(!guide)return {};
 return {title:guide.title,description:guide.description,alternates:{canonical:`/guias/${slug}/`},openGraph:{type:"article",locale:"es_PE",siteName:"Hogar en Calma",url:`/guias/${slug}/`,title:guide.title,description:guide.description,images:[{url:"/og.png",width:1200,height:630}]}};
}
export default async function GuidePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const guide=GUIDES.find(g=>g.slug===slug);if(!guide)notFound();
 const path=`/guias/${guide.slug}/`;
 const service=SERVICES.find(s=>s.slug===guide.service)!;
 return <>
  <Schema data={{"@context":"https://schema.org","@graph":[{"@type":"Article",headline:guide.title,description:guide.description,mainEntityOfPage:SITE_URL+path,image:SITE_URL+"/og.png",author:{"@type":"Organization",name:"Hogar en Calma",url:SITE_URL},publisher:{"@type":"Organization",name:"Hogar en Calma",url:SITE_URL}},{"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Inicio",item:SITE_URL+"/"},{"@type":"ListItem",position:2,name:"Guías",item:SITE_URL+"/guias/"},{"@type":"ListItem",position:3,name:guide.title,item:SITE_URL+path}]}]}}/>
  <section className="detail-hero"><div className="container"><p className="breadcrumbs"><Link href="/">Inicio</Link> / <Link href="/guias/">Guías</Link> / {guide.category}</p><p className="eyebrow">{guide.category} · Lima</p><h1>{guide.title}</h1><p>{guide.intro}</p><a className="button primary" href="#reservar">Solicitar una cotización <ArrowRight size={19}/></a></div></section>
  <section className="section"><div className="container guide-layout">
   <article className="guide-content">{guide.sections.map(s=><section key={s.title}><h2>{s.title}</h2><p>{s.body}</p></section>)}</article>
   <aside className="info-card guide-aside"><span className="eyebrow">Consulta personalizada</span><h2>{service.title}</h2><p>{service.short}</p><p>{service.price?"S/90 por 4 horas (referencia).":"Tarifa por cotizar."} Disponibilidad y tarifa final previa confirmación.</p><Link href={`/servicios/${service.slug}/`} className="more-link">Ver alcance del servicio <ArrowRight size={17}/></Link><a target="_blank" rel="noopener noreferrer" className="button primary" href={contactUrl(`Hola Hogar en Calma, leí su guía «${guide.title}» y quisiera cotizar una visita.`)}><MessageCircle size={19}/> Consultar por WhatsApp</a><h3>Consulta por distrito</h3><div className="related-links">{ZONES.map(z=><Link key={z.slug} href={`/zonas/${z.slug}/`}>{z.name} ↗</Link>)}</div></aside>
  </div></section>
  <section className="section booking-section"><div className="container"><BookingForm initialService={guide.service} origin={`Guía: ${guide.title}`}/></div></section>
  <section className="section"><div className="container"><h2>Otras guías útiles</h2><GuideCards exclude={slug}/></div></section>
 </>;
}
