import type { Metadata } from "next";
import { SITE_URL, BRAND } from "@/lib/catalog";
import { Header, Footer, FloatingContact } from "@/components/SiteLayout";
import "@fontsource-variable/manrope";
import "./globals.css";
import {AppToaster} from "@/components/Feedback";
import {AcquisitionContact} from "@/components/AcquisitionContact";
import { MobileBookingBar } from "@/components/PremiumExperience";

export const metadata:Metadata={
  metadataBase:new URL(SITE_URL),
  verification:{google:"lkPX0M2cu2gDIBdFjoJqv1zsZkECH80KBTzOX6zY3Ig"},
  title:{default:"Limpieza a domicilio y por horas en Lima | LimpiaGo",template:"%s | LimpiaGo"},
  description:"Cotiza limpieza a domicilio y limpieza por horas en Lima para casas y departamentos. Consulta limpieza profunda, mantenimiento y horarios con LimpiaGo.",
  robots:{index:true,follow:true},
  openGraph:{type:"website",locale:"es_PE",siteName:BRAND,images:[{url:"/og.png",width:1200,height:630,alt:"LimpiaGo: limpieza de hogares en Lima"}]},
  twitter:{card:"summary_large_image",images:["/og.png"]},
  icons:{icon:"/icon.svg"}
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="es-PE"><body><a href="#contenido" className="skip-link">Saltar al contenido</a><Header/><main id="contenido">{children}</main><Footer/><FloatingContact/><MobileBookingBar/><AppToaster/><AcquisitionContact/></body></html>
}
