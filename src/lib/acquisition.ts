import {SERVICES,ZONES} from "./catalog.ts";
import {SECTIONS,SECTION_KEYS,type SiteLocale} from "./site-navigation.ts";
import {GUIDES} from "./guides.ts";

const KEY="limpiago-first-touch-v1";
const topics=[...SERVICES,...ZONES].map(t=>t.slug);
const paths=new Set(["/","/en/","/de/","/precios/","/privacidad/","/guias/","/limpieza/departamentos/","/limpieza/airbnb/",...SECTION_KEYS.flatMap(k=>Object.values(SECTIONS[k])),...SERVICES.map(s=>"/servicios/"+s.slug+"/"),...ZONES.map(z=>"/zonas/"+z.slug+"/"),...GUIDES.map(g=>"/guias/"+g.slug+"/"),...["en","de"].flatMap(l=>topics.map(t=>"/"+l+"/"+t+"/"))]);
const normalizePath=(p:string)=>p.endsWith("/")?p:p+"/";
const slug=(v:string|null)=>v&&/^[a-zA-Z][a-zA-Z0-9_-]{0,44}$/.test(v)&&! /\d{7,}/.test(v)?v.toLowerCase():"";
const code=(v:string|null)=>v&&/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/.test(v)&&!/\d{7,}/.test(v)?v.toUpperCase():"";
const refChannel=(value:string)=>{
 try{const u=new URL(value),h=u.hostname.toLowerCase();if(!["http:","https:"].includes(u.protocol))return "unknown";
 if(h==="limpiago.lat"||h==="www.limpiago.lat"||h==="hogarencalma.vercel.app")return "unknown";
 if(/(^|\.)google\.[a-z.]+$/.test(h))return "google";
 if(/(^|\.)instagram\.com$/.test(h))return "instagram";
 if(/(^|\.)facebook\.com$/.test(h)||h==="fb.com")return "facebook";
 if(h==="wa.me"||/(^|\.)whatsapp\.com$/.test(h))return "whatsapp";
 return "other";
 }catch{return "unknown";}
};
export type Acquisition={landing:string;locale:SiteLocale;source:string;medium:string;campaign:string;referral:string;code:string};
export function captureAcquisition(path:string,search:string,referrer:string):Acquisition|null{
 const landing=normalizePath(path);if(!paths.has(landing))return null;
 const q=new URLSearchParams(search),locale=landing.startsWith("/en/")?"en":landing.startsWith("/de/")?"de":"es";
 return {landing,locale,source:slug(q.get("utm_source")),medium:slug(q.get("utm_medium")),campaign:slug(q.get("utm_campaign")),referral:refChannel(referrer),code:code(q.get("lg_campaign"))};
}
export function currentAcquisition():Acquisition|null{
 if(typeof window==="undefined")return null;
 const value=captureAcquisition(window.location.pathname,window.location.search,document.referrer);if(!value)return null;
 try{const saved=sessionStorage.getItem(KEY);if(saved){const s=JSON.parse(saved) as Acquisition;if(paths.has(s.landing)&&["es","en","de"].includes(s.locale))return {...s,source:slug(s.source),medium:slug(s.medium),campaign:slug(s.campaign),code:code(s.code),referral:["google","instagram","facebook","whatsapp","other","unknown"].includes(s.referral)?s.referral:"unknown"};}
 sessionStorage.setItem(KEY,JSON.stringify(value));}catch{}
 return value;
}
export function acquisitionMarker(a:Acquisition|null){
 if(!a)return "";
 return ["LG-ORIG:"+a.landing,"lang="+a.locale,"ref="+a.referral,a.source?"src="+a.source:"",a.medium?"med="+a.medium:"",a.campaign?"cmp="+a.campaign:""].filter(Boolean).join(";");
}
export function suggestedChannel(notes:string|null|undefined){
 const found=(notes||"").match(/(?:^|\|\s*)LG-ORIG:[^|]+/);if(!found)return "unknown";
 const field=(name:string)=>found[0].match(new RegExp("(?:^|;)"+name+"=([a-z0-9_-]+)"))?.[1]||"";
 const s=field("src"),ref=field("ref");
 if(["google","maps","googlemaps","google-maps"].includes(s))return "google";
 if(["instagram","ig"].includes(s))return "instagram";
 if(["facebook","fb"].includes(s))return "facebook";
 if(["whatsapp","wa"].includes(s))return "whatsapp";
 if(["referral","referidos"].includes(s))return "referral";
 if(s)return "other";
 return ["google","instagram","facebook","whatsapp","other"].includes(ref)?ref as "google"|"instagram"|"facebook"|"whatsapp"|"other":"unknown";
}
export function acquisitionContext(){
 const first=currentAcquisition();const direct=typeof window!=="undefined"?code(new URLSearchParams(window.location.search).get("lg_campaign")):"";const campaign=direct||first?.code;return [campaign?"LG-CAMP:"+campaign:"",acquisitionMarker(first)].filter(Boolean).join(" | ");
}
