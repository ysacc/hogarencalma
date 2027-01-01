import {test} from 'node:test';import assert from 'node:assert/strict';import worker,{booking} from '../cloudflare-preview/worker.mjs';
const req=(body='{}',headers={})=>new Request('https://qa.invalid/api/bookings/',{method:'POST',headers:{'content-type':'application/json',origin:'https://qa.invalid','cf-connecting-ip':'192.0.2.1',...headers},body});
const env={BOOKING_ENABLED:'true',SUPABASE_URL:'https://example.invalid',BOOKING_EDGE_TOKEN:'test-token',SUPABASE_PUBLISHABLE_KEY:'test-key'};
const noFetch=()=>{throw new Error('Must not call upstream')};
test('preview has no upstream access',async()=>assert.equal((await booking(req(),{},noFetch)).status,503));
test('origin rejects before upstream',async()=>assert.equal((await booking(req('{}',{origin:'https://evil.invalid'}),env,noFetch)).status,403));
test('size limit',async()=>assert.equal((await booking(req('x'.repeat(8193)),env,noFetch)).status,413));
test('content type',async()=>assert.equal((await booking(req('{}',{'content-type':'text/plain'}),env,noFetch)).status,415));
test('trusted platform IP, not spoofed forwarded header, and success contract',async()=>{
 const r=await booking(req('{}',{'x-forwarded-for':'1.2.3.4'}),env,async(u,o)=>{
 assert.equal(u.href,'https://example.invalid/functions/v1/booking-intake');assert.equal(o.headers['x-booking-client-ip'],'192.0.2.1');assert.equal(o.body,'{}');
 return Response.json({success:true,trackingCode:'LG-ABCDEF123456',idempotent:false,privateField:'never return'});
 });assert.deepEqual(await r.json(),{success:true,trackingCode:'LG-ABCDEF123456',idempotent:false});
});
test('upstream errors fail closed',async()=>assert.equal((await booking(req(),env,async()=>Response.json({private:'ignored'},{status:500}))).status,503));
test('static responses are noindex',async()=>{const r=await worker.fetch(new Request('https://qa.invalid/en/'),{ASSETS:{fetch:async()=>new Response('ok')}});assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');});
