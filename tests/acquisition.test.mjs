import test from "node:test";
import assert from "node:assert/strict";
import {captureAcquisition,acquisitionMarker,suggestedChannel} from "../src/lib/acquisition.ts";
test("captures only public landing, language, allowlisted campaign fields and referrer class",()=>{
 const a=captureAcquisition("/en/miraflores/","?utm_source=Google&utm_medium=organic&utm_campaign=enero&gclid=secret","https://www.google.com/search?q=private");
 assert.equal(a.locale,"en");assert.equal(a.landing,"/en/miraflores/");assert.equal(a.referral,"google");
 const m=acquisitionMarker(a);assert.equal(suggestedChannel(m),"google");assert.ok(!m.includes("private")&&!m.includes("secret"));
 assert.equal(captureAcquisition("/admin/","?utm_source=google",""),null);
 assert.equal(captureAcquisition("/de/not-public/","",""),null);
});
test("no referrer evidence means unknown; reject unsafe values without arbitrary URLs",()=>{
 const a=captureAcquisition("/de/","?utm_source=person%40email.com&utm_campaign=person123456789","https://limpiago.lat/en/");
 const m=acquisitionMarker(a);assert.equal(a.locale,"de");assert.equal(a.source,"");assert.equal(a.campaign,"");assert.equal(suggestedChannel(m),"unknown");assert.equal(suggestedChannel("no evidence"),"unknown");
});
