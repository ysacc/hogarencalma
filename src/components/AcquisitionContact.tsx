"use client";
import {useEffect} from "react";
import {acquisitionContext} from "@/lib/acquisition";
export function AcquisitionContact(){
 useEffect(()=>{
  const append=(e:MouseEvent)=>{
   const target=e.target;if(!(target instanceof Element))return;
   const a=target.closest<HTMLAnchorElement>("a[href]");if(!a)return;
   let url:URL;try{url=new URL(a.href)}catch{return}
   if(url.hostname!=="wa.me"||url.pathname!=="/51928577224")return;
   const message=url.searchParams.get("text")||"";
   if(!message||message.includes("LG-ORIG:"))return;
   const context=acquisitionContext();if(!context)return;
   url.searchParams.set("text",message+"\n\n"+context);a.href=url.toString();
  };
  document.addEventListener("click",append,true);
  document.addEventListener("auxclick",append,true);
  return()=>{document.removeEventListener("click",append,true);document.removeEventListener("auxclick",append,true);};
 },[]);
 return null;
}
