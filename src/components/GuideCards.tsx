import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { GUIDES } from "@/lib/guides";

export function GuideCards({exclude}:{exclude?:string}={}){
 return <div className="guide-grid">{GUIDES.filter(g=>g.slug!==exclude).map(g=><article key={g.slug} className="guide-card">
  <span className="guide-card-label"><BookOpen size={17}/> {g.category}</span>
  <h3><Link href={`/guias/${g.slug}/`}>{g.title}</Link></h3>
  <p>{g.description}</p>
  <Link className="more-link" href={`/guias/${g.slug}/`} aria-label={`Leer: ${g.title}`}>Leer guía <ArrowUpRight size={16}/></Link>
 </article>)}</div>
}
