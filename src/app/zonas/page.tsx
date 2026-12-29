import type {Metadata} from "next";
import Link from "next/link";
import {MapPin,ArrowRight} from "lucide-react";
import {ZONES} from "@/lib/catalog";
import {QuoteLink} from "@/components/QuoteLink";
import {sectionAlternates} from "@/lib/site-navigation";
export const metadata:Metadata={title:"Distritos con cobertura de limpieza a domicilio en Lima",description:"Consulta nuestros servicios de limpieza en Miraflores, San Isidro, Surco, Barranco y otros distritos de Lima. Cobertura según disponibilidad.",alternates:sectionAlternates("districts","es")};
export default function Page(){return <section className="container lg-section-page"><h1>Consulta tu distrito</h1><p>Atendemos solicitudes en estas zonas de Lima, previa confirmación de traslado y disponibilidad.</p><div className="lg-zone-links">{ZONES.map(z=><Link key={z.slug} href={"/zonas/"+z.slug+"/"}><MapPin size={17}/><span>{z.name}</span><ArrowRight size={16}/></Link>)}</div><QuoteLink className="button primary">Consultar disponibilidad</QuoteLink></section>}
