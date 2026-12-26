import {readFile,readdir} from 'node:fs/promises';
import YAML from 'yaml';
import {toSlug} from '../src/lib/slug.mjs';
const dir=process.argv.includes('--demo')?'src/demo-content':'src/content';
for(const section of ['profane','sacred','dictionary','projects']){
  const files=(await readdir(dir+'/'+section,{recursive:true})).filter(f=>f.endsWith('.md'));
  const ids=new Map();
  for(const file of files){
    const text=await readFile(dir+'/'+section+'/'+file,'utf8');
    const match=text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if(!match)throw new Error('Missing YAML frontmatter: '+file);
    const data=YAML.parse(match[1]);
    const id=data.slug||toSlug(file.slice(0,-3));
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))throw new Error('Provide a stable ASCII kebab-case filename or slug: '+file);
    if(ids.has(id))throw new Error('Duplicate '+section+' slug: '+id+' in '+file+' and '+ids.get(id));
    ids.set(id,file);
  }
}
