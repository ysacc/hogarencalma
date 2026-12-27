"use client";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {Video,Play,Pause,Plus,RefreshCw,Pencil,Trash2,Eye,Upload} from "lucide-react";
import {toast} from "sonner";
import {useConfirm} from "./Feedback";
import {POSTER_MAX_BYTES,PUBLIC_VIDEO_LIMIT,SIGNED_SECONDS,VIDEO_BUCKET,VIDEO_LANGUAGES,VIDEO_MAX_BYTES,validateVideoFields,validateVideoFile,validateVideoPoster,videoPaths,type WebsiteVideo,type VideoLocale} from "@/lib/website-videos";
export function WebsiteVideoAdmin({client}:{client:SupabaseClient}){
 const [rows,setRows]=useState<WebsiteVideo[]>([]),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(""),[editor,setEditor]=useState<WebsiteVideo|"new"|null>(null),[filter,setFilter]=useState("all"),[preview,setPreview]=useState<{id:string;source:string;poster?:string}|null>(null);
 const locked=useRef(false);const {confirm,dialog}=useConfirm();
 const load=useCallback(async()=>{setLoading(true);setError("");try{const r=await client.from("hogar_website_videos").select("*").order("created_at",{ascending:false});if(r.error)throw Error();setRows((r.data??[]) as WebsiteVideo[]);return true}catch{setError("No se pudo cargar la biblioteca. Verifica tu acceso y actualiza.");return false}finally{setLoading(false)}},[client]);
 useEffect(()=>{void load()},[load]);
 function start(){if(locked.current)return false;locked.current=true;setBusy(true);setError("");return true}
 function finish(){locked.current=false;setBusy(false)}
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(locked.current||!editor||loading)return;
  const f=new FormData(e.currentTarget);
  const fields={locale:String(f.get("locale")) as VideoLocale,title:String(f.get("title")||"").trim(),description:String(f.get("description")||"").trim(),transcript:String(f.get("transcript")||"").trim()};
  const invalid=validateVideoFields(fields);if(invalid){setError(invalid);return}
  if(editor!=="new"){
   if(editor.status==="published"&&!await confirm({title:"Actualizar video publicado",description:"Los datos modificados se mostrarán en la web. El archivo de video no cambiará.",confirmLabel:"Guardar cambios"}))return;
   if(!start())return;
   try{const r=await client.from("hogar_website_videos").update(fields).eq("id",editor.id).eq("updated_at",editor.updated_at).select("id").single();if(r.error)throw Error();toast.success("Cambios guardados");setEditor(null);await load()}catch{setError("No se pudo confirmar el cambio. Actualiza antes de volver a editar.")}finally{finish()}
   return;
  }
  const video=f.get("video"),poster=f.get("poster");
  if(!(video instanceof File)){setError("Selecciona un video MP4.");return}const videoError=validateVideoFile(video);if(videoError){setError(videoError);return}
  const image=poster instanceof File&&poster.size>0?poster:null;if(image){const posterError=validateVideoPoster(image);if(posterError){setError(posterError);return}}
  if(!start())return;
  const id=crypto.randomUUID(),paths=videoPaths(id,image?.type),bucket=client.storage.from(VIDEO_BUCKET);const uploaded:string[]=[];
  try{
   const upload=await bucket.upload(paths.video_path,video,{contentType:"video/mp4",upsert:false});if(upload.error)throw Error("No se pudo subir el MP4.");uploaded.push(paths.video_path);
   if(image&&paths.poster_path){const p=await bucket.upload(paths.poster_path,image,{contentType:image.type,upsert:false});if(p.error)throw Error("No se pudo subir la portada.");uploaded.push(paths.poster_path)}
   const r=await client.from("hogar_website_videos").insert({id,...paths,...fields}).select("id").single();if(r.error)throw Error("No se pudo confirmar el registro del borrador.");
   toast.success("Borrador guardado. Todavía no se muestra en la web.");setEditor(null);await load();
  }catch(err){if(uploaded.length){try{await bucket.remove(uploaded)}catch{/* RLS protects files linked to a saved record even if the response was lost. */}}setError(err instanceof Error?err.message+" Actualiza antes de reintentar.":"No se pudo confirmar el borrador. Actualiza antes de reintentar.")}finally{finish()}
 }
 async function toggle(row:WebsiteVideo){
  if(locked.current||loading)return;const publish=row.status==="draft";
  if(publish&&row.transcript.trim().length<2){setError("Añade una transcripción o descripción accesible antes de publicar.");return}
  if(!await confirm({title:publish?"Publicar video":"Retirar video de la web",description:publish?"Confirma que revisaste el video, su audio, el idioma y que puede mostrarse públicamente.":"Dejará de aparecer en la web. Los enlaces temporales ya emitidos pueden permanecer válidos hasta 10 minutos.",confirmLabel:publish?"Publicar":"Volver a borrador"}))return;
  if(!start())return;try{
   const r=await client.from("hogar_website_videos").update({status:publish?"published":"draft"}).eq("id",row.id).eq("updated_at",row.updated_at).select("id").single();if(r.error)throw Error();
   toast.success(publish?"Video publicado":"Video retirado");setPreview(null);setEditor(null);await load();
  }catch{setError("No se pudo confirmar el cambio de estado. Actualiza antes de intentar de nuevo.")}finally{finish()}
 }
 async function remove(row:WebsiteVideo){
  if(locked.current||loading||row.status!=="draft")return;
  if(!await confirm({title:"Eliminar borrador",description:"Se eliminará el registro y se intentará retirar sus archivos. Esta acción no se puede deshacer.",confirmLabel:"Eliminar"}))return;
  if(!start())return;
  try{const r=await client.from("hogar_website_videos").delete().eq("id",row.id).eq("status","draft").eq("updated_at",row.updated_at).select("id").single();if(r.error)throw Error();const files=[row.video_path,...(row.poster_path?[row.poster_path]:[])];const deleted=await client.storage.from(VIDEO_BUCKET).remove(files);toast.success("Borrador eliminado");setEditor(null);setPreview(null);await load();if(deleted.error)setError("Se eliminó el registro, pero no se confirmó la limpieza de archivos. Revisa el almacenamiento.")}catch{setError("No se pudo confirmar la eliminación. Actualiza antes de reintentar.")}finally{finish()}
 }
 async function view(row:WebsiteVideo){
  if(!start())return;setPreview(null);try{const bucket=client.storage.from(VIDEO_BUCKET),video=await bucket.createSignedUrl(row.video_path,SIGNED_SECONDS);if(video.error||!video.data?.signedUrl)throw Error();
   const poster=row.poster_path?await bucket.createSignedUrl(row.poster_path,SIGNED_SECONDS):null;setPreview({id:row.id,source:video.data.signedUrl,poster:poster?.data?.signedUrl??"/media/sala.webp"})
  }catch{setError("No se pudo preparar la vista previa.")}finally{finish()}
 }
 const visible=rows.filter(r=>filter==="all"||r.status===filter);
 const current=editor&&editor!=="new"?editor:null;
 return <section className="workforce" aria-label="Biblioteca de videos">{dialog}
 <div className="admin-heading"><div><p className="eyebrow"><Video size={17}/> CONTENIDO WEB</p><h2>Biblioteca audiovisual</h2><p>Sube comerciales o guías en cada idioma. Los borradores son privados y solo aparecen en la página al publicarlos expresamente.</p></div><div className="admin-actions"><button type="button" className="button secondary" disabled={busy||loading} onClick={()=>void load()}><RefreshCw size={17}/> Actualizar</button><button type="button" className="button primary" disabled={busy||loading} onClick={()=>{setEditor("new");setPreview(null);setError("")}}><Plus size={18}/> Nuevo video</button></div></div>
 <div className="admin-kpis"><article><small>En biblioteca</small><strong>{rows.length}</strong></article><article><small>Borradores</small><strong>{rows.filter(r=>r.status==="draft").length}</strong></article><article><small>Publicados</small><strong>{rows.filter(r=>r.status==="published").length}</strong></article></div><p className="small-print">La web muestra los {PUBLIC_VIDEO_LIMIT} videos publicados más recientes de cada idioma. No se contrató ningún servicio externo: el espacio disponible corresponde al almacenamiento actual de Supabase.</p>
 {error&&<p className="form-error" role="alert">{error}</p>}{loading&&<p role="status">Cargando biblioteca…</p>}
 {editor&&<form className="booking-form admin-editor" key={current?.id??"new"} onSubmit={save}>
 <div className="admin-heading"><h3>{current?"Editar datos del video":"Nuevo borrador"}</h3><button type="button" className="button secondary" disabled={busy} onClick={()=>setEditor(null)}>Cerrar</button></div>
 <div className="field-grid"><label>Idioma del video<select name="locale" defaultValue={current?.locale??"es"}>{Object.entries(VIDEO_LANGUAGES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Título<input name="title" required minLength={2} maxLength={100} defaultValue={current?.title}/></label></div>
 <label>Descripción<textarea name="description" required minLength={2} maxLength={500} rows={3} defaultValue={current?.description}/></label><label>Transcripción o descripción accesible del contenido<textarea name="transcript" rows={4} maxLength={3000} defaultValue={current?.transcript}/><small>Incluye el texto narrado o explica lo que ocurre en el video para las personas que no pueden reproducirlo. Es obligatorio antes de publicar.</small></label>
 {!current?<><label>Archivo MP4 (hasta {VIDEO_MAX_BYTES/1024/1024} MiB)<input name="video" type="file" accept="video/mp4,.mp4" required/></label><label>Portada opcional (JPG, PNG o WebP; hasta {POSTER_MAX_BYTES/1024/1024} MiB)<input name="poster" type="file" accept="image/jpeg,image/png,image/webp"/></label></>:<p className="small-print">Para sustituir el archivo de video o portada, crea un borrador nuevo. Así puedes revisar la nueva versión sin afectar el video actual.</p>}
 <button className="button primary" disabled={busy||loading}><Upload size={17}/> {busy?"Guardando…":current?"Guardar cambios":"Subir y guardar borrador"}</button></form>}
 <label>Filtrar biblioteca<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos</option><option value="draft">Borradores</option><option value="published">Publicados</option></select></label>
 <div className="admin-list">{visible.map(row=><article key={row.id} className="admin-record"><span className="admin-tag">{row.status==="published"?"Publicado":"Borrador"} · {VIDEO_LANGUAGES[row.locale]}</span><h3>{row.title}</h3><p>{row.description}</p>{row.published_at&&<p className="small-print">Publicado: {new Date(row.published_at).toLocaleString("es-PE",{timeZone:"America/Lima"})}</p>}
 {preview?.id===row.id&&<div className="media-frame"><video controls playsInline preload="metadata" poster={preview.poster} aria-label={"Vista previa: "+row.title} src={preview.source}/></div>}
 <div className="admin-actions"><button type="button" className="button secondary" disabled={busy||loading} onClick={()=>void view(row)}><Eye size={17}/> Vista previa</button><button type="button" className="button secondary" disabled={busy||loading} onClick={()=>{setEditor(row);setError("")}}><Pencil size={17}/> Editar</button><button type="button" className="button primary" disabled={busy||loading} onClick={()=>void toggle(row)}>{row.status==="published"?<Pause size={17}/>:<Play size={17}/>} {row.status==="published"?"Retirar":"Publicar"}</button>{row.status==="draft"&&<button type="button" className="button secondary" disabled={busy||loading} onClick={()=>void remove(row)}><Trash2 size={17}/> Eliminar</button>}</div></article>)}{!loading&&!visible.length&&<p className="info-card">No hay videos en esta vista.</p>}</div>
 </section>
}
