"use client";
import {useState,useEffect,useRef} from "react";
import Link from "next/link";
import {SECTIONS} from "@/lib/site-navigation";
import {QuoteLink} from "./QuoteLink";
import {Menu,X,UserRound,ChevronRight} from "lucide-react";
export function MobileMenu({locale="es"}:{locale?:"es"|"en"|"de"}){
 const [open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const base=locale==="es"?"/":"/"+locale+"/";
 const t=locale==="es"?{open:"Abrir menú",close:"Cerrar menú",links:[["Cotizador",SECTIONS.quote.es],["Servicios",SECTIONS.services.es],["Zonas",SECTIONS.districts.es],["Precios","/precios/"],["Cómo funciona",SECTIONS.help.es],["Videos",SECTIONS.videos.es],["Guías","/guias/"],["Mi cuenta","/cliente/"]]}:locale==="en"?{open:"Open menu",close:"Close menu",links:[["Get a quote",SECTIONS.quote.en],["Services",SECTIONS.services.en],["Districts",SECTIONS.districts.en],["How it works",SECTIONS.help.en],["Videos",SECTIONS.videos.en],["My account","/en/account/"]]}:{open:"Menü öffnen",close:"Menü schließen",links:[["Angebot anfragen",SECTIONS.quote.de],["Leistungen",SECTIONS.services.de],["Stadtteile",SECTIONS.districts.de],["Ablauf",SECTIONS.help.de],["Videos",SECTIONS.videos.de],["Mein Konto","/de/konto/"]]};
 useEffect(()=>{if(!open)return;const close=(e:Event)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false)};const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}};document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape)}},[open]);
 return <div ref={root} className="mobile-nav"><button ref={trigger} className="mobile-trigger" aria-label={open?t.close:t.open} aria-expanded={open} aria-controls="mobile-site-menu" type="button" onClick={()=>setOpen(!open)}>{open?<X size={21}/>:<Menu size={21}/>}</button>{open&&<div id="mobile-site-menu"><nav aria-label={t.open}>{t.links.map(([label,href])=><Link onClick={()=>setOpen(false)} key={href} href={href}>{label}<ChevronRight size={16}/></Link>)}</nav><div className="lg-menu-languages" role="group" aria-label="Idioma / Language / Sprache">{(["es","en","de"] as const).map(l=><Link key={l} href={l==="es"?"/":"/"+l+"/"} lang={l} aria-current={l===locale?"page":undefined} onClick={()=>setOpen(false)}>{l.toUpperCase()}</Link>)}</div></div>}</div>
}
