import type {Metadata} from "next";
import {BookingForm} from "@/components/BookingForm";
import {QuickQuote} from "@/components/QuickQuote";
import {PremiumExperience} from "@/components/PremiumExperience";
import {sectionAlternates} from "@/lib/site-navigation";
export const metadata:Metadata={title:"Cotizar limpieza a domicilio en Lima",description:"Solicita una cotización de limpieza por horas para tu casa o departamento. Calcula una duración orientativa y coordina por WhatsApp.",alternates:sectionAlternates("quote","es")};
export default function Page(){return <div className="container lg-quote-page"><h1>Cotiza tu limpieza</h1><p>Completa tu solicitud. Confirmaremos la disponibilidad y la tarifa.</p><details className="lg-quote-options"><summary>Calcular duración según mi vivienda (opcional)</summary><QuickQuote/></details><details className="lg-quote-options"><summary>Personalizar tareas adicionales (opcional)</summary><PremiumExperience/></details><BookingForm origin="Cotizador"/></div>}
