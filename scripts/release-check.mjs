import {readFileSync} from 'node:fs';
const site=JSON.parse(readFileSync('src/config/site.json','utf8'));
let url;
try{url=new URL(site.siteUrl);}catch{throw new Error('Configure the actual HTTPS siteUrl before deployment.');}
if(url.protocol!=='https:'||url.hostname.endsWith('.invalid')||url.hostname==='example.com'||url.pathname!=='/'||url.search||url.hash)throw new Error('Use an actual HTTPS root URL.');
const config=JSON.parse(readFileSync('wrangler.json','utf8'));
if(config.name==='personal-archive-install-me')throw new Error('Set the owner-approved Worker name.');
console.log('Release config passes local validation. Account authorization is separately required.');

if(process.argv.includes('--built')){
  const index=readFileSync('dist/index.html','utf8');
  const robots=readFileSync('dist/robots.txt','utf8');
  const canonical=index.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/)?.[1];
  if(index.includes('Demonstration · Sample writing')||robots.includes('Disallow: /')||canonical!==new URL('/',site.siteUrl).href)throw new Error('Refusing to deploy demo, noindex, stale canonical, or unconfigured artifacts.');
  JSON.parse(readFileSync('dist/preview-index.json','utf8'));
  console.log('Production artifact guard passed.');
}
