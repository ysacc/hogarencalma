import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, HeartHandshake, MapPin, MessageCircle, ShieldCheck, Sparkles, Leaf, House } from "lucide-react";
import { BookingForm } from "@/components/BookingForm";
import { Services } from "@/components/Services";
import { Schema } from "@/components/Schema";
import { FAQ, PHONE_DISPLAY, SITE_URL, ZONES } from "@/lib/catalog";
import { contactUrl } from "@/lib/booking";
export const metadata:Metadata={alternates:{canonical:"/"},openGraph:{siteName:"Hogar en Calma",type:"website",locale:"es_PE",images:[{url:"/og.png",width:1200,height:630,alt:"Hogar en Calma"}],url:"/",title:"Limpieza de hogares en Lima | Hogar en Calma"}};
export default function Home(){
 return <>
  <Schema data={{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":SITE_URL+"/#org",name:"Hogar en Calma",url:SITE_URL,telephone:PHONE_DISPLAY,contactPoint:{"@type":"ContactPoint",telephone:PHONE_DISPLAY,contactType:"customer service",availableLanguage:"Spanish"}},{"@type":"WebSite",name:"Hogar en Calma",url:SITE_URL,publisher:{"@id":SITE_URL+"/#org"}},{"@type":"Service",name:"Limpieza de hogares por horas",provider:{"@id":SITE_URL+"/#org"},areaServed:{"@type":"City",name:"Lima"},url:SITE_URL},{"@type":"FAQPage",mainEntity:FAQ.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}]}}/>
  <section className="hero">
    <div className="container hero-grid">
      <div className="hero-copy"><span className="hero-badge"><span className="badge-dot"/> LIMPIEZA A DOMICILIO · LIMA</span><h1>Tu casa en calma,<br/><em>tu tiempo es tuyo.</em></h1><p>Haz espacio para lo que de verdad disfrutas. Coordinamos servicios de limpieza para casas y departamentos, según las necesidades de tu hogar.</p><div className="hero-actions"><a className="button primary" href="#reservar">Solicitar una visita <ArrowRight size={20}/></a><a className="button text-button" href="#servicios">Explorar servicios <ArrowUpRight size={17}/></a></div><div className="hero-trust"><span><CheckCircle2 size={17}/> Precio claro antes de reservar</span><span><CheckCircle2 size={17}/> Horario coordinado contigo</span></div></div>
      <div className="hero-illustration" aria-hidden="true">
        <div className="hero-deco top"><Sparkles size={38}/></div><div className="hero-deco bottom"><Leaf size={54}/></div>
        <div className="room-frame"><div className="room-window"><span/><span/><span/><span/></div><div className="plant"><i/><i/><i/><b/></div><div className="sofa"><i/><i/><b/><span/></div><div className="rug"/><div className="table"><i/></div><div className="floor"/></div>
        <div className="visual-card"><span className="visual-icon"><House size={23}/></span><div><b>Un hogar que respira.</b><small>Con cuidado, sin complicaciones.</small></div><Sparkles size={19}/></div><span className="visual-label">Ilustración de marca</span>
      </div>
    </div>
  </section>
  <section className="benefit-strip"><div className="container benefit-grid"><div><Clock3/><span><strong>Por horas</strong><small>Solo lo que necesitas</small></span></div><div><MessageCircle/><span><strong>Contacto directo</strong><small>Coordinación por WhatsApp</small></span></div><div><ShieldCheck/><span><strong>Alcance acordado</strong><small>Sin reservas automáticas</small></span></div></div></section>
  <section id="servicios" className="section"><div className="container"><p className="eyebrow">ELIGE TU MOMENTO DE CALMA</p><div className="section-title"><h2>Un servicio para cada necesidad.</h2><p>Desde una visita de mantenimiento hasta una rutina semanal. Confirmamos el alcance y precio antes de atenderte.</p></div><Services/></div></section>
  <section className="section steps-section" id="como-funciona"><div className="container"><p className="eyebrow">ASÍ DE SIMPLE</p><div className="section-title"><h2>Tres pasos para empezar.</h2><p>Sin plataformas complicadas. Una conversación y una visita coordinada.</p></div><div className="steps"><article><span className="step-num">01</span><CalendarDays/><h3>Elige servicio y fecha</h3><p>Indica distrito, ambientes, tareas y franja preferida.</p></article><article><span className="step-num">02</span><MessageCircle/><h3>Confirma por WhatsApp</h3><p>Verificamos disponibilidad, insumos, personal y tarifa final.</p></article><article><span className="step-num">03</span><HeartHandshake/><h3>Recibe tu visita</h3><p>Una vez acordado, coordinamos el ingreso y las prioridades de limpieza.</p></article></div></div></section>
  <section className="section" id="zonas"><div className="container"><p className="eyebrow">LIMPIEZA CERCA DE TI</p><div className="section-title"><h2>Consulta tu distrito.</h2><p>Empezamos coordinando zonas por disponibilidad. No prometemos cobertura sin verificar el traslado.</p></div><div className="zone-grid">{ZONES.map(z=><Link key={z.slug} className="zone-card" href={`/zonas/${z.slug}/`}><MapPin size={24}/><div><h3>Limpieza en {z.name}</h3><p>{z.short}</p></div><ArrowUpRight size={20}/></Link>)}</div><a href={contactUrl("Hola Hogar en Calma, quiero consultar la cobertura en mi distrito.")} className="text-button">¿Otro distrito de Lima? Consúltanos <ArrowUpRight size={16}/></a></div></section>
  <section className="section booking-section"><div className="container"><BookingForm/></div></section>
  <section className="section"><div className="container faq-layout"><div><p className="eyebrow">ANTES DE RESERVAR</p><h2>Preguntas frecuentes.</h2><p>Queremos que tengas claro cómo se coordina tu visita.</p></div><div className="faqs">{FAQ.map(f=><details key={f.q}><summary>{f.q}<span>+</span></summary><p>{f.a}</p></details>)}</div></div></section>
 </>
}
