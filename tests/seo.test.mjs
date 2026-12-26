import { test } from "node:test";
import assert from "node:assert/strict";
const base=process.env.QA_BASE_URL||"http://127.0.0.1:3100";
async function textAt(path){const r=await fetch(base+path);assert.equal(r.status,200,path);return r.text()}
import {GUIDES} from "../src/lib/guides.ts";
import {SERVICES,ZONES,SITE_URL} from "../src/lib/catalog.ts";

test("sitio servido: URLs canónicas distintas, sin admin ni testimonios ficticios",async()=>{
 const paths=["/","/precios/",...SERVICES.map(s=>`/servicios/${s.slug}/`),...ZONES.map(z=>`/zonas/${z.slug}/`),"/guias/",...GUIDES.map(g=>`/guias/${g.slug}/`),"/privacidad/"];
 assert.equal(new Set(paths).size,paths.length);
 const sitemap=await textAt("/sitemap.xml");
 const titles=new Set;
 for(const path of paths){
  const html=await textAt(path);
  assert.ok(sitemap.includes(`<loc>${SITE_URL+path}</loc>`),path);
  assert.ok(html.includes(`rel="canonical" href="${SITE_URL+path}"`),path);
  assert.ok(html.includes("<h1"),path);
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title),path);titles.add(title);
  assert.ok(!html.includes("Sofía Aranda")&&!html.includes("Rosa Mamani")&&!html.includes("184 limpiezas"),path);
 }
 assert.ok(!sitemap.includes("/admin/"));
 const admin=await textAt("/admin/");
 assert.ok(admin.includes("noindex")&&admin.includes("Preparando el panel")&&!admin.includes("Panel interno no habilitado"));
 const home=await textAt("/");
 assert.ok(home.includes("Preparar solicitud")&&home.includes("S/ 90")&&home.includes("wa.me/51928577224"));
 assert.equal((await fetch(base+"/og.png")).status,200);
});

test("guías y zonas conectan la consulta contextual con el WhatsApp comercial",async()=>{
 for(const zone of ZONES){
  const html=await textAt(`/zonas/${zone.slug}/`);
  for(const faq of zone.faqs)assert.ok(html.includes(faq.q),faq.q);
  assert.ok(html.includes("WhatsApp directo"));assert.ok(html.includes("wa.me/51928577224"));
 }
 for(const guide of GUIDES){
  const html=await textAt(`/guias/${guide.slug}/`);
  assert.ok(html.includes(guide.title));assert.ok(html.includes("Preparar solicitud"));
  assert.ok(html.includes("wa.me/51928577224"));
 }
 assert.equal((await textAt("/google54685175e2973614.html")).trim(),"google-site-verification: google54685175e2973614.html");
 const home=await textAt("/");assert.ok(home.split("<body")[0].includes('name="google-site-verification" content="lkPX0M2cu2gDIBdFjoJqv1zsZkECH80KBTzOX6zY3Ig"'));
});
