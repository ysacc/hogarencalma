import test from "node:test";
import assert from "node:assert/strict";
import {buildQueue,normalizePhone,messageFor} from "../src/lib/commercial.ts";
const today="2026-12-26",now=Date.parse("2026-12-26T18:00:00Z");
const booking={id:"a",customer_name:"QA",customer_phone:"999 111 222",district:"Miraflores",service:"Mantenimiento",service_date:"2026-12-27",start_time:"09:00:00",status:"confirmada",updated_at:"2026-12-20T12:00:00Z",preferred_language:"en"};
const preference={phone:"51999111222",marketing_allowed:true,contact_blocked:false,consent_reference:"QA",updated_at:"2026-12-20"};
test("normalizes Peruvian numbers and prepares translated reminders",()=>{assert.equal(normalizePhone(booking.customer_phone),preference.phone);const q=buildQueue([booking],[],[],today,now);assert.equal(q.length,1);assert.equal(q[0].purpose,"reminder");assert.match(messageFor(q[0]),/confirmed LimpiaGo cleaning/)});
test("marketing requires consent and no future booking",()=>{const old={...booking,status:"completada",service_date:"2026-10-01"};assert.equal(buildQueue([old],[],[],today,now).length,0);assert.equal(buildQueue([old],[preference],[],today,now)[0].purpose,"reactivation");assert.equal(buildQueue([old,{...booking,id:"b"}],[preference],[],today,now).some(x=>x.purpose==="reactivation"),false)});
test("blocked phone and recent contact suppress suggestions",()=>{assert.equal(buildQueue([booking],[{...preference,marketing_allowed:false,contact_blocked:true}],[],today,now).length,0);const event={booking_id:"a",phone:preference.phone,purpose:"reminder",outcome:"sent",created_at:"2026-12-25T12:00:00Z"};assert.equal(buildQueue([booking],[],[event],today,now).length,0)});
