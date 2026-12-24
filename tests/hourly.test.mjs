import {test} from "node:test";
import assert from "node:assert/strict";
import {validateBooking,bookingMessage} from "../src/lib/booking.ts";
import {HOURLY_PLANS} from "../src/lib/catalog.ts";
const input={service:"limpieza-mantenimiento",district:"Ate",property:"Casa",size:"",date:"2027-01-05",slot:"Mañana",products:"Por definir",name:"Cliente",notes:""};
test("accepts every supported hourly plan and includes duration in WhatsApp",()=>{for(const p of HOURLY_PLANS){const data={...input,hours:p.hours};assert.equal(validateBooking(data,"2026-12-24"),true);assert.match(bookingMessage(data),new RegExp("Duración solicitada: "+p.hours+" horas"));}});
test("rejects unsupported hours and incompatible services",()=>{assert.equal(validateBooking({...input,hours:9},"2026-12-24"),false);assert.equal(validateBooking({...input,service:"limpieza-profunda",hours:5},"2026-12-24"),false);});
