import type {Booking,Provider} from "./admin";
export const normalizeZone=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const booked=(b:Booking)=>["confirmada","en_curso","completada"].includes(b.status);
const start=(b:Booking)=>Date.parse(b.service_date+"T"+b.start_time.slice(0,5)+":00-05:00");
const end=(b:Booking)=>start(b)+b.duration_hours*3600000;
export function suggestStaff(target:Booking,bookings:Booking[],providers:Provider[]){
 return providers.filter(p=>p.active).map(p=>{
 const assigned=bookings.filter(b=>b.id!==target.id&&b.provider_id===p.id&&booked(b));
 const conflict=assigned.some(b=>start(b)<end(target)&&end(b)>start(target));
 const load=assigned.filter(b=>b.service_date===target.service_date).reduce((n,b)=>n+b.duration_hours,0);
 const zoneMatch=(p.zones??"").split(/[,;\n]/).some(z=>normalizeZone(z)===normalizeZone(target.district));
 const languageLevel=target.preferred_language==='es'?p.spanish_level:target.preferred_language==='en'?p.english_level:target.preferred_language==='de'?p.german_level:null;
 return {provider:p,conflict,load,zoneMatch,languageLevel};
 }).filter(x=>!x.conflict).sort((a,b)=>(target.preferred_language?(b.languageLevel??-1)-(a.languageLevel??-1):0)||Number(b.zoneMatch)-Number(a.zoneMatch)||a.load-b.load||a.provider.name.localeCompare(b.provider.name));
}
export function districtSummary(bookings:Booking[],date:string){
 const groups=new Map<string,{district:string;count:number;assigned:number;hours:number;providers:Set<string>}>();
 for(const b of bookings.filter(b=>b.service_date===date&&b.status!=="cancelada")){
 const key=normalizeZone(b.district),g=groups.get(key)??{district:b.district,count:0,assigned:0,hours:0,providers:new Set<string>()};
 g.count++;if(b.provider_id&&booked(b)){g.assigned++;g.hours+=b.duration_hours;g.providers.add(b.provider_id)}groups.set(key,g);
 }return [...groups.values()].sort((a,b)=>b.count-a.count);
}
