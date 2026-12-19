import { readdir, readFile, stat } from 'node:fs/promises';
const demo=process.argv.includes('--demo');
const files=[];
async function walk(dir){for(const name of await readdir(dir)){const path=dir+'/'+name;if((await stat(path)).isDirectory())await walk(path);else files.push(path);}}
await walk('dist');
const textFiles=files.filter(path=>/\.(html|xml|json|txt)$/.test(path));
for(const file of textFiles){
 const text=await readFile(file,'utf8');
 if(text.includes('DRAFT_SENTINEL_NEVER_PUBLIC_8924'))throw new Error('Draft leaked: '+file);
 if(!demo&&(text.includes('Demonstration · Sample writing')||text.includes('/profane/morning-walk/')||text.includes('/sacred/unresolved-question/')))throw new Error('Demo entry leaked: '+file);
}
const manifest=JSON.parse(await readFile('dist/preview-index.json','utf8'));
for(const entry of manifest){
  const route=entry.path.replace(/^\//,'')+'index.html';if(!files.includes('dist/'+route))throw new Error('Missing canonical output: '+entry.path);
}
if(demo&&manifest.length<8)throw new Error('Demo fixtures missing');
if(!files.some(path=>path.includes('/pagefind/')))throw new Error('No search assets');
console.log('Verified '+manifest.length+' public entries, draft/demo exclusions, real routes and search assets.');
