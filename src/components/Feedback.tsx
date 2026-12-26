"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import {AlertTriangle} from "lucide-react";
import {Toaster} from "sonner";

type ConfirmOptions={title:string;description:string;confirmLabel?:string;cancelLabel?:string};
export function useConfirm(){
 const [options,setOptions]=useState<ConfirmOptions|null>(null);
 const pending=useRef<((approved:boolean)=>void)|null>(null);
 const previousFocus=useRef<HTMLElement|null>(null);
 const confirm=useCallback((next:ConfirmOptions):Promise<boolean>=>{
  if(pending.current)return Promise.resolve(false);
  previousFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
  return new Promise(resolve=>{pending.current=resolve;setOptions(next)});
 },[]);
 const settle=useCallback((approved:boolean)=>{
  const resolve=pending.current;
  if(!resolve)return;
  pending.current=null;setOptions(null);resolve(approved);
 },[]);
 useEffect(()=>()=>{const resolve=pending.current;pending.current=null;resolve?.(false)},[]);
 const dialog=<AlertDialog.Root open={options!==null} onOpenChange={open=>{if(!open)settle(false)}}>
  <AlertDialog.Portal>
   <AlertDialog.Overlay className="lg-dialog-overlay"/>
   <AlertDialog.Content className="lg-dialog-content" onCloseAutoFocus={event=>{event.preventDefault();previousFocus.current?.focus();previousFocus.current=null}}>
    <div className="lg-dialog-icon" aria-hidden="true"><AlertTriangle size={24}/></div>
    <AlertDialog.Title className="lg-dialog-title">{options?.title}</AlertDialog.Title>
    <AlertDialog.Description className="lg-dialog-description">{options?.description}</AlertDialog.Description>
    <div className="lg-dialog-actions">
     <AlertDialog.Cancel asChild><button type="button" className="button secondary" onClick={()=>settle(false)}>{options?.cancelLabel||"Cancelar"}</button></AlertDialog.Cancel>
     <AlertDialog.Action asChild><button type="button" className="button primary" onClick={()=>settle(true)}>{options?.confirmLabel||"Confirmar"}</button></AlertDialog.Action>
    </div>
   </AlertDialog.Content>
  </AlertDialog.Portal>
 </AlertDialog.Root>;
 return {confirm,dialog};
}
export function AppToaster(){return <Toaster position="top-right" richColors closeButton duration={4500} visibleToasts={3} toastOptions={{className:"lg-toast"}}/>}
