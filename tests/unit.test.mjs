import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempDisposableSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {unified} from 'unified';
import remarkParse from 'remark-parse';
import YAML from 'yaml';
import {remarkWikiLinks} from '../src/lib/wiki.mjs';
import {toSlug} from '../src/lib/slug.mjs';
function parse(input){const p=unified().use(remarkParse).use(remarkWikiLinks);return p.runSync(p.parse(input));}
test('wiki-link creates canonical Markdown anchor',()=>{
  const tree=parse('Read [[feedback|feedback loop]].');
  const link=tree.children[0].children[1];assert.equal(link.type,'link');assert.equal(link.url,'/dictionary/feedback/');assert.equal(link.children[0].value,'feedback loop');
});
test('wiki-link does not mutate code or an existing link',()=>{
  const tree=parse('`[[agency]]` [link [[agency]]](https://example.com)');
  const nodes=tree.children[0].children;assert.equal(nodes[0].value,'[[agency]]');assert.equal(nodes[2].url,'https://example.com');
});
test('literal unsupported wiki-link is not silently rewritten',()=>{const tree=parse('[[bad slug]]');assert.equal(tree.children[0].children[0].type,'text');});

test('slugs keep existing URLs and accept any filename the CMS generates',()=>{
  for(const slug of ['formal-ver','category','electricity-bill','a1-2b'])assert.equal(toSlug(slug),slug);
  assert.equal(toSlug('electricity_bill'),'electricity-bill');
  assert.equal(toSlug('първа-бележка-щастие'),'parva-belezhka-shtastie');
  assert.equal(toSlug('Café Notes'),'cafe-notes');
  assert.equal(toSlug('日本'),'');
});
test('CMS asks only for title and description, and accepts only images the site can serve',()=>{
  const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const cms = YAML.parse(read('.pages.yml'));
  assert.deepEqual([...cms.media.extensions].sort(),Object.keys(JSON.parse(read('src/lib/media-types.json'))).sort());
  assert.equal(cms.settings.content.merge,true);
  assert.deepEqual(cms.content.map(c=>c.name),['profane','sacred','dictionary','projects']);
  for(const collection of cms.content){
    const fields = collection.fields.map(f=>({...cms.components[f.component],...f}));
    assert.deepEqual(fields.slice(0,3).map(f=>f.name),['title','description','body']);
    assert.deepEqual(fields.filter(f=>f.required).map(f=>f.name),['title','description']);
    assert.equal(collection.filename,'{primary}.md');
    assert.equal(collection.operations.rename,false);
    assert.equal(fields.find(f=>f.name==='draft').default,true);
  }
});

test('release guard requires the configured URL in the canonical tag',()=>{
  using dir = mkdtempDisposableSync(join(tmpdir(),'archive-release-'));
  const write = (path, value) => writeFileSync(join(dir.path,path),value);
  mkdirSync(join(dir.path,'src/config'),{recursive:true});
  mkdirSync(join(dir.path,'dist'));
  const url = 'https://new-site.vercel.app/';
  write('src/config/site.json',JSON.stringify({siteUrl:url}));
  write('dist/robots.txt','User-agent: *\nAllow: /');
  write('dist/preview-index.json','[]');
  const check = () => spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/release-check.mjs',import.meta.url)),'--built'],{cwd:dir.path,encoding:'utf8'});

  write('dist/index.html',`<link rel="canonical" href="https://old-site.workers.dev/"><a href="${url}">Site</a>`);
  const stale = check();
  assert.equal(stale.status,1);
  assert.match(stale.stderr,/stale canonical/);

  write('dist/index.html',`<link rel="canonical" href="${url}">`);
  const current = check();
  assert.equal(current.status,0,current.stderr);
});
