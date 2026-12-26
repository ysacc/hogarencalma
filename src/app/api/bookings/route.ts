import { NextResponse } from "next/server";

const fail=(status:number,error:string)=>NextResponse.json({error},{status});
export async function POST(request:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const token=process.env.BOOKING_EDGE_TOKEN;
 if(!url||!token)return fail(503,"Service unavailable");
 try{
  if(!request.headers.get("content-type")?.toLowerCase().includes("application/json"))return fail(415,"Invalid content type");
  const origin=request.headers.get("origin");
  if(origin&&origin!==new URL(request.url).origin&&!["https://limpiago.lat","https://www.limpiago.lat"].includes(origin))return fail(403,"Invalid origin");
  if(Number(request.headers.get("content-length")||0)>8192)return fail(413,"Request too large");
  const reader=request.body?.getReader();
  if(!reader)return fail(400,"Invalid request");
  const chunks:Uint8Array[]=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return fail(413,"Request too large");}chunks.push(value);}
  const ip=(request.headers.get("x-vercel-forwarded-for")||request.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim().slice(0,100);
  const headers:Record<string,string>={"Content-Type":"application/json","x-booking-token":token,"x-booking-client-ip":ip};
  const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(publicKey)headers.apikey=publicKey;
  const upstream=await fetch(new URL("/functions/v1/booking-intake",url),{method:"POST",headers,body:Buffer.concat(chunks).toString("utf8"),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
  if(upstream.status===401||upstream.status===403||upstream.status>=500)return fail(503,"Service unavailable");
  const result=await upstream.json();
  if(upstream.ok&&result.success===true&&typeof result.trackingCode==="string"&&/^LG-[A-F0-9]{12}$/.test(result.trackingCode))return NextResponse.json({success:true,trackingCode:result.trackingCode,idempotent:result.idempotent===true});
  if([400,413,415,429].includes(upstream.status))return fail(upstream.status,upstream.status===429?"Too many requests":"Invalid request");
  return fail(503,"Service unavailable");
 }catch{return fail(503,"Service unavailable");}
}
