import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {GUIDES} from "../src/lib/guides.ts";
import {SERVICES,ZONES,SITE_URL} from "../src/lib/catalog.ts";

test("sitio exportado: catorce URLs de búsqueda distintas, sin admin ni testimonios ficticios",()=>{
 const paths=["/","/precios/",...SERVICES.map(s=>`/servicios/${s.slug}/`),...ZONES.map(z=>`/zonas/${z.slug}/`),"/guias/",...GUIDES.map(g=>`/guias/${g.slug}/`),"/privacidad/"];
 assert.equal(paths.length,14);
 const sitemap=readFileSync("out/sitemap.xml","utf8");
 const titles=new Set;
 for(const path of paths){
  const file=`out${path}index.html`;
  assert.ok(existsSync(file),file);const html=readFileSync(file,"utf8");
  assert.ok(sitemap.includes(`<loc>${SITE_URL+path}</loc>`),path);
  assert.ok(html.includes(`rel="canonical" href="${SITE_URL+path}"`),path);
  assert.ok(html.includes("<h1"),path);
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title),path);titles.add(title);
  assert.ok(!html.includes("Sofía Aranda")&&!html.includes("Rosa Mamani")&&!html.includes("184 limpiezas"),path);
 }
 assert.ok(!sitemap.includes("/admin/"));
 const admin=readFileSync("out/admin/index.html","utf8");
 assert.ok(admin.includes("noindex")&&admin.includes("Preparando el panel")&&!admin.includes("Panel interno no habilitado"));
 const home=readFileSync("out/index.html","utf8");
 assert.ok(home.includes("Preparar solicitud")&&home.includes("S/ 90")&&home.includes("wa.me/51928577224"));
 assert.ok(existsSync("out/og.png"));
});

test("guías y zonas conectan la consulta contextual con el WhatsApp comercial",()=>{
 for(const zone of ZONES){
  const html=readFileSync(`out/zonas/${zone.slug}/index.html`,"utf8");
  for(const faq of zone.faqs)assert.ok(html.includes(faq.q),faq.q);
  assert.ok(html.includes("WhatsApp directo"));assert.ok(html.includes("wa.me/51928577224"));
 }
 for(const guide of GUIDES){
  const html=readFileSync(`out/guias/${guide.slug}/index.html`,"utf8");
  assert.ok(html.includes(guide.title));assert.ok(html.includes("Preparar solicitud"));
  assert.ok(html.includes("wa.me/51928577224"));
 }
 assert.equal(readFileSync("out/google54685175e2973614.html","utf8"),"google-site-verification: google54685175e2973614.html");
 const home=readFileSync("out/index.html","utf8");assert.ok(home.split("<body")[0].includes('name="google-site-verification" content="lkPX0M2cu2gDIBdFjoJqv1zsZkECH80KBTzOX6zY3Ig"'));
});
