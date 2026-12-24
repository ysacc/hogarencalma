import { PHONE, SERVICES, HOURLY_PLANS, type ServiceSlug } from "./catalog.ts";

export const SLOTS = ["Por coordinar","Mañana","Tarde"] as const;
export const PROPERTY_TYPES = ["Por definir","Departamento","Casa","Otro espacio"] as const;
export const PRODUCTS = ["Tengo productos y utensilios","Necesito cotizar insumos","Por definir"] as const;

export interface BookingInput {
  hours?: number; service: ServiceSlug; district: string; property: string; size: string;
  date: string; slot: string; products: string; name: string; notes: string;
}

export function limaToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone:"America/Lima", year:"numeric", month:"2-digit", day:"2-digit" }).format(now);
}
export function validDate(date: string, today: string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today) return false;
  const parsed = new Date(date+"T12:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === date;
}
export function validateBooking(input: BookingInput, today=limaToday()) {
  return (input.hours===undefined || (input.service==="limpieza-mantenimiento" && HOURLY_PLANS.some(p=>p.hours===input.hours))) && SERVICES.some(s=>s.slug===input.service) && input.district.trim().length>1 && input.district.trim().length<=80 &&
    input.name.trim().length>1 && input.name.trim().length<=80 && PROPERTY_TYPES.includes(input.property as typeof PROPERTY_TYPES[number]) &&
    SLOTS.includes(input.slot as typeof SLOTS[number]) && PRODUCTS.includes(input.products as typeof PRODUCTS[number]) &&
    validDate(input.date,today) && input.size.length<=100 && input.notes.length<=400;
}
export const DISCOVERY_SOURCES = ["Por indicar","Google / Maps","Instagram","Facebook","WhatsApp","Recomendación","Otro"] as const;
export function bookingMessage(input: BookingInput, origin?: string, discovery?: string) {
  const service = SERVICES.find(s=>s.slug===input.service);
  if(!service) throw new Error("Servicio no válido");
  return [
    "Hola LimpiaGo, quisiera consultar una visita de limpieza.",
    `Nombre: ${input.name.trim()}`,
    `Servicio: ${service.title}`,
    ...(input.hours ? [`Duración solicitada: ${input.hours} horas`] : []),
    `Distrito / sector: ${input.district.trim()}`,
    `Tipo de vivienda: ${input.property}`,
    `Tamaño / ambientes: ${input.size.trim() || "Por indicar"}`,
    `Fecha preferida: ${input.date}`,
    `Horario preferido: ${input.slot}`,
    `Insumos: ${input.products}`,
    ...(input.notes.trim() ? [`Prioridades: ${input.notes.trim()}`] : []),
    ...(origin ? [`Consulta desde: ${origin}`] : []),
    ...(discovery && discovery !== "Por indicar" && DISCOVERY_SOURCES.includes(discovery as typeof DISCOVERY_SOURCES[number]) ? [`Cómo nos conoció: ${discovery}`] : []),
    "¿Pueden confirmar disponibilidad, alcance y tarifa final?"
  ].join("\n");
}
export function bookingUrl(input: BookingInput, origin?: string, discovery?:string) {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(bookingMessage(input,origin,discovery))}`;
}
export function contactUrl(message="Hola LimpiaGo, quiero consultar un servicio de limpieza.") {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}
