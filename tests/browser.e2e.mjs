import {test,before,after} from "node:test";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
const {chromium}=await import(pathToFileURL(process.env.QA_PLAYWRIGHT_MODULE).href);
const base=process.env.QA_BASE_URL||"http://127.0.0.1:3100";
const tomorrow=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Lima",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(Date.now()+86400000));
const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Lima",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const id="11111111-1111-4111-8111-111111111111",code="LG-ABCDEF123456",email="qa@example.invalid";
const user={id,aud:"authenticated",role:"authenticated",email,email_confirmed_at:"2026-01-01T00:00:00Z",created_at:"2026-01-01T00:00:00Z",app_metadata:{provider:"email",providers:["email"]},user_metadata:{},is_anonymous:false};
const jwt=[{alg:"HS256",typ:"JWT"},{sub:id,aud:"authenticated",role:"authenticated",exp:Math.floor(Date.now()/1000)+3600}].map(v=>Buffer.from(JSON.stringify(v)).toString("base64url")).join(".")+".cWE";
const session={access_token:jwt,refresh_token:"qa-refresh-token",expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,token_type:"bearer",user};
const booking={id,customer_name:"Cliente QA",customer_phone:"+12025550100",district:"Miraflores",address_note:null,service:"Mantenimiento",service_date:tomorrow,start_time:"09:00:00",duration_hours:4,status:"consulta",provider_id:null,price:null,provider_cost:null,paid:0,notes:null,preferred_language:"es",updated_at:new Date().toISOString(),created_at:new Date().toISOString(),tracking_code:code};
let browser;
before(async()=>{browser=await chromium.launch({headless:true})});
after(async()=>{await browser?.close()});
async function withPage(opts,run){
 const context=await browser.newContext({viewport:opts.viewport||{width:1280,height:900},timezoneId:"America/Lima",serviceWorkers:"block"});
 const page=await context.newPage(),errors=[],calls=[],unexpected=[];let clockStarted=false;
 page.setDefaultTimeout(10000);page.on("pageerror",e=>errors.push(e.message));
 const fulfill=(route,data,status=200)=>route.fulfill({status,contentType:"application/json",headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"GET,POST,PATCH,DELETE,OPTIONS"},body:JSON.stringify(data)});
 await context.route("**/*",async route=>{
  const req=route.request(),u=new URL(req.url()),path=u.pathname;
  if(req.method()==="OPTIONS")return route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"GET,POST,PATCH,DELETE,OPTIONS"}});
  if(u.origin===base&&path.replace(/\/$/,"")==="/api/bookings"){calls.push({path:"booking",body:req.postDataJSON()});return fulfill(route,opts.failQuote?{error:"Service unavailable"}:{success:true,trackingCode:code},opts.failQuote?503:200)}
  if(u.origin===base)return route.continue();
  if(u.hostname!=="example.invalid")return route.abort();
  const body=req.postData()?req.postDataJSON():null;calls.push({path,body});
  if(path==="/auth/v1/token")return fulfill(route,session);
  if(path==="/auth/v1/user")return fulfill(route,user);
  if(path==="/auth/v1/logout"||path==="/auth/v1/recover")return fulfill(route,{});
  if(path.endsWith("/hogar_members"))return fulfill(route,opts.role?[{role:opts.role}]:[]);
  if(path.endsWith("/hogar_bookings"))return fulfill(route,[booking]);
  if(path.endsWith("/hogar_admin_members"))return fulfill(route,[{email,role:"admin",active:true,self:true}]);
  if(path.endsWith("/hogar_business_settings"))return fulfill(route,{id:1,business_name:"LimpiaGo",tax_id:"",contact_email:"",contact_phone:"",updated_at:new Date().toISOString()});
  if(path.endsWith("/hogar_customer_dashboard"))return fulfill(route,[{...booking,customer_name:undefined,customer_phone:undefined,notes:undefined,status:"confirmada",price:90,paid:30}]);
  if(path.endsWith("/hogar_staff_dashboard"))return fulfill(route,{name:"Colaborador QA",services:[{id,district:"Miraflores",service:"Mantenimiento",date:today,time:"09:00:00",duration:4,status:clockStarted?"en_curso":"confirmada",started_at:clockStarted?new Date().toISOString():null,ended_at:null,hours:null,agreed_cost:60}],reputation:{count:0,average:null,quality:null,punctuality:null,detail:null,courtesy:null,care:null}});
  if(path.endsWith("/hogar_staff_clock_action")){clockStarted=true;return fulfill(route,true)}
  if(path.endsWith("/hogar_submit_review_v2"))return fulfill(route,true);
  if(path.startsWith("/rest/v1/")&&req.method()==="GET")return fulfill(route,[]);
  unexpected.push(req.method()+" "+path);return fulfill(route,{message:"Unexpected QA request"},400);
 });
 try{await run(page,calls);assert.deepEqual(errors,[],"Uncaught browser errors");assert.deepEqual(unexpected,[],"Unexpected mock requests")}finally{await context.close()}
}
async function visible(locator){await locator.waitFor({state:"visible",timeout:10000})}
async function login(page,path,submit){
 await page.goto(base+path);
 const form=page.locator('form').filter({has:page.locator('input[name="password"]')});
 await visible(form.locator('input[name="email"]'));await form.locator('input[name="email"]').fill(email);await form.locator('input[name="password"]').fill("QA-only-password-123");await form.getByRole("button",{name:submit,exact:true}).click();
}
async function noOverflow(page,label){const dimensions=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(dimensions.scroll<=dimensions.width+2,label+" "+JSON.stringify(dimensions))}
for(const [locale,path,submit] of [["es","/","Registrar solicitud"],["en","/en/","Register request"],["de","/de/","Anfrage registrieren"]]){
 test("Quote "+locale+" validates, submits campaign and shows tracking code",()=>withPage({viewport:{width:390,height:844}},async(page,calls)=>{
  await page.goto(base+path+"?lg_campaign=QA2027"+(locale==="es"?"#cotizador":"#quote"));await page.waitForURL(url=>url.pathname===(locale==="es"?"/cotizar/":locale==="en"?"/en/quote/":"/de/angebot/"));const form=page.locator(locale==="es"?"#reservar form":"#quote form");await visible(form);await form.locator('select').first().waitFor();if(locale==="es")await form.getByLabel("Distrito",{exact:true}).selectOption("Miraflores");
  await form.locator('input[type=date]').fill(tomorrow);await form.locator('input[autocomplete="given-name"],input[autocomplete="name"]').fill("Cliente QA");await form.locator('input[type=tel]').fill("123");await form.locator('input[type=checkbox]').check();await form.getByRole("button",{name:submit,exact:true}).click();await visible(form.getByRole("alert"));assert.equal(calls.filter(c=>c.path==="booking").length,0);
  await form.locator('input[type=tel]').fill("+12025550100");await form.getByRole("button",{name:submit,exact:true}).click();await visible(form.getByText(code,{exact:false}));const posts=calls.filter(c=>c.path==="booking");assert.equal(posts.length,1);assert.equal(posts[0].body.preferred_language,locale);assert.equal(posts[0].body.consent,true);assert.match(posts[0].body.notes,/LG-CAMP:QA2027/);assert.match(await form.locator('a[href*="wa.me"]').getAttribute("href"),/LG-ABCDEF123456/);await noOverflow(page,locale);
 }));
}
test("Quote API outage exposes fallback without pretending registration",()=>withPage({failQuote:true},async(page,calls)=>{
 await page.goto(base+"/cotizar/");const form=page.locator("#reservar form");await form.getByLabel("Distrito",{exact:true}).selectOption("Miraflores");await form.locator('input[type=date]').fill(tomorrow);await form.locator('input[type=tel]').fill("+12025550100");await form.locator('input[autocomplete="given-name"]').fill("Cliente QA");await form.locator('input[type=checkbox]').check();await form.getByRole("button",{name:"Registrar solicitud"}).click();await visible(form.getByRole("alert"));await visible(form.getByRole("link",{name:/sin confirmación/}));assert.equal(await form.getByText(code).count(),0);
}));
for(const width of [360,768,1440])test("Public responsive "+width,()=>withPage({viewport:{width,height:900}},async page=>{for(const path of ["/","/en/","/de/","/cliente/","/staff/","/admin/"]){await page.goto(base+path);await page.locator("h1").first().waitFor();await page.evaluate(()=>document.fonts.ready);await noOverflow(page,path+" at "+width)}}));
test("Admin unauthorized account does not see CRM",()=>withPage({},async page=>{await login(page,"/admin/","Ingresar");await visible(page.getByRole("heading",{name:"Acceso no autorizado"}));assert.equal(await page.locator("#lg-admin-nav").count(),0)}));
test("Coordinator can search bookings but not access security module",()=>withPage({role:"coordinador"},async page=>{await login(page,"/admin/","Ingresar");const nav=page.locator("#lg-admin-nav");await visible(nav);assert.equal(await nav.getByRole("button",{name:"Gestión y seguridad"}).count(),0);assert.equal(await nav.getByRole("button",{name:"Videos web"}).count(),0);await nav.getByRole("button",{name:"Operación",exact:true}).click();await nav.getByRole("button",{name:"Reservas",exact:true}).click();const search=page.getByPlaceholder(/Cliente, teléfono/);await visible(page.getByText("Cliente QA",{exact:true}));await search.fill("no-match");await visible(page.getByRole("heading",{name:"Sin resultados"}));await search.fill("Cliente QA");await visible(page.getByText("Cliente QA",{exact:true}))}));
test("Admin all modules navigation and responsive menu",()=>withPage({role:"admin",viewport:{width:390,height:844}},async page=>{await login(page,"/admin/","Ingresar");const nav=page.locator("#lg-admin-nav");const menu=page.locator(".lg-mobile-menu");await visible(menu);const groups=[["Resumen",["Inteligencia"]],["Comercial",["CRM comercial","Seguimiento","Marketing","Videos web","Clientes"]],["Operación",["Reservas","Personal y aliados","Operaciones","Recurrentes","Calidad"]],["Recursos",["Inventario","Proveedores y compras","Finanzas"]],["Administración",["Gestión y seguridad"]]];for(const [group,labels] of groups){for(const label of labels){await menu.click();await nav.getByRole("button",{name:group,exact:true}).click();if(labels.length>1)await nav.getByRole("button",{name:label,exact:true}).click();await menu.waitFor({state:"visible"});assert.ok((await menu.innerText()).includes(label),label);assert.equal(await menu.getAttribute("aria-expanded"),"false");await noOverflow(page,label);if(label==="Personal y aliados"){for(const sub of ["Accesos","Asistencia","Pagos","Equipo"]){const btn=page.getByRole("group",{name:"Gestión de personal"}).getByRole("button",{name:sub,exact:true});await btn.click();assert.equal(await btn.getAttribute("aria-pressed"),"true");await noOverflow(page,sub)}}if(label==="Calidad"){await page.getByRole("button",{name:"Incidencias",exact:true}).click();await visible(page.getByRole("heading",{name:/Incidencias y acciones correctivas/}));await page.getByRole("button",{name:"Evaluaciones",exact:true}).click()}}}await visible(page.getByRole("heading",{name:/Usuarios internos/}))}));
test("Customer login, linked service and sign out",()=>withPage({},async page=>{await login(page,"/cliente/","Continuar");await visible(page.getByRole("heading",{name:"Mis servicios"}));await visible(page.getByText(/LG-ABCDEF123456/));await visible(page.getByText("Saldo pendiente"));await page.getByRole("button",{name:"Salir",exact:true}).click();await visible(page.locator('input[name="email"]'))}));
test("Staff attendance confirmation cancel and accept",()=>withPage({},async(page,calls)=>{await login(page,"/staff/","Ingresar");await visible(page.getByRole("heading",{name:"Hola, Colaborador QA"}));await page.getByRole("button",{name:"Registrar inicio",exact:true}).click();const dialog=page.getByRole("alertdialog");await visible(dialog);await dialog.getByRole("button",{name:"Cancelar"}).click();assert.equal(calls.filter(c=>c.path.endsWith("hogar_staff_clock_action")).length,0);await page.getByRole("button",{name:"Registrar inicio",exact:true}).click();await dialog.getByRole("button",{name:"Marcar inicio"}).click();await visible(page.getByRole("button",{name:"Registrar fin",exact:true}));assert.equal(calls.filter(c=>c.path.endsWith("hogar_staff_clock_action")).length,1)}));
test("Review token validation and NPS submission in German",()=>withPage({},async(page,calls)=>{await page.goto(base+"/evaluar/");await visible(page.getByRole("heading",{name:"Enlace de evaluación requerido"}));await page.goto(base+"/evaluar/#token="+id+"&lang=de");await page.reload();const form=page.locator(".review-form");await visible(form);const submit=form.getByRole("button",{name:"Bewertung senden"});assert.equal(await submit.isDisabled(),true);for(const group of await form.locator(".review-stars").all())await group.getByRole("button").last().click();await form.locator(".lg-nps-scale").getByRole("button",{name:"9",exact:true}).click();await form.locator("select").selectOption("yes");await submit.click();await visible(page.getByRole("heading",{name:"Vielen Dank für Ihre Rückmeldung!"}));assert.equal(calls.find(c=>c.path.endsWith("hogar_submit_review_v2")).body.p_nps,9)}));

test("Mobile navigation is localized and account links are reachable",()=>withPage({viewport:{width:360,height:800}},async page=>{for(const [path,open,account] of [["/","Abrir menú","Mi cuenta"],["/en/","Open menu","My account"],["/de/","Menü öffnen","Mein Konto"]]){await page.goto(base+path);const button=page.getByRole("button",{name:open,exact:true});await visible(button);await button.click();const menu=page.locator("#mobile-site-menu");await visible(menu.getByRole("link",{name:account,exact:true}));await visible(menu.getByRole("link",{name:"EN",exact:true}));await noOverflow(page,path);await page.keyboard.press("Escape");assert.equal(await menu.count(),0)}}));
test("Private portals do not display public marketing bars or footer",()=>withPage({viewport:{width:390,height:844}},async page=>{for(const path of ["/admin/","/staff/","/cliente/","/en/account/","/de/konto/","/evaluar/"]){await page.goto(base+path);await page.locator("h1,h2").first().waitFor();assert.equal(await page.locator(".floating-wa,.lg-mobile-booking,.footer").count(),0,path)}}));

test("Compact home pages link to independent sections and have no embedded forms or videos",()=>withPage({viewport:{width:390,height:844}},async page=>{for(const [path,quote,sections] of [["/","/cotizar/",["/servicios/","/zonas/","/como-funciona/","/videos/","/guias/"]],["/en/","/en/quote/",["/en/services/","/en/districts/","/en/how-it-works/","/en/videos/"]],["/de/","/de/angebot/",["/de/leistungen/","/de/stadtteile/","/de/ablauf/","/de/videos/"]]]){await page.goto(base+path);await visible(page.locator(".lg-short-home h1"));await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator("main form,main video").count(),0,path);const height=await page.evaluate(()=>document.documentElement.scrollHeight);assert.ok(height<=2*844,path+" scroll height "+height);console.log("QA compact home "+path+" height="+height+" viewport=844");await visible(page.locator(".lg-home-hero a[href='"+quote+"']").first());for(const dest of sections){const link=page.locator(".lg-home-directory a[href='"+dest+"']");await visible(link);await link.click();await page.waitForURL(base+dest);await visible(page.locator("main h1").first());await noOverflow(page,dest);await page.goto(base+path)}await page.locator(".lg-home-hero a[href='"+quote+"']").first().click();await page.waitForURL(base+quote);await visible(page.locator("main form"));await noOverflow(page,quote)}}));
test("Spanish standalone quote keeps optional estimation and extras interactive",()=>withPage({viewport:{width:390,height:844}},async page=>{await page.goto(base+"/cotizar/");const option=page.getByText("Calcular duración según mi vivienda (opcional)",{exact:true});await option.click();const estimator=page.locator("#cotizador");await visible(estimator.getByRole("button",{name:"Casa"}));await estimator.getByRole("button",{name:"Casa"}).click();await estimator.getByRole("link",{name:/Continuar con mi solicitud/}).click();await visible(page.locator("#reservar form"));await noOverflow(page,"quote estimate");await page.getByText("Personalizar tareas adicionales (opcional)",{exact:true}).click();await page.getByRole("button",{name:"Interior de horno"}).click();await page.getByRole("link",{name:/Personalizar mi cotización/}).click();assert.match(await page.locator("#reservar textarea").inputValue(),/Interior de horno/)}));

test("First-touch UTM and landing survive navigation without submitting private browsing data",()=>withPage({viewport:{width:390,height:844}},async(page,calls)=>{
 await page.goto(base+"/en/?utm_source=google&utm_medium=organic&utm_campaign=enero&gclid=secret");
 await page.waitForFunction(()=>Boolean(sessionStorage.getItem("limpiago-first-touch-v1")));
 await page.locator(".lg-home-hero a[href='/en/quote/']").first().click();
 await page.waitForURL(base+"/en/quote/");
 const form=page.locator("#quote form");
 await visible(form);assert.equal(calls.length,0);
 await form.locator('input[type=date]').fill(tomorrow);
 await form.locator('input[autocomplete="name"]').fill("Cliente QA");
 await form.locator('input[type=tel]').fill("+12025550100");
 await form.locator('input[type=checkbox]').check();
 await form.getByRole("button",{name:"Register request",exact:true}).click();
 await visible(form.getByText(code,{exact:false}));
 const body=calls.find(c=>c.path==="booking").body;
 assert.match(body.notes,/LG-ORIG:\/en\/;lang=en;ref=unknown;src=google;med=organic;cmp=enero/);
 assert.ok(!body.notes.includes("secret"));
}));

test("Official Facebook link is visible and opens separately on public localized pages",()=>withPage({viewport:{width:390,height:844}},async(page,calls)=>{
 const url="https://www.facebook.com/profile.php?id=61598318040680";
 await page.context().route("https://www.facebook.com/**",route=>route.fulfill({contentType:"text/html",body:"<h1>Facebook destination QA only</h1>"}));
 for(const [path,label] of [["/","Sigue a LimpiaGo en Facebook"],["/en/","Follow LimpiaGo on Facebook"],["/de/","Folgen Sie LimpiaGo auf Facebook"],["/servicios/","Sigue a LimpiaGo en Facebook"]]){
  await page.goto(base+path);
  const link=page.getByRole("link",{name:new RegExp(label)});
  await visible(link);
  assert.equal(await link.getAttribute("href"),url,path);
  const box=await link.boundingBox();assert.ok(box&&box.height>=44,path+" touch target");
  await noOverflow(page,path);
  const opening=page.waitForEvent("popup");
  await link.click();
  const popup=await opening;
  await popup.waitForURL(url);
  await popup.close();
  assert.equal(page.url(),base+path,path+" retains site");
 }
 assert.equal(calls.length,0,"social links don't trigger bookings");
}));
