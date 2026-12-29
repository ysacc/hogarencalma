import type {MetadataRoute} from "next";
import {SITE_URL, SERVICES,ZONES} from "@/lib/catalog";
import {SECTIONS,SECTION_KEYS} from "@/lib/site-navigation";
import {GUIDES} from "@/lib/guides";
export const dynamic="force-static";
export default function sitemap(): MetadataRoute.Sitemap {
 return ["/","/en/","/de/",...SECTION_KEYS.flatMap(k=>Object.values(SECTIONS[k])),...["en","de"].flatMap(l=>[...SERVICES,...ZONES].map(t=>"/"+l+"/"+t.slug+"/")),"/precios/","/limpieza/departamentos/","/limpieza/airbnb/",...SERVICES.map(s=>`/servicios/${s.slug}/`),...ZONES.map(z=>`/zonas/${z.slug}/`),"/guias/",...GUIDES.map(g=>`/guias/${g.slug}/`),"/privacidad/"].map(path=>({url:SITE_URL+path}))
}
