import {spawnSync} from 'node:child_process';
const npm=process.platform==='win32'?'npm.cmd':'npm';
const run=(args)=>{const r=spawnSync(npm,args,{stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)process.exit(r.status??1);};
if(Number(process.versions.node.split('.')[0])!==24)throw new Error('Use Node.js 24 LTS.');
run(['ci']);
if(!process.env.CHROMIUM_PATH)run(['exec','--','playwright','install','chromium']);
run(['run','test:all']);
console.log('Local checks and browser tests finished. Continue with START-HERE.md; no account or deployment changes were made.');
