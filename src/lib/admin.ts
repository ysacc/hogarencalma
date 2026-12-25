export const STATUSES = {consulta:"Consulta",cotizada:"Cotizada",confirmada:"Confirmada",en_curso:"En curso",completada:"Completada",cancelada:"Cancelada"} as const;
export type Status=keyof typeof STATUSES;
export type Provider={id:string;name:string;phone:string|null;zones:string|null;active:boolean;spanish_level?:number|null;english_level?:number|null;german_level?:number|null;notes:string|null};
export type Booking={id:string;preferred_language?:string|null;customer_name:string;customer_phone:string;district:string;address_note:string|null;service:string;service_date:string;start_time:string;duration_hours:number;status:Status;provider_id:string|null;price:number|null;provider_cost:number|null;paid:number;notes:string|null;updated_at:string};
export const money=(amount:number)=>new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"}).format(amount);
export function stats(rows:Booking[]){
 const active=rows.filter(r=>r.status!=="cancelada");
 const completed=active.filter(r=>r.status==="completada");
 return {pending:active.filter(r=>["consulta","cotizada"].includes(r.status)).length,
 scheduled:active.filter(r=>["confirmada","en_curso"].includes(r.status)).length,
 collected:active.reduce((n,r)=>n+Number(r.paid),0),
 outstanding:active.filter(r=>["confirmada","en_curso","completada"].includes(r.status)).reduce((n,r)=>n+Math.max(0,Number(r.price??0)-Number(r.paid)),0),
 margin:completed.reduce((n,r)=>n+Number(r.price??0)-Number(r.provider_cost??0),0)};
}
export function dbMessage(code?:string){return code==="23P01"?"El personal ya tiene una reserva que coincide con ese horario.":code==="23514"?"Comprueba los importes, el horario, el estado y la asignación.":code==="42501"?"No tienes permiso para esta operación.": "No se pudo guardar o consultar. Vuelve a intentarlo."}
