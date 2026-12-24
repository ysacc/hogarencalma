import type { Metadata } from "next";
import { SITE_URL, BRAND } from "@/lib/catalog";
import { Header, Footer, FloatingContact } from "@/components/SiteLayout";
import "@fontsource-variable/manrope";
import "./globals.css";
import { MobileBookingBar } from "@/components/PremiumExperience";

export const metadata:Metadata={
  metadataBase:new URL(SITE_URL),
  verification:{google:"lkPX0M2cu2gDIBdFjoJqv1zsZkECH80KBTzOX6zY3Ig"},
  title:{default:"Limpieza de casas y departamentos en Lima | LimpiaGo",template:"%s | LimpiaGo"},
  description:"Consulta limpieza de mantenimiento, profunda y recurrente en Lima. Cotiza por WhatsApp según tu distrito, fecha y necesidades.",
  robots:{index:true,follow:true},
  openGraph:{type:"website",locale:"es_PE",siteName:BRAND,images:[{url:"/og.png",width:1200,height:630,alt:"LimpiaGo: limpieza de hogares en Lima"}]},
  twitter:{card:"summary_large_image",images:["/og.png"]},
  icons:{icon:"/icon.svg"}
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="es-PE"><body><a href="#contenido" className="skip-link">Saltar al contenido</a><Header/><main id="contenido">{children}</main><Footer/><FloatingContact/><MobileBookingBar/></body></html>
}
