/** Run only in a disposable working tree with no other concurrent edits/builds. */
import {readFile,writeFile,copyFile,rm,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const conf='src/config/site.json';
const old=await readFile(conf);
const names=['src/content/profane/release-validation-public.md','src/content/profane/release-validation-private.md','content-media/release-validation-public.png','content-media/release-validation-private.png'];
for(const p of names){try{await access(p);throw new Error('Refusing to overwrite '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
const run=()=>{const p=spawnSync(process.execPath,['scripts/run.mjs','build'],{stdio:'inherit'});if(p.status!==0)throw new Error('Build failure');};
let succeeded=false;
try{
  const c=JSON.parse(old);c.siteUrl='https://release-check.example.invalid';await writeFile(conf,JSON.stringify(c,null,2));
  await copyFile('public/social.png',names[2]);await copyFile('public/social.png',names[3]);
  await writeFile(names[0],'---\ntitle: Release validation item\ndescription: Verification only\ndraft: false\npublished: 2026-12-19\ncover: /media/release-validation-public.png\ncoverAlt: Test social card\n---\n![Public image](/media/release-validation-public.png)\n');
  await writeFile(names[1],'---\ntitle: Private validation draft\ndescription: DRAFT_SENTINEL_NEVER_PUBLIC_8924\ndraft: true\ncover: /media/release-validation-private.png\ncoverAlt: Private test image\n---\n[Unpublished term](/dictionary/not-published/)\n');
  run();
  await access('dist/media/release-validation-public.png');
  await assert.rejects(access('dist/media/release-validation-private.png'));
  await assert.rejects(access('dist/profane/release-validation-private/index.html'));
  const html=await readFile('dist/profane/release-validation-public/index.html','utf8');
  assert.match(html,/https:\/\/release-check\.example\.invalid\/profane\/release-validation-public\//);
  assert.match(html,/https:\/\/release-check\.example\.invalid\/media\/release-validation-public\.png/);
  assert.match(await readFile('dist/rss.xml','utf8'),/Release validation item/);
  assert.match(await readFile('dist/sitemap-0.xml','utf8'),/release-validation-public/);
  assert.doesNotMatch(await readFile('dist/sitemap-0.xml','utf8'),/release-validation-private/);
  succeeded=true;
}finally{
  await writeFile(conf,old);for(const p of names)await rm(p,{force:true});
  // A test artifact must never be deployable after this script returns.
  await rm('dist',{recursive:true,force:true});
}
if(succeeded){run();console.log('Production fixture passed; fixture removed and clean output rebuilt.');}
