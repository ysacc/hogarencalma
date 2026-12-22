import type {MetadataRoute} from "next";
import {SITE_URL, SERVICES,ZONES} from "@/lib/catalog";
export const dynamic="force-static";
export default function sitemap(): MetadataRoute.Sitemap {
 return ["/",...SERVICES.map(s=>`/servicios/${s.slug}/`),...ZONES.map(z=>`/zonas/${z.slug}/`),"/privacidad/"].map(path=>({url:SITE_URL+path}))
}
