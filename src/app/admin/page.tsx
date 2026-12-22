import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {title:"Panel interno",robots:{index:false,follow:false}};
export default function Admin(){return <section className="section container narrow"><p className="eyebrow">OPERACIÓN INTERNA</p><h1>Panel interno no habilitado</h1><p>Las solicitudes llegan directamente al número comercial por WhatsApp. El panel de reservas y asignación de personal se habilitará con una base de datos y autenticación privada, no con un PIN público ni almacenamiento en el navegador.</p><Link href="/" className="button primary">Volver al sitio</Link></section>}
