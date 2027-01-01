import type {MetadataRoute} from "next";
import {SITE_URL, SERVICES,ZONES} from "@/lib/catalog";
import {SECTIONS,SECTION_KEYS} from "@/lib/site-navigation";
import {GUIDES} from "@/lib/guides";
export const dynamic="force-static";
function group(es:string,en:string,de:string):MetadataRoute.Sitemap{
 const languages={"es-PE":SITE_URL+es,en:SITE_URL+en,de:SITE_URL+de,"x-default":SITE_URL+es};
 return [es,en,de].map(path=>({url:SITE_URL+path,alternates:{languages}}));
}
export default function sitemap(): MetadataRoute.Sitemap {
 return [
 ...group("/","/en/","/de/"),
 ...SECTION_KEYS.flatMap(k=>group(SECTIONS[k].es,SECTIONS[k].en,SECTIONS[k].de)),
 ...SERVICES.flatMap(s=>group(`/servicios/${s.slug}/`,`/en/${s.slug}/`,`/de/${s.slug}/`)),
 ...ZONES.flatMap(z=>group(`/zonas/${z.slug}/`,`/en/${z.slug}/`,`/de/${z.slug}/`)),
 ...["/precios/","/limpieza/departamentos/","/limpieza/airbnb/","/guias/",...GUIDES.map(g=>`/guias/${g.slug}/`),"/privacidad/"].map(path=>({url:SITE_URL+path}))
 ];
}
