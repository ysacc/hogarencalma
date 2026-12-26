import type {Booking,Provider} from "./admin";
import {addDays} from "./calendar.ts";
import {normalizePhone} from "./commercial.ts";
import {bookingDay} from "./marketing.ts";
export type InsightBooking=Booking & {created_at?:string|null;recurring_plan_id?:string|null};
const cents=(n:number|null)=>Math.round(Number(n??0)*100);
const sum=(rows:InsightBooking[],field:"price"|"provider_cost"|"paid")=>rows.reduce((n,b)=>n+cents(b[field]),0);
export const ratio=(numerator:number,denominator:number)=>denominator>0?numerator/denominator*100:null;
export function insights(bookings:InsightBooking[],providers:Provider[],today:string,days:number){
 const start=addDays(today,1-days),previousStart=addDays(start,-days),previousEnd=addDays(start,-1);
 const between=(day:string,a:string,z:string)=>day>=a&&day<=z;
 const completed=bookings.filter(b=>b.status==="completada"&&b.service_date<=today);
 const current=completed.filter(b=>between(b.service_date,start,today));
 const previous=completed.filter(b=>between(b.service_date,previousStart,previousEnd));
 const leads=bookings.filter(b=>!b.recurring_plan_id&&between(bookingDay(b),start,today));
 const accepted=leads.filter(b=>["confirmada","en_curso","completada"].includes(b.status));
 const customers=new Map<string,InsightBooking[]>();
 for(const b of completed){const phone=normalizePhone(b.customer_phone);if(phone){const rows=customers.get(phone)??[];rows.push(b);customers.set(phone,rows)}}
 const currentPhones=new Set(current.map(b=>normalizePhone(b.customer_phone)).filter(Boolean));
 const returning=[...currentPhones].filter(p=>customers.get(p)?.some(b=>b.service_date<start)).length;
 const repeat=[...currentPhones].filter(p=>(customers.get(p)?.length??0)>1).length;
 const nextEnd=addDays(today,30);
 const next=bookings.filter(b=>["confirmada","en_curso"].includes(b.status)&&b.service_date>today&&b.service_date<=nextEnd);
 const quoted=bookings.filter(b=>b.status==="cotizada"&&b.price!==null&&b.service_date>today&&b.service_date<=nextEnd);
 const districts=[...new Set(current.map(b=>b.district))].map(name=>{const rows=current.filter(b=>b.district===name),sales=sum(rows,"price"),cost=sum(rows,"provider_cost");return {name,count:rows.length,sales,cost,margin:sales-cost,rate:ratio(sales-cost,sales)}}).sort((a,b)=>b.margin-a.margin);
 const team=providers.map(p=>{const rows=current.filter(b=>b.provider_id===p.id),sales=sum(rows,"price"),cost=sum(rows,"provider_cost");return {id:p.id,name:p.name,count:rows.length,hours:rows.reduce((n,b)=>n+Number(b.duration_hours),0),margin:sales-cost}}).filter(p=>p.count>0).sort((a,b)=>b.hours-a.hours);
 const priorRevenue=sum(previous,"price"),revenue=sum(current,"price"),cost=sum(current,"provider_cost"),scheduledRevenue=sum(next,"price"),scheduledCost=sum(next,"provider_cost"),pipelineRevenue=sum(quoted,"price");
 const daily=Array.from({length:days},(_,i)=>{const day=addDays(start,i),rows=current.filter(b=>b.service_date===day);return {day,count:rows.length,revenue:sum(rows,"price"),margin:sum(rows,"price")-sum(rows,"provider_cost")}});
 return {start,today,previousStart,previousEnd,completed:current.length,revenue,cost,margin:revenue-cost,marginRate:ratio(revenue-cost,revenue),average:current.length?revenue/current.length:null,priorRevenue,change:priorRevenue>0?(revenue-priorRevenue)/priorRevenue*100:null,leads:leads.length,accepted:accepted.length,conversion:ratio(accepted.length,leads.length),clients:currentPhones.size,returning,repeat,retention:ratio(returning,currentPhones.size),unidentified:current.filter(b=>!normalizePhone(b.customer_phone)).length,nextEnd,scheduledCount:next.length,scheduledRevenue,scheduledCost,scheduledMargin:scheduledRevenue-scheduledCost,quotedCount:quoted.length,pipelineRevenue,unpriced:bookings.filter(b=>["consulta","cotizada"].includes(b.status)&&b.service_date>today&&b.service_date<=nextEnd&&b.price===null).length,districts,team,daily,stale:bookings.filter(b=>["consulta","cotizada"].includes(b.status)&&b.service_date<today).length};
}
