import {test} from "node:test";
import assert from "node:assert/strict";
import {bookingUrl,bookingMessage,validDate,limaToday,validateBooking} from "../src/lib/booking.ts";
const input={service:"limpieza-mantenimiento",district:"Chorrillos",property:"Casa",size:"2 baños",date:"2026-12-24",slot:"Mañana",products:"Tengo productos y utensilios",name:"Cliente de prueba",notes:"Priorizar cocina & baño"};
test("valida una solicitud y la convierte al número comercial correcto sin confirmarla",()=>{
 assert.equal(validateBooking(input,"2026-12-21"),true);
 const url=new URL(bookingUrl(input));assert.equal(url.hostname,"wa.me");assert.equal(url.pathname,"/51928577224");assert.equal(url.searchParams.get("text"),bookingMessage(input));assert.ok(url.searchParams.get("text").includes("Chorrillos"));assert.ok(url.searchParams.get("text").includes("confirmar disponibilidad"));
});
test("rechaza fecha anterior, imposible, nombre vacío y servicio inválido",()=>{
 assert.equal(validDate("2026-02-30","2026-01-01"),false);assert.equal(validDate("2026-12-20","2026-12-21"),false);assert.equal(validateBooking({...input,name:" "},"2026-12-21"),false);assert.equal(validateBooking({...input,service:"falso"},"2026-12-21"),false);
});
test("fecha local Lima antes de medianoche",()=>assert.equal(limaToday(new Date("2026-12-22T04:59:00Z")),"2026-12-21"));

test("atribución explícita sin inventar canal ni almacenar datos",()=>{
 const m=bookingMessage(input,"Zona: Chorrillos","Google / Maps");
 assert.match(m,/Consulta desde: Zona: Chorrillos/);assert.match(m,/Cómo nos conoció: Google \/ Maps/);
 assert.ok(!bookingMessage(input,"Inicio","Por indicar").includes("Cómo nos conoció"));
 assert.ok(!bookingMessage(input,"Inicio","canal inválido").includes("Cómo nos conoció"));
});
