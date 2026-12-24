"use client";
import {useEffect,useState,type FormEvent} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Provider} from "@/lib/admin";
type Access={provider_id:string;email:string;active:boolean};
export function StaffAccess({client,providers}:{client:SupabaseClient;providers:Provider[]}){
 const [rows,setRows]=useState<Access[]>([]),[id,setId]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function load(){const r=await client.from("hogar_staff_access").select("*");if(r.error)setMessage("No se pudieron cargar los accesos.");else setRows(r.data??[])}
 useEffect(()=>{void load()},[client]);
 const row=rows.find(r=>r.provider_id===id);
 async function save(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!id||busy)return;setBusy(true);const f=new FormData(e.currentTarget);try{const r=await client.from("hogar_staff_access").upsert({provider_id:id,email:String(f.get("email")).trim().toLowerCase(),active:f.has("active")},{onConflict:"provider_id"});if(r.error)setMessage("No se pudo guardar. Verifica el correo y permisos.");else{await load();setMessage("Acceso guardado. El colaborador debe confirmar su cuenta en /staff/.")}}finally{setBusy(false)}}
 return <form className="booking-form" onSubmit={save}><h3>Acceso al portal Staff</h3><p>Vincula un correo confirmado a cada colaborador. Desactiva el acceso cuando corresponda.</p><label>Personal<select required value={id} onChange={e=>setId(e.target.value)}><option value="">Seleccionar</option>{providers.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>{id&&<div key={id+String(row?.email)+String(row?.active)}><label>Correo autorizado<input type="email" name="email" required defaultValue={row?.email??""}/></label><label className="admin-checkbox"><input type="checkbox" name="active" defaultChecked={row?.active??true}/> Acceso habilitado</label><button className="button primary" disabled={busy}>Guardar acceso</button></div>}{message&&<p role="status">{message}</p>}</form>
}
