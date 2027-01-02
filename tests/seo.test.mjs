import { test } from "node:test";
import assert from "node:assert/strict";
const base=process.env.QA_BASE_URL||"http://127.0.0.1:3100";
async function textAt(path){const r=await fetch(base+path);assert.equal(r.status,200,path);return r.text()}
import {GUIDES} from "../src/lib/guides.ts";
import {SECTIONS,SECTION_KEYS} from "../src/lib/site-navigation.ts";
import {FACEBOOK_URL,SERVICES,ZONES,SITE_URL} from "../src/lib/catalog.ts";

test("sitio servido: URLs canónicas distintas, sin admin ni testimonios ficticios",async()=>{
 const paths=["/","/precios/","/limpieza/departamentos/","/limpieza/airbnb/",...SECTION_KEYS.map(k=>SECTIONS[k].es),...SERVICES.map(s=>`/servicios/${s.slug}/`),...ZONES.map(z=>`/zonas/${z.slug}/`),"/guias/",...GUIDES.map(g=>`/guias/${g.slug}/`),"/privacidad/"];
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
 for(const privatePath of ["/admin/","/staff/","/cliente/","/en/account/","/de/konto/","/evaluar/"]){assert.ok(!sitemap.includes("<loc>"+SITE_URL+privatePath+"</loc>"),privatePath);const html=await textAt(privatePath);assert.ok(html.includes("noindex"),privatePath+" noindex");}
 for(const path of ["/en/","/de/",...["en","de"].flatMap(l=>[...SERVICES,...ZONES].map(t=>"/"+l+"/"+t.slug+"/"))]){const html=await textAt(path);assert.ok(sitemap.includes("<loc>"+SITE_URL+path+"</loc>"),path);assert.ok(html.includes(`rel="canonical" href="${SITE_URL+path}"`),path);assert.ok(html.includes("<h1"),path);}
 const admin=await textAt("/admin/");
 assert.ok(admin.includes("noindex")&&admin.includes("Preparando el panel")&&!admin.includes("Panel interno no habilitado"));
 const home=await textAt("/");
 assert.ok(home.includes("Cotizar mi limpieza"),"Current quote CTA");
 assert.match(home,/<title>Limpieza del hogar en Lima \| LimpiaGo<\/title>/,"Commercial homepage title");
 assert.match(home,/<h1[^>]*>Limpieza del hogar en Lima\./,"Commercial homepage heading");
 const guideIndex=await textAt("/guias/");assert.ok(guideIndex.includes("Consejos para preparar tu visita de limpieza"));assert.match(guideIndex,/<a[^>]*href="\/"[^>]*>limpieza del hogar en Lima/,"Contextual internal link from guides");
 assert.ok(!home.includes("Registrar solicitud"),"No embedded form in homepage");
 assert.ok((await textAt("/cotizar/")).includes("Registrar solicitud"),"Standalone quote form");
 for(const key of SECTION_KEYS){for(const locale of ["es","en","de"]){const path=SECTIONS[key][locale];const html=await textAt(path);assert.ok(sitemap.includes(`<loc>${SITE_URL+path}</loc>`),path);assert.ok(html.includes(`rel="canonical" href="${SITE_URL+path}"`),path);for(const [lang,l] of [["es-PE","es"],["en","en"],["de","de"]])assert.ok(html.includes(`hrefLang="${lang}" href="${SITE_URL+SECTIONS[key][l]}"`)||html.includes(`href="${SITE_URL+SECTIONS[key][l]}" hrefLang="${lang}"`),path+" "+lang);const index=await textAt(locale==="es"?"/":"/"+locale+"/");assert.ok(index.includes(`href="${path}"`),path+" home link");}}
 assert.match(home.replace(/<!--.*?-->/g,""),/S\/\s*90/,"Reference price");
 assert.ok(home.includes("wa.me/51928577224"),"Contact link");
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
  assert.ok(html.includes(guide.title));assert.ok(html.includes("Registrar solicitud"));
  assert.ok(html.includes("wa.me/51928577224"));
 }
 assert.equal((await textAt("/google54685175e2973614.html")).trim(),"google-site-verification: google54685175e2973614.html");
 const home=await textAt("/");assert.ok(home.split("<body")[0].includes('name="google-site-verification" content="lkPX0M2cu2gDIBdFjoJqv1zsZkECH80KBTzOX6zY3Ig"'));
});

test("sitemap alternates link the three languages and localized zone retains correct district",async()=>{
 const sitemap=await textAt("/sitemap.xml");
 const xml=sitemap.match(/<url>\s*<loc>https:\/\/limpiago.lat\/en\/miraflores\/<\/loc>[\s\S]*?<\/url>/)?.[0]||"";
 for(const href of ["/zonas/miraflores/","/en/miraflores/","/de/miraflores/"]){assert.ok(xml.includes(SITE_URL+href),href);}
 for(const locale of ["en","de"]){const html=await textAt("/"+locale+"/miraflores/");assert.match(html,/<option selected="">Miraflores<\/option>/);}
});


test("verified Facebook profile on public footers in all languages",async()=>{
 const pages=[["/","Sigue a LimpiaGo"],["/en/","Follow LimpiaGo"],["/de/","Folgen Sie LimpiaGo"],["/servicios/","Sigue a LimpiaGo"],["/en/services/","Follow LimpiaGo"],["/de/leistungen/","Folgen Sie LimpiaGo"]];
 for(const [path,label] of pages){
  const html=await textAt(path),footer=html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0]||"";
  const anchors=[...footer.matchAll(/<a\b[^>]*class="lg-footer-social"[^>]*>/g)].map(m=>m[0]);
  assert.equal(anchors.length,1,path);
  assert.ok(anchors[0].includes('href="'+FACEBOOK_URL+'"'),path);
  assert.ok(anchors[0].includes('target="_blank"')&&anchors[0].includes('rel="noopener noreferrer"'),path);
  assert.ok(anchors[0].includes('aria-label="'+label),path);
  assert.ok(!footer.includes("instagram.com"),path+" no unverified social");
 }
 const home=await textAt("/");
 assert.ok(home.includes('"sameAs":["'+FACEBOOK_URL+'"]'),"official Organization profile");
 for(const path of ["/admin/","/staff/","/cliente/","/en/account/","/de/konto/","/evaluar/"]){
  const html=await textAt(path);assert.ok(!html.includes('class="lg-footer-social"'),path);
 }
});
