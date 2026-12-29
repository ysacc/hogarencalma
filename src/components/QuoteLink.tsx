"use client";
import {useEffect,useState,type ReactNode} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {SECTIONS,type SiteLocale} from "@/lib/site-navigation";
import {validCode} from "@/lib/marketing";
function campaign(){const code=(new URLSearchParams(window.location.search).get("lg_campaign")||"").trim().toUpperCase();return validCode(code)?"?lg_campaign="+encodeURIComponent(code):""}
export function QuoteLink({locale="es",children,className,id,onClick}:{locale?:SiteLocale;children:ReactNode;className?:string;id?:string;onClick?:()=>void}){const [suffix,setSuffix]=useState("");const path=usePathname();useEffect(()=>{setSuffix(campaign())},[path]);return <Link id={id} className={className} onClick={onClick} href={SECTIONS.quote[locale]+suffix}>{children}</Link>}
export function LegacyHomeLinks({locale}:{locale:SiteLocale}){useEffect(()=>{const redirect=()=>{const hash=window.location.hash;const paths:Record<string,string|undefined>=locale==="es"?{"#cotizador":SECTIONS.quote.es,"#reservar":SECTIONS.quote.es,"#extras":SECTIONS.quote.es,"#servicios":SECTIONS.services.es,"#zonas":SECTIONS.districts.es,"#como-funciona":SECTIONS.help.es,"#experiencia":SECTIONS.videos.es}:{"#quote":SECTIONS.quote[locale],"#services":SECTIONS.services[locale],"#districts":SECTIONS.districts[locale]};const destination=paths[hash];if(destination)window.location.replace(destination+(destination===SECTIONS.quote[locale]?campaign():""))};redirect();window.addEventListener("hashchange",redirect);return()=>window.removeEventListener("hashchange",redirect)},[locale]);return null}
