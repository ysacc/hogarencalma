// Preliminary static migration proof. No credentials or live DB calls.
import { cpSync, mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
const temp=mkdtempSync(join(tmpdir(),'lg-static-'));
try {
 for (const path of ['src','public','package.json','package-lock.json','tsconfig.json','node_modules']) {
  cpSync(path,join(temp,path),{recursive:true,dereference:false});
 }
 // API remains intact in the repo. The static preview deliberately omits it.
 rmSync(join(temp,'src/app/api/bookings'),{recursive:true,force:true});
 writeFileSync(join(temp,'next.config.ts'), 'import type { NextConfig } from "next";\nconst config:NextConfig={output:"export",trailingSlash:true,images:{unoptimized:true}};\nexport default config;\n');
 const result=spawnSync('npm',['run','build'],{cwd:temp,stdio:'inherit',env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:'https://example.invalid',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'qa-placeholder-not-a-key',BOOKING_EDGE_TOKEN:'qa-placeholder-not-a-token'}});
 assert.equal(result.status,0,'Static export failed; do not deploy');
 const out=join(temp,'out');
 for(const route of ['index.html','en/index.html','de/index.html','admin/index.html','staff/index.html','cliente/index.html','evaluar/index.html','en/account/index.html','de/konto/index.html','sitemap.xml','robots.txt']) {
   assert.ok(readFileSync(join(out,route)).length>0,route);
 }
 // This artifact is proof only; no production endpoint or credential.
 writeFileSync(join(out,'_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n');
 writeFileSync(join(out,'robots.txt'), 'User-agent: *\nDisallow: /\n');
 const count=(p)=>readdirSync(p,{withFileTypes:true}).reduce((n,x)=>n+(x.isDirectory()?count(join(p,x.name)):1),0);
 console.log('Static pages proof:',count(out),'files; 11 required paths checked; no booking route or credentials.');
} finally {rmSync(temp,{recursive:true,force:true});}
