"use client";
import {useEffect,useState} from "react";
import {createClient,type SupabaseClient} from "@supabase/supabase-js";
import {Play, RefreshCw, Video} from "lucide-react";
import {PUBLIC_VIDEO_LIMIT,SIGNED_SECONDS,VIDEO_BUCKET,type VideoLocale,type WebsiteVideo} from "@/lib/website-videos";

const copy={
 es:{label:"VIDEOS · LIMPIAGO",heading:"Conoce LimpiaGo en acción",intro:"Descubre cómo preparamos cada visita y cómo disfrutar más de tu hogar.",play:"Reproducir",loading:"Preparando video…",unavailable:"El video no está disponible. Vuelve a intentarlo.",retry:"Reintentar",transcript:"Leer transcripción",unsupported:"Tu navegador no admite video.",open:"Abrir video"},
 en:{label:"VIDEOS · LIMPIAGO",heading:"See LimpiaGo in action",intro:"Discover how we prepare each visit and help you enjoy your home.",play:"Play",loading:"Loading video…",unavailable:"Video unavailable. Please try again.",retry:"Try again",transcript:"Read transcript",unsupported:"Your browser does not support video.",open:"Open video"},
 de:{label:"VIDEOS · LIMPIAGO",heading:"LimpiaGo in Aktion",intro:"Erfahren Sie, wie wir jeden Besuch vorbereiten und Ihnen mehr Zeit für Ihr Zuhause ermöglichen.",play:"Abspielen",loading:"Video wird geladen…",unavailable:"Video nicht verfügbar. Bitte erneut versuchen.",retry:"Erneut versuchen",transcript:"Transkript lesen",unsupported:"Ihr Browser unterstützt keine Videos.",open:"Video öffnen"}
} as const;
type PublicVideo=Pick<WebsiteVideo,"id"|"locale"|"title"|"description"|"transcript"|"video_path"|"poster_path">;
let client:SupabaseClient|null=null;
function getClient(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 return url&&key?(client??=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"limpiago-public-video"}})):null;
}
function VideoCard({row,client,locale}:{row:PublicVideo;client:SupabaseClient;locale:VideoLocale}){
 const [poster,setPoster]=useState<string>("/media/sala.webp"),[source,setSource]=useState<string|null>(null),[status,setStatus]=useState<"ready"|"loading"|"error">("ready");
 const t=copy[locale];
 useEffect(()=>{if(!row.poster_path)return;let active=true;void client.storage.from(VIDEO_BUCKET).createSignedUrl(row.poster_path,SIGNED_SECONDS).then(({data})=>{if(active&&data?.signedUrl)setPoster(data.signedUrl)},()=>{});return()=>{active=false}},[client,row.poster_path]);
 async function play(){if(status==="loading")return;setStatus("loading");setSource(null);try{const {data,error}=await client.storage.from(VIDEO_BUCKET).createSignedUrl(row.video_path,SIGNED_SECONDS);if(error||!data?.signedUrl)throw Error();setSource(data.signedUrl);setStatus("ready")}catch{setStatus("error")}}
 return <article className="media-card lg-published-video"><div className="media-frame">
 {source&&status!=="error"?<video controls playsInline autoPlay preload="metadata" poster={poster} aria-label={row.title} onError={()=>{setStatus("error");setSource(null)}}><source src={source} type="video/mp4"/>{t.unsupported} <a href={source}>{t.open}</a></video>:<div className="lg-video-placeholder"><img src={poster} alt="" loading="lazy" width={720} height={405} onError={()=>setPoster("/media/sala.webp")}/><button type="button" className="button primary lg-video-play" aria-label={(status==="error"?t.retry:t.play)+" "+row.title} disabled={status==="loading"} onClick={()=>void play()}>{status==="error"?<RefreshCw size={20}/>:<Play size={20} fill="currentColor"/>}{status==="loading"?t.loading:status==="error"?t.retry:t.play}</button></div>}
 </div><div className="media-copy"><h3>{row.title}</h3><p>{row.description}</p>{status==="error"&&<p className="form-error" role="alert">{t.unavailable}</p>}{row.transcript&&<details><summary>{t.transcript}</summary><p className="lg-video-transcript">{row.transcript}</p></details>}</div></article>
}
export function WebsiteVideos({locale}:{locale:VideoLocale}){
 const [result,setResult]=useState<{client:SupabaseClient;rows:PublicVideo[]}|null>(null);
 useEffect(()=>{let active=true;setResult(null);try{const c=getClient();if(c){void (async()=>{try{const {data,error}=await c.from("hogar_website_videos").select("id,locale,title,description,transcript,video_path,poster_path").eq("status","published").eq("locale",locale).order("published_at",{ascending:false}).order("id").limit(PUBLIC_VIDEO_LIMIT);if(active&&!error&&data?.length)setResult({client:c,rows:data as PublicVideo[]})}catch{/* Do not interrupt the existing homepage if media is unavailable. */}})()}}catch{/* Missing or invalid public config: preserve the existing site. */}return()=>{active=false}},[locale]);
 if(!result?.rows.length)return null;
 const t=copy[locale];
 return <section className="section lg-site-videos" id="videos" lang={locale}><div className="container"><p className="eyebrow"><Video size={17}/> {t.label}</p><div className="section-title"><h2>{t.heading}<span className="accent-dot">.</span></h2><p>{t.intro}</p></div><div className="media-grid">{result.rows.map(v=><VideoCard key={v.id} row={v} client={result.client} locale={locale}/>)}</div></div></section>
}
