import { spawnSync } from 'node:child_process';
const mode=process.argv[2];
const demo=process.argv.includes('--demo');
const env={...process.env, DEMO_MODE:demo?'1':'0'};
const pnpm=process.platform==='win32'?'pnpm.cmd':'pnpm';
function run(command,args){const result=spawnSync(command,args,{stdio:'inherit',env,shell:process.platform==='win32'});if(result.status!==0)process.exit(result.status??1);}
const exec=(...args)=>run(pnpm,['exec','--',...args]);
if(mode==='build'){
  run(process.execPath,['scripts/preflight.mjs',...(demo?['--demo']:[])]);
  exec('astro','build');
  exec('pagefind','--site','dist');
  run(process.execPath,['scripts/validate-output.mjs',...(demo?['--demo']:[])]);
}else if(mode==='dev')exec('astro','dev',...process.argv.slice(3).filter(a=>a!=='--demo'));
else if(mode==='check'){run(process.execPath,['scripts/preflight.mjs',...(demo?['--demo']:[])]);exec('astro','check');}
else if(mode==='preview')exec('astro','preview',...process.argv.slice(3).filter(a=>a!=='--demo'));
else throw new Error('Unsupported script mode');
