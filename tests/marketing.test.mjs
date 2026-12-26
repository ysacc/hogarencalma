import test from "node:test";
import assert from "node:assert/strict";
import {marketingMarker,requestedCode,attributionFor,summarize,bookingDay} from "../src/lib/marketing.ts";
const b={id:"1",notes:"Código de seguimiento: LG-1 | LG-CAMP:HOGAR27 | consulta",created_at:"2026-12-27T02:00:00Z",status:"completada",price:100,provider_cost:60};
const c={id:"c",code:"HOGAR27",channel:"google",segment:"home",starts_on:"2026-12-01",ends_on:"2026-12-31"};
test("campaign markers accept only bounded codes",()=>{assert.equal(marketingMarker("?lg_campaign=hogar27"),"LG-CAMP:HOGAR27");assert.equal(marketingMarker("?lg_campaign=bad%7Ccode"),"");assert.equal(requestedCode(b.notes),"HOGAR27")});
test("campaign date uses Lima and manual attribution prevails",()=>{assert.equal(bookingDay(b),"2026-12-26");assert.equal(attributionFor(b,[],[c]).campaignId,"c");assert.equal(attributionFor(b,[],[{...c,ends_on:"2026-12-25"}]).channel,"unknown");assert.equal(attributionFor(b,[{booking_id:"1",channel:"referral",segment:"business",campaign_id:null}],[c]).channel,"referral")});
test("conversion and margin are based on actual booking status",()=>{const s=summarize([b,{...b,id:"2",status:"consulta"},{...b,id:"3",status:"cancelada"}]);assert.equal(s.leads,3);assert.equal(s.confirmed,1);assert.equal(s.sales,100);assert.equal(s.margin,40)});
