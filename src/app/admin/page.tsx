import type { Metadata } from "next";
import AdminPanel from "@/components/AdminPanel";
export const metadata: Metadata = {title:"Panel interno",robots:{index:false,follow:false}};
export default function Admin(){return <section className="section container admin-panel"><AdminPanel/></section>}
