"use client";
import {useState,useEffect,useRef} from "react";
import Link from "next/link";
import {Menu,X} from "lucide-react";
export function MobileMenu(){
 const [open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!open)return;const close=(e:Event)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false)};const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape)}},[open]);
 return <div ref={root} className="mobile-nav"><button className="mobile-trigger" aria-label={open?"Cerrar menú":"Abrir menú"} aria-expanded={open} aria-controls="mobile-site-menu" type="button" onClick={()=>setOpen(!open)}>{open?<X size={21}/>:<Menu size={21}/>}</button>{open&&<div id="mobile-site-menu">{[["Cotizador","cotizador"],["Servicios","servicios"],["Zonas","zonas"],["Cómo funciona","como-funciona"]].map(([label,id])=><Link onClick={()=>setOpen(false)} key={id} href={`/#${id}`}>{label}</Link>)}<Link href="/precios/" onClick={()=>setOpen(false)}>Precios</Link><Link href="/guias/" onClick={()=>setOpen(false)}>Guías</Link></div>}</div>
}
