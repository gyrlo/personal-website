import {spawnSync} from 'node:child_process';
const pnpm=process.platform==='win32'?'pnpm.cmd':'pnpm';
const run=(args)=>{const r=spawnSync(pnpm,args,{stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)process.exit(r.status??1);};
if(Number(process.versions.node.split('.')[0])!==24)throw new Error('Use Node.js 24 LTS.');
run(['install','--frozen-lockfile']);
if(!process.env.CHROMIUM_PATH)run(['exec','--','playwright','install','chromium']);
run(['run','test:all']);
console.log('Local checks and browser tests finished. Continue with START-HERE.md; no account or deployment changes were made.');
