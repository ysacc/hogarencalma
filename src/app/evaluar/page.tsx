import type {Metadata} from "next";
import {ReviewForm} from "@/components/ReviewForm";
export const metadata:Metadata={title:"Evalúa tu limpieza",robots:{index:false,follow:false},referrer:"no-referrer"};
export default function Page(){return <section className="section container"><ReviewForm/></section>}
