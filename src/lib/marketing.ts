import type {Booking} from "./admin";
import {suggestedChannel} from "./acquisition.ts";
export const CHANNELS={google:"Google / Maps",instagram:"Instagram",facebook:"Facebook",whatsapp:"WhatsApp",referral:"Referidos",other:"Otro",unknown:"Sin atribuir"} as const;
export const SEGMENTS={home:"Hogares",airbnb:"Airbnb",business:"Empresas",international:"Residentes extranjeros",general:"General",unknown:"Sin clasificar"} as const;
export const KINDS={campaign:"Campaña",coupon:"Cupón",referral:"Referido"} as const;
export type Channel=keyof typeof CHANNELS;
export type Segment=keyof typeof SEGMENTS;
export type Kind=keyof typeof KINDS;
export type Campaign={id:string;code:string;name:string;kind:Kind;channel:Exclude<Channel,"unknown">;segment:Exclude<Segment,"unknown">;offer:string;starts_on:string;ends_on:string|null;budget:number|null;active:boolean};
export type Attribution={booking_id:string;campaign_id:string|null;channel:Channel;segment:Segment;updated_at:string};
export type MarketingBooking=Booking & {created_at?:string|null;recurring_plan_id?:string|null;tracking_code?:string|null};
export const validCode=(value:string)=>/^[A-Z0-9][A-Z0-9_-]{2,31}$/.test(value);
export function marketingMarker(search:string){
 const q=new URLSearchParams(search),code=(q.get("lg_campaign")||"").trim().toUpperCase();
 return validCode(code)?"LG-CAMP:"+code:"";
}
export function requestedCode(notes:string|null|undefined){
 return (notes||"").match(/(?:^|\|\s*)LG-CAMP:([A-Z0-9][A-Z0-9_-]{2,31})(?=\s*(?:\||$))/)?.[1]||"";
}
export function bookingDay(b:MarketingBooking){
 if(!b.created_at)return "";
 const d=new Date(b.created_at);
 if(!Number.isFinite(d.getTime()))return "";
 return new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Lima",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
}
export function attributionFor(b:MarketingBooking,manual:Attribution[],campaigns:Campaign[]){
 const a=manual.find(v=>v.booking_id===b.id);
 if(a)return {channel:a.channel,segment:a.segment,campaignId:a.campaign_id,verified:true};
 const code=requestedCode(b.notes),day=bookingDay(b);
 const c=campaigns.find(v=>v.code===code&&day&&day>=v.starts_on&&(!v.ends_on||day<=v.ends_on));
 return {channel:c?.channel||suggestedChannel(b.notes),segment:c?.segment||"unknown",campaignId:c?.id||null,verified:false};
}
export function summarize(rows:MarketingBooking[]){
 const confirmed=rows.filter(b=>["confirmada","en_curso","completada"].includes(b.status)).length;
 const completed=rows.filter(b=>b.status==="completada");
 return {leads:rows.length,confirmed,completed:completed.length,rate:rows.length?confirmed/rows.length*100:0,sales:completed.reduce((n,b)=>n+Number(b.price??0),0),margin:completed.reduce((n,b)=>n+Number(b.price??0)-Number(b.provider_cost??0),0)};
}
