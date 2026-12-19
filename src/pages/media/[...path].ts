import {readFile} from 'node:fs/promises';
import {publishedEntries,entryMedia} from '../../lib/content';
const mimes:Record<string,string>={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',avif:'image/avif',gif:'image/gif'};
export async function getStaticPaths(){
  const files=new Set<string>();
  for(const entry of await publishedEntries())for(const path of entryMedia(entry)){
    const name=decodeURIComponent(path.slice('/media/'.length));
    if(!/^[a-zA-Z0-9._/-]+$/.test(name)||name.split('/').some(part=>!part||part==='.'||part==='..')||!mimes[name.split('.').at(-1)?.toLowerCase()??'']) throw new Error('Unsafe or unsupported image path: '+path);
    files.add(name);
  }
  return [...files].map(path=>({params:{path},props:{path}}));
}
export async function GET(context:{props:{path:string}}){
  const path=context.props.path;
  const bytes=await readFile(process.cwd()+'/content-media/'+path);
  return new Response(new Uint8Array(bytes),{headers:{'Content-Type':mimes[path.split('.').at(-1)?.toLowerCase()??'']??'application/octet-stream'}});
}
