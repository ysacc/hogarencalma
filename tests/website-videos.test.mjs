import {test} from "node:test";
import assert from "node:assert/strict";
import {videoPaths,validateVideoFields,validateVideoFile,validateVideoPoster,VIDEO_MAX_BYTES,POSTER_MAX_BYTES} from "../src/lib/website-videos.ts";
test("metadatos multilingües y límites",()=>{
 const fields={locale:"es",title:"LimpiaGo",description:"Una visita",transcript:"Contenido"};
 for(const locale of ["es","en","de"])assert.equal(validateVideoFields({...fields,locale}),null);
 for(const change of [{locale:"pt"},{title:" "},{description:" "},{transcript:"a".repeat(3001)}])assert.ok(validateVideoFields({...fields,...change}));
});
test("archivos limitados y tipos seguros",()=>{
 assert.equal(validateVideoFile({type:"video/mp4",size:VIDEO_MAX_BYTES}),null);
 assert.ok(validateVideoFile({type:"video/mp4",size:VIDEO_MAX_BYTES+1}));
 assert.ok(validateVideoFile({type:"video/webm",size:10}));
 assert.ok(validateVideoFile({type:"video/mp4",size:0}));
 assert.equal(validateVideoPoster({type:"image/png",size:POSTER_MAX_BYTES}),null);
 assert.ok(validateVideoPoster({type:"image/svg+xml",size:100}));
 assert.ok(validateVideoPoster({type:"image/png",size:POSTER_MAX_BYTES+1}));
});
test("rutas de archivos inmutables y sin rutas arbitrarias",()=>{
 const id="12345678-abcd-42ab-9def-123456789abc";
 assert.deepEqual(videoPaths(id,"image/webp"),{video_path:id+"/video.mp4",poster_path:id+"/poster.webp"});
 assert.equal(videoPaths(id).poster_path,null);
 assert.throws(()=>videoPaths("../public", "image/jpeg"));
 assert.throws(()=>videoPaths(id,"image/svg+xml"));
});
