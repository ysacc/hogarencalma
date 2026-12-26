import {addDays,wallTime} from "./calendar.ts";
export type Cadence="weekly"|"fortnightly"|"monthly";
export type RecurringPlan={id:string;source_booking_id:string;anchor_date:string;cadence:Cadence;preferred_provider_id:string|null;start_time:string;duration_hours:number;preferences:string;active:boolean;created_at:string};
export const CADENCES:Record<Cadence,string>={weekly:"Semanal",fortnightly:"Quincenal (cada 14 días)",monthly:"Mensual"};
export function recurringDates(anchor:string,cadence:Cadence,today:string,until:string){
 const dates:string[]=[];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(anchor)||!/^\d{4}-\d{2}-\d{2}$/.test(today)||!/^\d{4}-\d{2}-\d{2}$/.test(until)||until<today||until>addDays(today,90))return dates;
 for(let d=today;d<=until;d=addDays(d,1)){
  if(d<anchor)continue;
  const delta=Math.round((wallTime(d+"T00:00:00")-wallTime(anchor+"T00:00:00"))/86400000);
  if(cadence==="monthly"){
   const [year,month,day]=d.split("-").map(Number);
   const last=new Date(Date.UTC(year,month,0)).getUTCDate();
   if(day===Math.min(Number(anchor.slice(8,10)),last))dates.push(d);
  }else if(delta%(cadence==="weekly"?7:14)===0)dates.push(d);
 }
 return dates;
}
