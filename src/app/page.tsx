import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, HeartHandshake, MapPin, MessageCircle, ShieldCheck, Sparkles, Play, Leaf, House } from "lucide-react";
import {GuideCards} from "@/components/GuideCards";
import { BookingForm } from "@/components/BookingForm";
import { PremiumExperience } from "@/components/PremiumExperience";
import { QuickQuote } from "@/components/QuickQuote";
import { HourlyPlans } from "@/components/HourlyPlans";
import { Services } from "@/components/Services";
import { RecommendService, HomeMedia } from "@/components/Experience";
import { Schema } from "@/components/Schema";
import { FAQ, PHONE_DISPLAY, SITE_URL, ZONES } from "@/lib/catalog";
import { contactUrl } from "@/lib/booking";
export const metadata:Metadata={alternates:{canonical:"/"},openGraph:{siteName:"LimpiaGo",type:"website",locale:"es_PE",images:[{url:"/og.png",width:1200,height:630,alt:"LimpiaGo"}],url:"/",title:"Limpieza a domicilio por horas en Lima | LimpiaGo"}};
export default function Home(){
 return <>
  <Schema data={{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":SITE_URL+"/#org",name:"LimpiaGo",url:SITE_URL,telephone:PHONE_DISPLAY,contactPoint:{"@type":"ContactPoint",telephone:PHONE_DISPLAY,contactType:"customer service",availableLanguage:"Spanish"}},{"@type":"WebSite",name:"LimpiaGo",url:SITE_URL,publisher:{"@id":SITE_URL+"/#org"}},{"@type":"Service",name:"Limpieza de hogares por horas",provider:{"@id":SITE_URL+"/#org"},areaServed:{"@type":"City",name:"Lima"},url:SITE_URL},{"@type":"FAQPage",mainEntity:FAQ.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}]}}/>
  <section className="hero editorial-hero">
    <div className="container hero-grid">
      <div className="hero-copy"><span className="hero-badge"><span className="badge-dot"/> Lima · Limpieza a domicilio</span><h1>Más tiempo para ti.<br/><em>Menos tiempo limpiando<span>.</span></em></h1><p>Disfruta más tiempo para ti. Coordinamos limpieza a domicilio para casas y departamentos en Lima, con atención a tus prioridades y a tu rutina.</p>
      <div className="hero-offer"><span className="hero-offer-icon"><Clock3 size={24}/></span><div><small>Limpieza de mantenimiento</small><strong>S/ 90 <span>/ 4 horas</span></strong></div><span className="hero-offer-note">Tarifa referencial</span></div>
      <div className="hero-actions"><a className="button primary hero-main-btn" href="#cotizador">Cotizar mi limpieza <ArrowRight size={20}/></a><a className="button hero-play-btn" href="#experiencia"><span><Play size={15} fill="currentColor"/></span> Conócenos</a></div>
      <div className="hero-trust"><span><CheckCircle2 size={17}/> Precio acordado</span><span><CheckCircle2 size={17}/> Horario a tu medida</span></div></div>
      <div className="hero-visual"><div className="hero-photo"><img src="/media/hero.webp" alt="Ilustración fotográfica de una visita de limpieza en un hogar luminoso" width="1200" height="800" fetchPriority="high"/><div className="hero-photo-caption"><span><Sparkles size={18}/> Tiempo para ti</span><small>Limpieza a tu medida.</small></div><small className="visual-credit">Imagen ilustrativa</small></div><div className="hero-floating"><span className="hero-floating-icon"><House size={23}/></span><div><strong>Tu hogar, a tu manera.</strong><small>Tu espacio, tus prioridades.</small></div><Sparkles className="floating-star" size={20}/></div><div className="hero-stamp" aria-hidden="true"><Leaf size={28}/><span>LIMPIA<br/>GO</span></div></div>
    </div>
  </section>
  <section className="benefit-strip"><div className="container benefit-grid"><div><Clock3/><span><strong>Por horas</strong><small>Solo lo que necesitas</small></span></div><div><MessageCircle/><span><strong>Contacto directo</strong><small>Coordinación por WhatsApp</small></span></div><div><ShieldCheck/><span><strong>Alcance acordado</strong><small>Sin cargos sorpresa</small></span></div></div></section>
  <QuickQuote/>
  <HourlyPlans/>
  <PremiumExperience/>
  <section id="servicios" className="section service-section"><div className="container"><p className="eyebrow"><span/> SERVICIOS</p><div className="section-title"><h2>Limpieza para cada<br/>tipo de hogar<span className="accent-dot">.</span></h2><p>Desde una visita de mantenimiento hasta una rutina semanal. Confirmamos el alcance y precio antes de atenderte.</p></div><Services/></div></section>
  <section className="section recommendation-section" id="recomendaciones"><div className="container"><RecommendService/></div></section>
  <section className="section steps-section" id="como-funciona"><div className="container"><p className="eyebrow"><span/> ASÍ DE SIMPLE</p><div className="section-title"><h2>Tu próxima limpieza<br/>en tres pasos<span className="accent-dot">.</span></h2><p>Una conversación y una visita coordinada. Tú decides qué necesitas.</p></div><div className="steps"><article><span className="step-num">01</span><CalendarDays/><h3>Elige servicio y fecha</h3><p>Indica distrito, ambientes, tareas y franja preferida.</p></article><article><span className="step-num">02</span><MessageCircle/><h3>Confirma por WhatsApp</h3><p>Verificamos disponibilidad, insumos, personal y tarifa final.</p></article><article><span className="step-num">03</span><HeartHandshake/><h3>Recibe tu visita</h3><p>Una vez acordado, coordinamos el ingreso y las prioridades de limpieza.</p></article></div></div></section>
  <section className="section experience-section" id="experiencia"><div className="container"><p className="eyebrow"><span/> INSPIRACIÓN Y GUÍAS</p><div className="section-title"><h2>Más calma, menos pendientes<span className="accent-dot">.</span></h2><p>Descubre la idea detrás de LimpiaGo y cómo aprovechar mejor cada visita.</p></div><HomeMedia/></div></section>
  <section className="section zones-section" id="zonas"><div className="container"><p className="eyebrow"><span/> LIMA, PERÚ</p><div className="section-title"><h2>Cerca de tu hogar<span className="accent-dot">.</span></h2><p>Consulta el distrito. Coordinamos la cobertura según disponibilidad real de personal y traslado.</p></div><div className="zone-grid">{ZONES.map(z=><Link key={z.slug} className="zone-card" href={`/zonas/${z.slug}/`}><MapPin size={24}/><div><h3>Limpieza en {z.name}</h3><p>{z.short}</p></div><ArrowUpRight size={20}/></Link>)}</div><a href={contactUrl("Hola LimpiaGo, quiero consultar la cobertura en mi distrito.")} className="text-button">¿Otro distrito de Lima? Consúltanos <ArrowUpRight size={16}/></a></div></section>
  <section className="section guide-section"><div className="container"><p className="eyebrow"><span/> CONSEJOS PARA TU HOGAR</p><div className="section-title"><h2>Prepárate para tu próxima visita<span className="accent-dot">.</span></h2><Link className="text-button" href="/guias/">Ver todas las guías <ArrowUpRight size={16}/></Link></div><GuideCards/></div></section>
  <section className="section booking-section"><div className="container"><BookingForm origin="Inicio"/></div></section>
  <section className="section"><div className="container faq-layout"><div><p className="eyebrow"><span/> ANTES DE RESERVAR</p><h2>Preguntas frecuentes<span className="accent-dot">.</span></h2><p>Queremos que tengas claro cómo se coordina tu visita.</p></div><div className="faqs">{FAQ.map(f=><details key={f.q}><summary>{f.q}<span>+</span></summary><p>{f.a}</p></details>)}</div></div></section>
 </>
}
