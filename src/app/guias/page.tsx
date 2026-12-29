import type {Metadata} from "next";
import Link from "next/link";
import {ArrowRight} from "lucide-react";
import {GuideCards} from "@/components/GuideCards";
import {Schema} from "@/components/Schema";
import {SITE_URL} from "@/lib/catalog";
import {GUIDES} from "@/lib/guides";

export const metadata:Metadata={title:"Consejos para preparar tu visita de limpieza",description:"Aprende a elegir el servicio, comprender el precio por horas y preparar una visita de limpieza en casa o departamento.",alternates:{canonical:"/guias/"}};
export default function GuidesPage(){return <>
 <Schema data={{"@context":"https://schema.org","@type":"CollectionPage",name:"Consejos y guías de limpieza",url:SITE_URL+"/guias/",mainEntity:{"@type":"ItemList",itemListElement:GUIDES.map((g,i)=>({"@type":"ListItem",position:i+1,url:SITE_URL+`/guias/${g.slug}/`}))}}}/>
 <section className="detail-hero"><div className="container"><p className="breadcrumbs"><Link href="/">Inicio</Link> / Guías</p><p className="eyebrow">Información para tu hogar</p><h1>Guías para aprovechar mejor tu limpieza</h1><p>Prepara tu visita, compara el alcance y descubre qué servicio puede ajustarse a tus necesidades.</p><Link className="button primary" href="/cotizar/">Consultar una visita <ArrowRight size={19}/></Link><p style={{marginTop:16}}>Si buscas contratar un servicio, conoce nuestra <Link className="text-button" href="/">limpieza del hogar en Lima <ArrowRight size={16}/></Link>.</p></div></section>
 <section className="section"><div className="container"><GuideCards/></div></section>
 </>}
