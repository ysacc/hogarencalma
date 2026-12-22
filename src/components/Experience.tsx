"use client";

import {useState} from "react";
import {ArrowRight, Check, Clock3, Sparkles, CalendarCheck, WandSparkles} from "lucide-react";
import {SERVICES} from "@/lib/catalog";
import {SelectService} from "./BookingForm";

const CHOICES=[
 {id:0,title:"Quiero ganar tiempo",detail:"Mi hogar necesita orden y mantenimiento habitual.",icon:Clock3,recommend:"Empieza con una visita de 4 horas, priorizando los ambientes que más usas."},
 {id:1,title:"Necesito una limpieza a fondo",detail:"Tengo zonas que requieren atención especial.",icon:Sparkles,recommend:"Una limpieza profunda permite coordinar tareas y tiempo específicos según el estado de tu hogar."},
 {id:2,title:"Quiero una rutina constante",detail:"Me gustaría recibir una visita cada semana o quincena.",icon:CalendarCheck,recommend:"Coordina una primera visita y después una frecuencia que se adapte a tu rutina."}
] as const;

export function RecommendService(){
 const [choice,setChoice]=useState<0|1|2>(0);
 const selected=SERVICES[choice], current=CHOICES[choice];
 return <div className="recommend-shell">
  <div><div className="mini-label"><WandSparkles size={17}/> Encuentra tu servicio ideal</div><h2>¿Qué necesita tu hogar hoy?</h2><p>No todas las casas necesitan lo mismo. Elige lo que buscas y te recomendamos por dónde empezar.</p>
   <div className="recommend-options" role="group" aria-label="Necesidad de limpieza">{CHOICES.map(c=>{const Icon=c.icon;return <button key={c.id} type="button" className={"recommend-option"+(choice===c.id?" selected":"")} aria-pressed={choice===c.id} onClick={()=>setChoice(c.id)}><span className="choice-icon"><Icon size={22}/></span><span><strong>{c.title}</strong><small>{c.detail}</small></span><span className="choice-mark">{choice===c.id?<Check size={16}/>:<ArrowRight size={16}/>}</span></button>})}</div>
  </div>
  <article key={choice} className="recommend-result" aria-live="polite">
   <img src={["/media/mantenimiento.webp","/media/profunda.webp","/media/recurrente.webp"][choice]} alt="" loading="lazy" width="720" height="480"/>
   <div className="recommend-content"><span className="recommend-tag"><Sparkles size={15}/> Nuestra recomendación</span><h3>{selected.title}</h3><p>{current.recommend}</p><div className="recommend-price">{selected.price?<><strong>S/ {selected.price}</strong><span>referencial · 4 horas</span></>:<><strong>A cotizar</strong><span>{selected.duration}</span></>}</div><SelectService service={selected.slug}>Consultar disponibilidad</SelectService></div>
  </article>
 </div>
}

export function HomeMedia(){
 return <div className="media-grid">
  <article className="media-card"><div className="media-frame"><video controls playsInline preload="none" poster="/media/sala.webp" aria-label="Video ilustrativo: un hogar que respira"><source src="/media/un-hogar-que-respira.mp4" type="video/mp4"/>Tu navegador no admite video.</video></div><div className="media-copy"><span className="mini-label">01 · Experiencia</span><h3>Un hogar que respira</h3><p>Imagínate volver a un espacio ordenado, despejado y preparado para disfrutar de tu tiempo.</p><small>Video creativo con imágenes ilustrativas.</small></div></article>
  <article className="media-card"><div className="media-frame"><video controls playsInline preload="none" poster="/media/mantenimiento.webp" aria-label="Video ilustrativo: tres pasos antes de tu limpieza"><source src="/media/prepara-tu-visita.mp4" type="video/mp4"/>Tu navegador no admite video.</video></div><div className="media-copy"><span className="mini-label">02 · Guía rápida</span><h3>Prepara tu visita en 3 pasos</h3><p>Define prioridades, confirma los productos disponibles y acuerda el horario. Así aprovechamos el tiempo contigo.</p><small>Video informativo con imágenes ilustrativas.</small></div></article>
 </div>
}
