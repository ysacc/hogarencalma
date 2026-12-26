import type {Booking} from "./admin";
export type AvailabilityBlock={id:string;provider_id:string;starts_at:string;ends_at:string;reason:string};
const DAY=86400000;
export const scheduledBooking=(b:Booking)=>["confirmada","en_curso","completada"].includes(b.status);
// Calendar dates are local Lima wall times; UTC arithmetic here avoids browser timezone drift.
export function wallTime(value:string){return Date.parse(value.replace(" ","T")+"Z")}
export function addDays(day:string,days:number){return new Date(Date.parse(day+"T00:00:00Z")+days*DAY).toISOString().slice(0,10)}
export function weekStart(day:string){const weekday=new Date(day+"T00:00:00Z").getUTCDay();return addDays(day,-((weekday+6)%7))}
export function bookingInterval(b:Pick<Booking,"service_date"|"start_time"|"duration_hours">){const start=wallTime(b.service_date+"T"+b.start_time);return [start,start+Number(b.duration_hours)*3600000] as const}
export function overlaps(a:number,b:number,c:number,d:number){return a<d&&c<b}
export function blockedForBooking(b:Pick<Booking,"service_date"|"start_time"|"duration_hours">,providerId:string,blocks:AvailabilityBlock[]){const [start,end]=bookingInterval(b);return blocks.some(v=>v.provider_id===providerId&&overlaps(start,end,wallTime(v.starts_at),wallTime(v.ends_at)))}
export function blockOnDay(block:AvailabilityBlock,day:string){const start=wallTime(day+"T00:00:00");return overlaps(start,start+DAY,wallTime(block.starts_at),wallTime(block.ends_at))}
export function bookingOnDay(booking:Booking,day:string){if(!scheduledBooking(booking))return booking.service_date===day;const start=wallTime(day+"T00:00:00"),[a,b]=bookingInterval(booking);return overlaps(start,start+DAY,a,b)}
export function formatDay(day:string,options:Intl.DateTimeFormatOptions={day:"2-digit",month:"2-digit",year:"numeric"}){return new Intl.DateTimeFormat("es-PE",{...options,timeZone:"UTC"}).format(new Date(day+"T12:00:00Z"))}
export function formatWall(value:string){return value.slice(0,10).split("-").reverse().join("/")+" "+value.slice(11,16)}
export function bookingTimeLabel(b:Booking,day:string){if(!scheduledBooking(b))return "Horario por confirmar";const [start,end]=bookingInterval(b),begin=wallTime(day+"T00:00:00"),finish=begin+DAY;const fmt=(n:number)=>new Date(n).toISOString().slice(11,16);return (start<begin?"00:00":fmt(start))+" – "+(end>=finish?"24:00":fmt(end))+(start<begin?" · continúa":"")+(end>finish?" · sigue mañana":"")}
