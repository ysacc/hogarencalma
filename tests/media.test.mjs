import {test} from "node:test";
import assert from "node:assert/strict";
import {statSync} from "node:fs";
const base=process.env.QA_BASE_URL||"http://127.0.0.1:3100";
async function htmlAt(path){const r=await fetch(base+path);assert.equal(r.status,200,path);return r.text()}
test("la página sirve fotos optimizadas y videos a demanda",async()=>{
 const home=await htmlAt("/");const services=await htmlAt("/servicios/");const videos=await htmlAt("/videos/");const quote=await htmlAt("/cotizar/");const html=home+services+videos+quote;
 assert.ok(!home.includes("<video"),"No video blocks on home");
 assert.ok(videos.includes("preload=\"none\""));
 for(const file of ["hero.webp","mantenimiento.webp","profunda.webp","recurrente.webp","sala.webp","un-hogar-que-respira.mp4","prepara-tu-visita.mp4"]){
  assert.ok(html.includes("/media/"+file));
  assert.ok(statSync("public/media/"+file).size<550000,file);
 }
 assert.ok(html.includes("fetchPriority") || html.includes("fetchpriority"));
 assert.ok(html.includes('preload="none"'));
 assert.ok(quote.includes('aria-pressed="true"'));
 assert.ok(html.includes("Imagen ilustrativa"));
});
