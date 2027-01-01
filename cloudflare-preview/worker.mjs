// Standalone Worker candidate, not bound to any domain. Preview only by default.
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
const fail=(status,error)=>json(status,{error});
export async function booking(request,env,upstreamFetch=fetch){
 if(request.method!=='POST')return fail(405,'Method not allowed');
 if(!request.headers.get('content-type')?.toLowerCase().includes('application/json'))return fail(415,'Invalid content type');
 if(request.headers.get('origin')!==new URL(request.url).origin)return fail(403,'Invalid origin');
 if(Number(request.headers.get('content-length')||0)>8192)return fail(413,'Request too large');
 const reader=request.body?.getReader(); if(!reader)return fail(400,'Invalid request');
 try {
 const chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return fail(413,'Request too large');}chunks.push(value);}
 // Fail closed in preview, never touch real production Supabase.
 if(env.BOOKING_ENABLED!=='true'||!env.SUPABASE_URL||!env.BOOKING_EDGE_TOKEN||!env.SUPABASE_PUBLISHABLE_KEY)return fail(503,'Service unavailable');
 const ip=request.headers.get('cf-connecting-ip')?.trim();
 if(!ip||ip.length>100)return fail(503,'Service unavailable');
 const url=new URL('/functions/v1/booking-intake',env.SUPABASE_URL);
 if(url.protocol!=='https:')return fail(503,'Service unavailable');
 const payload=new Uint8Array(size);let offset=0;for(const chunk of chunks){payload.set(chunk,offset);offset+=chunk.length;}
 const upstream=await upstreamFetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-booking-token':env.BOOKING_EDGE_TOKEN,'x-booking-client-ip':ip,apikey:env.SUPABASE_PUBLISHABLE_KEY},body:new TextDecoder().decode(payload),redirect:'error',signal:AbortSignal.timeout(15000)});
 if(upstream.status===401||upstream.status===403||upstream.status>=500)return fail(503,'Service unavailable');
 const result=await upstream.json();
 if(upstream.ok&&result.success===true&&typeof result.trackingCode==='string'&&/^LG-[A-F0-9]{12}$/.test(result.trackingCode))return json(200,{success:true,trackingCode:result.trackingCode,idempotent:result.idempotent===true});
 if([400,413,415,429].includes(upstream.status))return fail(upstream.status,upstream.status===429?'Too many requests':'Invalid request');
 return fail(503,'Service unavailable');
 }catch{return fail(503,'Service unavailable');}
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/bookings/'||url.pathname==='/api/bookings')return booking(request,env);
 if(!['GET','HEAD'].includes(request.method))return fail(405,'Method not allowed');
 const response=await env.ASSETS.fetch(request);const headers=new Headers(response.headers);
 headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}};
