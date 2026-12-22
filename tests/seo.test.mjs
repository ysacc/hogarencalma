import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {SERVICES,ZONES,SITE_URL} from "../src/lib/catalog.ts";

test("sitio exportado: ocho URLs de búsqueda distintas, sin admin ni testimonios ficticios",()=>{
 const paths=["/",...SERVICES.map(s=>`/servicios/${s.slug}/`),...ZONES.map(z=>`/zonas/${z.slug}/`),"/privacidad/"];
 assert.equal(paths.length,8);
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
