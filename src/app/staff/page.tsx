import type {Metadata} from "next";
import {StaffPortal} from "@/components/StaffPortal";
export const metadata:Metadata={title:"LimpiaGo Staff",robots:{index:false,follow:false}};
export default function Page(){return <section className="section container"><StaffPortal/></section>}
