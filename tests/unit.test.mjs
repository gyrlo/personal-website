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
import {excerpt,publishedOn} from '../src/lib/autofill.ts';
import {wikipediaLinks} from '../src/lib/wikipedia.ts';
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
test('CMS asks only for a title, plus a definition for terms, fills in the dates, and accepts only images the site can serve',()=>{
  const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const cms = YAML.parse(read('.pages.yml'));
  assert.deepEqual([...cms.media.extensions].sort(),Object.keys(JSON.parse(read('src/lib/media-types.json'))).sort());
  assert.equal(cms.settings.content.merge,true);
  assert.deepEqual(cms.content.map(c=>c.name),['profane','sacred','dictionary','projects']);
  for(const collection of cms.content){
    const fields = collection.fields.map(f=>({...cms.components[f.component],...f}));
    const dictionary = collection.name==='dictionary';
    assert.deepEqual(fields.slice(0,3).map(f=>f.name),['title',dictionary?'definition':'description','body']);
    assert.deepEqual(fields.filter(f=>f.required).map(f=>f.name),dictionary?['title','definition']:['title']);
    // Without a default, the CMS fills a date with today.
    for(const date of fields.filter(f=>f.type==='date'))assert.equal('default' in date,false,date.name);
    assert.equal(collection.filename,'{primary}.md');
    assert.equal(collection.operations.rename,false);
    assert.equal(fields.find(f=>f.name==='draft').default,true);
  }
});

test('a missing description is taken from the opening of the text',()=>{
  assert.equal(excerpt('## Heading\n\n![Photo](/media/a.png)\n\nRead **this** [[feedback|loop]] and `code`.\n\nMore.'),'Read this loop and code.');
  assert.equal(excerpt('One sentence that is comfortably longer than sixty characters in total. '+'word '.repeat(60)),'One sentence that is comfortably longer than sixty characters in total.');
  const cut = excerpt('дума '.repeat(100));
  assert.ok(cut.length<=201&&cut.endsWith('дума…'));
  assert.equal(excerpt('$$\nx\n$$'),undefined);
  assert.equal(excerpt(undefined),undefined);
});
test('a missing publication date is the day the draft was published',()=>{
  using dir = mkdtempDisposableSync(join(tmpdir(),'archive-date-'));
  const git = (day, ...args) => {
    const date = day+'T12:00:00Z';
    const run = spawnSync('git',['-c','user.name=t','-c','user.email=t@example.invalid','-c','commit.gpgsign=false',...args],{cwd:dir.path,encoding:'utf8',env:{...process.env,GIT_AUTHOR_DATE:date,GIT_COMMITTER_DATE:date}});
    assert.equal(run.status,0,run.stderr);
  };
  const file = join(dir.path,'бележка.md');
  const save = (day, text) => {writeFileSync(file,text);git(day,'add','.');git(day,'commit','-qm','save');};
  git('2026-01-01','init','-q');
  save('2026-01-01','draft: true\n');
  save('2026-02-02','draft: false\n');
  save('2026-03-03','draft: false\nTypo fixed\n');
  assert.equal(publishedOn(file,dir.path),'2026-02-02');
  assert.equal(publishedOn(join(dir.path,'new.md'),dir.path),new Date().toISOString().slice(0,10));
});
test('terms link to the matching Wikipedia article and never block publishing',async()=>{
  const term = (id, title, extra) => ({id,data:{title,language:'en',...extra}});
  const terms = [term('attention','attention'),term('category','category'),term('coined','my coined word'),term('happiness','щастие'),
    term('pinned','category',{wikipedia:'https://en.m.wikipedia.org/wiki/Category_(mathematics)'})];
  const hosts = [];
  const answer = async url => {
    const {hostname,searchParams} = new URL(url);hosts.push(hostname);
    assert.equal(searchParams.get('titles').includes('Category_('),false);
    return Response.json({query:hostname.startsWith('bg')?{normalized:[{from:'щастие',to:'Щастие'}],pages:[{title:'Щастие'}]}:{
      normalized:[{from:'attention',to:'Attention'},{from:'category',to:'Category'},{from:'my coined word',to:'My coined word'}],
      pages:[{title:'Attention'},{title:'Category',pageprops:{disambiguation:''}},{title:'My coined word',missing:true}]}});
  };
  const links = await wikipediaLinks(terms,answer);
  assert.deepEqual(hosts.sort(),['bg.wikipedia.org','en.wikipedia.org']);
  assert.deepEqual(links.get('attention'),{url:'https://en.wikipedia.org/wiki/Attention',label:'Attention on Wikipedia'});
  assert.equal(links.get('category').label,'Meanings of Category on Wikipedia');
  assert.equal(links.has('coined'),false);
  assert.equal(decodeURI(links.get('happiness').url),'https://bg.wikipedia.org/wiki/Щастие');
  assert.deepEqual(links.get('pinned'),{url:'https://en.wikipedia.org/wiki/Category_(mathematics)',label:'Category (mathematics) on Wikipedia'});
  const offline = await wikipediaLinks(terms,async()=>{throw new Error('offline');});
  assert.equal(offline.size,5);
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
