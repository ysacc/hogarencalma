export type SiteLocale="es"|"en"|"de";
export type SectionKey="quote"|"services"|"districts"|"help"|"videos";
export const SECTIONS:Record<SectionKey,Record<SiteLocale,string>>={
 quote:{es:"/cotizar/",en:"/en/quote/",de:"/de/angebot/"},
 services:{es:"/servicios/",en:"/en/services/",de:"/de/leistungen/"},
 districts:{es:"/zonas/",en:"/en/districts/",de:"/de/stadtteile/"},
 help:{es:"/como-funciona/",en:"/en/how-it-works/",de:"/de/ablauf/"},
 videos:{es:"/videos/",en:"/en/videos/",de:"/de/videos/"}
};
export const SECTION_KEYS=Object.keys(SECTIONS) as SectionKey[];
export function sectionFor(locale:SiteLocale,slug:string){return SECTION_KEYS.find(k=>SECTIONS[k][locale].split("/").filter(Boolean).at(-1)===slug)}
export function sectionAlternates(key:SectionKey,locale:SiteLocale){const p=SECTIONS[key];return {canonical:p[locale],languages:{"es-PE":p.es,en:p.en,de:p.de,"x-default":p.es}}}
