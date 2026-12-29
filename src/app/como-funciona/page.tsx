import type {Metadata} from "next";
import {FAQ} from "@/lib/catalog";
import {QuoteLink} from "@/components/QuoteLink";
import {sectionAlternates} from "@/lib/site-navigation";
export const metadata:Metadata={title:"Cómo contratar limpieza a domicilio en Lima y preguntas frecuentes",description:"Conoce cómo solicitar una cotización, confirmar tareas, precio y horario de tu limpieza en Lima.",alternates:sectionAlternates("help","es")};
export default function Page(){return <section className="container lg-section-page"><h1>Cómo funciona LimpiaGo</h1><ol className="lg-how-list"><li><strong>Describe tu hogar</strong><p>Indica tu distrito, fecha y prioridades.</p></li><li><strong>Confirma tu cotización</strong><p>Coordinamos disponibilidad, tareas, insumos y tarifa por WhatsApp.</p></li><li><strong>Recibe tu visita</strong><p>Una vez acordado, coordinamos el ingreso y las tareas.</p></li></ol><QuoteLink className="button primary">Cotizar mi limpieza</QuoteLink><h2>Preguntas frecuentes</h2><div className="faqs">{FAQ.map(f=><details key={f.q}><summary>{f.q}<span>+</span></summary><p>{f.a}</p></details>)}</div></section>}
