export const VIDEO_BUCKET="limpiago-website-videos";
export const VIDEO_LANGUAGES={es:"Español",en:"English",de:"Deutsch"} as const;
export type VideoLocale=keyof typeof VIDEO_LANGUAGES;
export type VideoDraftFields={locale:VideoLocale;title:string;description:string;transcript:string};
export type WebsiteVideo=VideoDraftFields & {id:string;video_path:string;poster_path:string|null;status:"draft"|"published";created_at:string;updated_at:string;published_at:string|null};
export const VIDEO_MAX_BYTES=40*1024*1024;
export const POSTER_MAX_BYTES=2*1024*1024;
export const PUBLIC_VIDEO_LIMIT=12;
export const SIGNED_SECONDS=600;
export function validateVideoFields(fields:VideoDraftFields):string|null {
 if(!Object.hasOwn(VIDEO_LANGUAGES,fields.locale))return "Selecciona un idioma válido.";
 if(fields.title.trim().length<2||fields.title.trim().length>100)return "El título debe tener entre 2 y 100 caracteres.";
 if(fields.description.trim().length<2||fields.description.trim().length>500)return "La descripción debe tener entre 2 y 500 caracteres.";
 if(fields.transcript.length>3000)return "La transcripción no puede exceder 3000 caracteres.";
 return null;
}
export function validateVideoFile(file:{type:string;size:number}):string|null{
 return file.type!=="video/mp4"||!Number.isSafeInteger(file.size)||file.size<1||file.size>VIDEO_MAX_BYTES?"Selecciona un MP4 de hasta 40 MiB.":null;
}
export function posterExtension(mime:string):string|null{return ({"image/jpeg":"jpg","image/png":"png","image/webp":"webp"} as Record<string,string>)[mime]??null;}
export function validateVideoPoster(file:{type:string;size:number}):string|null{
 return !posterExtension(file.type)||!Number.isSafeInteger(file.size)||file.size<1||file.size>POSTER_MAX_BYTES?"Selecciona una imagen JPG, PNG o WebP de hasta 2 MiB.":null;
}
export function videoPaths(id:string,posterType?:string){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id))throw Error("Identificador inválido.");
 const ext=posterType?posterExtension(posterType):null;
 if(posterType&&!ext)throw Error("Formato de portada inválido.");
 return {video_path:id+"/video.mp4",poster_path:ext?id+"/poster."+ext:null};
}
