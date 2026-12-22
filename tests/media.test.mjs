import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
test("la página sirve fotos optimizadas y videos a demanda",()=>{
 const html=readFileSync("out/index.html","utf8");
 for(const file of ["hero.webp","mantenimiento.webp","profunda.webp","recurrente.webp","sala.webp","un-hogar-que-respira.mp4","prepara-tu-visita.mp4"]){
  assert.ok(html.includes("/media/"+file));
  assert.ok(statSync("out/media/"+file).size<550000,file);
 }
 assert.ok(html.includes("fetchPriority") || html.includes("fetchpriority"));
 assert.ok(html.includes('preload="none"'));
 assert.ok(html.includes('aria-pressed="true"'));
 assert.ok(html.includes("Imagen ilustrativa"));
});
