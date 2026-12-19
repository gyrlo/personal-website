import http from 'node:http';
import fs from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const args=process.argv.slice(2);
const arg=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;
const host=arg('--host','127.0.0.1'),port=Number(arg('--port','4321')),root=resolve(arg('--root','dist'));
const mimes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif','.svg':'image/svg+xml','.wasm':'application/wasm','.pf_index':'application/octet-stream','.pf_fragment':'application/octet-stream','.pf_meta':'application/octet-stream'};
const server=http.createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
    const url=new URL(req.url,'http://localhost');const path=decodeURIComponent(url.pathname);
    if(path.includes('\0'))throw new Error('Invalid path');
    let file=resolve(root,'.'+path);
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403);res.end();return;}
    let status=200;
    try{if((await fs.stat(file)).isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(308,{Location:url.pathname+'/'+url.search});res.end();return;}file=resolve(file,'index.html');}await fs.access(file);}
    catch{status=404;file=resolve(root,'404.html');}
    const data=await fs.readFile(file);res.writeHead(status,{'Content-Type':mimes[extname(file)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':data.length,'X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(port,host,()=>console.log('Static preview: http://'+host+':'+port+' ('+root+')'));
