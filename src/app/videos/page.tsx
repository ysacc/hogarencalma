import type {Metadata} from "next";
import {HomeMedia} from "@/components/Experience";
import {WebsiteVideos} from "@/components/WebsiteVideos";
import {sectionAlternates} from "@/lib/site-navigation";
export const metadata:Metadata={title:"Videos de LimpiaGo y consejos de limpieza",description:"Videos ilustrativos y guías para preparar una visita de limpieza en tu hogar.",alternates:sectionAlternates("videos","es")};
export default function Page(){return <><section className="container lg-section-page"><h1>Conoce LimpiaGo</h1><HomeMedia/></section><WebsiteVideos locale="es"/></>}
