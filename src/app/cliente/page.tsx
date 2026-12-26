import type {Metadata} from "next";
import {CustomerPortal} from "@/components/CustomerPortal";
export const metadata:Metadata={title:"Mi cuenta",robots:{index:false,follow:false}};
export default function Page(){return <section className="section container"><CustomerPortal locale="es"/></section>}
