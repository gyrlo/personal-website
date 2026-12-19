/** Progressive enhancement. Canonical anchors work without this script. */
const $ = <T extends HTMLElement = HTMLElement>(query: string, root: ParentNode = document) => root.querySelector<T>(query)!;
const root = document.documentElement;
const themeMedia = matchMedia('(prefers-color-scheme: dark)');
function setTheme(theme: string) { root.dataset.theme = theme; const button=$('[data-theme-toggle]'); if(button) {button.setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' theme'); $('[data-theme-icon]').dataset.mode=theme;} }
setTheme(root.dataset.theme || (themeMedia.matches?'dark':'light'));
$('[data-theme-toggle]')?.addEventListener('click',()=>{const t=root.dataset.theme==='dark'?'light':'dark';setTheme(t);try{localStorage.setItem('archive-theme',t);}catch{}});
themeMedia.addEventListener('change',e=>{try{if(localStorage.getItem('archive-theme'))return;}catch{}setTheme(e.matches?'dark':'light');});

type Preview = {path:string;title:string;section:string;description:string;aliases:string[]};
let indexPromise:Promise<Preview[]>|undefined;
const cache = new Map<string,{title:string;origin:string;body:HTMLElement;canonical:string;external?:boolean;expand?:()=>Promise<void>}>();
function previews():Promise<Preview[]> {
  if(!indexPromise) indexPromise=fetch('/preview-index.json').then(r=>{if(!r.ok)throw new Error('Preview index unavailable');return r.json();}).catch(error=>{indexPromise=undefined;throw error;});
  return indexPromise;
}
const isEntry=(pathname:string)=>/^\/(profane|sacred|dictionary|projects)\/[a-z0-9-]+\/?$/.test(pathname);
function referenceTarget(anchor:HTMLAnchorElement):{kind:'internal'|'wiki';url:string}|null {
  if(anchor.hasAttribute('data-full-page')||anchor.hasAttribute('download'))return null;
  try {
    const url=new URL(anchor.href,location.href);
    if(url.origin===location.origin && isEntry(url.pathname)) {
      if(url.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'')&&url.hash) return null;
      return {kind:'internal',url:url.pathname.replace(/\/$/,'')+'/'+url.hash};
    }
    const match=url.hostname.match(/^([a-z]{2,3}(?:-[a-z]+)?)\.wikipedia\.org$/);
    if(url.protocol==='https:'&&match&&url.pathname.startsWith('/wiki/')&&!url.pathname.slice(6).includes(':'))return{kind:'wiki',url:url.href};
  }catch{}
  return null;
}
function activeAnchor(target:EventTarget|null):HTMLAnchorElement|null {
  if(!(target instanceof Element))return null;
  const anchor=target.closest<HTMLAnchorElement>('#entry-body a, #reference-content a, .connected a');
  return anchor&&referenceTarget(anchor)?anchor:null;
}
const tip=$('#reference-tooltip');
let tipTimer:number|undefined,hideTimer:number|undefined,tipAnchor:HTMLAnchorElement|null=null,tipEpoch=0;
function hideTip() {
  clearTimeout(tipTimer);clearTimeout(hideTimer);tipEpoch++;
  tip.hidden=true;if(tipAnchor)tipAnchor.removeAttribute('aria-describedby');tipAnchor=null;
}
function scheduleTip(anchor:HTMLAnchorElement) {
  hideTip();
  if(!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
  const target=referenceTarget(anchor);
  if(!target||target.kind!=='internal')return;
  tipAnchor=anchor;
  const epoch=tipEpoch;
  tipTimer=window.setTimeout(async()=>{
    try{
      const data=(await previews()).find(p=>p.path===target.url.split('#')[0]);
      if(!data||epoch!==tipEpoch||tipAnchor!==anchor||!anchor.isConnected)return;
      $('[data-tip-kind]').textContent=data.section;$('[data-tip-title]').textContent=data.title;$('[data-tip-description]').textContent=data.description;
      tip.dataset.section=data.section;tip.hidden=false;
      const rect=anchor.getBoundingClientRect();const box=tip.getBoundingClientRect();
      let top=rect.bottom+8;if(top+box.height>innerHeight-12)top=Math.max(12,rect.top-box.height-8);
      tip.style.top=top+'px';tip.style.left=Math.max(12,Math.min(rect.left,innerWidth-box.width-12))+'px';
      anchor.setAttribute('aria-describedby',tip.id);
    }catch{hideTip();}
  },220);
}
function delayHide(){ clearTimeout(hideTimer);hideTimer=window.setTimeout(hideTip,150);}
document.addEventListener('pointerover',e=>{const a=activeAnchor(e.target);if(a&&!(e.relatedTarget instanceof Node&&a.contains(e.relatedTarget)))scheduleTip(a);});
document.addEventListener('pointerout',e=>{const a=activeAnchor(e.target);if(a&&!(e.relatedTarget instanceof Node&&a.contains(e.relatedTarget)))delayHide();});
tip.addEventListener('pointerenter',()=>clearTimeout(hideTimer));tip.addEventListener('pointerleave',hideTip);
document.addEventListener('focusin',e=>{const a=activeAnchor(e.target);if(a)scheduleTip(a);});
document.addEventListener('focusout',e=>{if(activeAnchor(e.target))hideTip();});
window.addEventListener('scroll',hideTip,{passive:true});window.addEventListener('resize',hideTip);

const panel=$('#reference-panel'); const backdrop=$('#reference-backdrop'); const scroll=$('.reference-scroll',panel);
const content=$('#reference-content'); const status=$('.reference-status');const title=$('#reference-title');
const canonical=$<HTMLAnchorElement>('[data-ref-canonical]');const back=$<HTMLButtonElement>('[data-ref-back]');const forward=$<HTMLButtonElement>('[data-ref-forward]');
const close=$<HTMLButtonElement>('[data-ref-close]');const modalMedia=matchMedia('(max-width: 1449px)');
type Target={kind:'internal'|'wiki';url:string;scroll:number};
let historyItems:Target[]=[];let historyIndex=-1;let controller:AbortController|undefined;let requestEpoch=0;let returnFocus:HTMLElement|null=null;let currentScroll=0;let hasModal=false;
function modalState() {
  root.classList.toggle('reference-open',!panel.hidden);
  hasModal=!panel.hidden&&modalMedia.matches;
  backdrop.hidden=!hasModal;
  if(hasModal){ panel.setAttribute('aria-modal','true');root.style.overflow='hidden'; }
  else{ panel.removeAttribute('aria-modal');root.style.overflow=''; }
}
modalMedia.addEventListener('change',modalState);
function closePanel(){
  requestEpoch++;controller?.abort();panel.hidden=true;modalState();hideTip();
  historyItems=[];historyIndex=-1;
  returnFocus?.focus({preventScroll:true});window.scrollTo(0,currentScroll);returnFocus=null;
}
function navState(){back.disabled=historyIndex<=0;forward.disabled=historyIndex>=historyItems.length-1;}
function showPanel(target:Omit<Target,'scroll'>,anchor:HTMLElement){
  hideTip();
  if(panel.hidden){returnFocus=anchor;currentScroll=window.scrollY;panel.hidden=false;modalState();}
  else if(historyIndex>=0)historyItems[historyIndex].scroll=scroll.scrollTop;
  historyItems=historyItems.slice(0,historyIndex+1);historyItems.push({...target,scroll:0});historyIndex++;
  close.focus({preventScroll:true});void renderReference();
}
function moveHistory(step:number){if(historyIndex+step<0||historyIndex+step>=historyItems.length)return;historyItems[historyIndex].scroll=scroll.scrollTop;historyIndex+=step;void renderReference();}
close.addEventListener('click',closePanel);backdrop.addEventListener('click',closePanel);back.addEventListener('click',()=>moveHistory(-1));forward.addEventListener('click',()=>moveHistory(1));
function safeClone(element:Element, url:string):HTMLElement {
  // The fragment is our own generated Markdown; remove all executable/interactive injected elements.
  const node=document.importNode(element,true) as HTMLElement;
  node.removeAttribute('id');
  node.querySelectorAll('script,style,iframe,object,embed,form,input,button,textarea,select,link,meta,svg,math,video,audio').forEach(e=>e.remove());
  const ids=new Map<string,string>();
  node.querySelectorAll<HTMLElement>('[id]').forEach(e=>{ const id=e.id;const next='ref-'+id;ids.set(id,next);e.id=next; });
  node.querySelectorAll('*').forEach(e=>{
    for(const attr of [...e.attributes]) {
      if(/^on/i.test(attr.name)||['style','srcdoc','srcset','formaction'].includes(attr.name))e.removeAttribute(attr.name);
      if(attr.name==='src'||attr.name==='href'){
        if(attr.name==='src'&&!/^(IMG)$/i.test(e.tagName)){e.removeAttribute(attr.name);continue;}
        try{
          if(attr.name==='href'&&attr.value.startsWith('#')&&ids.has(attr.value.slice(1))){e.setAttribute('href','#'+ids.get(attr.value.slice(1)));continue;}
          const u=new URL(attr.value,url);
          if(!['http:','https:'].includes(u.protocol)||attr.name==='src'&&u.origin!==location.origin){e.removeAttribute(attr.name);continue;}
          e.setAttribute(attr.name,u.href);
        }catch{e.removeAttribute(attr.name);}
      }
    }
  });
  return node;
}
async function internalReference(url:string,signal:AbortSignal){
  const u=new URL(url,location.href);const path=u.pathname;
  const list=await previews();const entry=list.find(e=>e.path===path);
  if(!entry)throw new Error('This reference is not published.');
  const result=await fetch(path,{signal,credentials:'same-origin'});if(!result.ok)throw new Error('Reference could not be opened.');
  const page=new DOMParser().parseFromString(await result.text(),'text/html');const article=page.querySelector('#entry-body');if(!article)throw new Error('Missing reading content.');
  return {title:entry.title,origin:entry.section,body:safeClone(article,u.href),canonical:u.href};
}
async function wikipediaExtract(url:string,intro:boolean,signal:AbortSignal) {
  const u=new URL(url);
  if(!/^([a-z]{2,3}(?:-[a-z]+)?)\.wikipedia\.org$/.test(u.hostname)||u.protocol!=='https:')throw new Error('Unsupported source');
  const term=decodeURIComponent(u.pathname.slice(6)).replaceAll('_',' ');
  const endpoint=new URL('/w/api.php',u.origin);const params={action:'query',prop:'extracts|info',inprop:'url',explaintext:'1',redirects:'1',titles:term,format:'json',formatversion:'2',origin:'*',...(intro?{exintro:'1'}:{})};
  endpoint.search=new URLSearchParams(params).toString();
  const response=await fetch(endpoint,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw new Error('Wikipedia is unavailable ('+response.status+').');
  const json=await response.json();const page=json.query?.pages?.[0];
  if(!page||page.missing||typeof page.extract!=='string'||!page.extract.trim()||typeof page.title!=='string')throw new Error('No available article extract.');
  return {title:page.title,extract:page.extract.slice(0,150000),origin:u.origin,canonical:u.href};
}
function wikipediaBody(data:Awaited<ReturnType<typeof wikipediaExtract>>,full:boolean) {
  const body=document.createElement('div');
  for(const block of data.extract.split(/\n+/).filter(Boolean)){
    const heading=full&&block.match(/^={2,4}\s*(.*?)\s*={2,4}$/);
    const el=document.createElement(heading?'h3':'p');el.textContent=heading?heading[1]:block;body.append(el);
  }
  const attribution=document.createElement('p');attribution.className='attribution';attribution.append('Text from Wikipedia, contributors; ');
  const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by-sa/4.0/';license.textContent='CC BY-SA 4.0';license.dataset.fullPage='';attribution.append(license,' · ');
  const history=document.createElement('a');history.href=data.origin+'/w/index.php?title='+encodeURIComponent(data.title)+'&action=history';history.textContent='Article history';history.dataset.fullPage='';attribution.append(history,'. Extract may differ from the original formatting.');
  body.append(attribution);
  return body;
}
async function renderReference(){
  const item=historyItems[historyIndex];if(!item)return;
  controller?.abort();controller=new AbortController();const signal=controller.signal;const epoch=++requestEpoch;
  const timeout=window.setTimeout(()=>controller?.abort('timeout'),12000);
  navState();content.replaceChildren();status.textContent='Loading reference…';title.textContent='Reference';$('[data-ref-origin]').textContent=item.kind==='wiki'?'Wikipedia':'Archive';
  canonical.href=new URL(item.url,location.href).href;canonical.textContent=item.kind==='wiki'?'Open original on Wikipedia →':'Open full page →';
  try {
    const key=item.kind+':'+item.url.split('#')[0];
    if(item.kind==='internal'){
      let data=cache.get(key);
      if(!data){data=await internalReference(item.url,signal);cache.set(key,data);}
      if(epoch!==requestEpoch||signal.aborted)return;
      title.textContent=data.title;panel.dataset.section=data.origin;$('[data-ref-origin]').textContent=data.origin;content.append(data.body.cloneNode(true));status.textContent='';
    }else{
      const data=await wikipediaExtract(item.url,true,signal);
      if(epoch!==requestEpoch||signal.aborted)return;
      title.textContent=data.title;panel.dataset.section='dictionary';const body=wikipediaBody(data,false);content.append(body);
      const expand=document.createElement('button');expand.className='panel-button';expand.type='button';expand.textContent='Read available article text here';content.prepend(expand);
      expand.addEventListener('click',async()=>{
        expand.disabled=true;status.textContent='Loading available article text…';
        const expansionController=new AbortController();controller=expansionController;const timer=window.setTimeout(()=>expansionController.abort(),12000);
        try{
          const full=await wikipediaExtract(item.url,false,expansionController.signal);
          if(epoch!==requestEpoch||expansionController.signal.aborted)return;
          content.replaceChildren(wikipediaBody(full,true));status.textContent='Wikipedia text extract · formatting simplified';scroll.scrollTop=0;
        }catch{if(epoch===requestEpoch){status.textContent='Expanded text unavailable. The summary and original source remain available.';expand.disabled=false;}}finally{clearTimeout(timer);}
      });
    }
    if(epoch!==requestEpoch)return;
    status.textContent='';scroll.scrollTop=item.scroll;
    const hash=item.url.split('#')[1];if(hash&&item.scroll===0){const target=content.querySelector('#'+CSS.escape('ref-'+hash));target?.scrollIntoView({block:'start'});}
  }catch(error){
    if(epoch!==requestEpoch)return;
    status.textContent=signal.aborted?'The reference timed out.':'Could not load this reference.';
    const retry=document.createElement('button');retry.type='button';retry.className='panel-button';retry.textContent='Retry';retry.addEventListener('click',()=>void renderReference());content.append(retry);
  }finally{clearTimeout(timeout);}
}
document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const a=activeAnchor(event.target);if(!a)return;
  const target=referenceTarget(a);if(!target)return;
  event.preventDefault();showPanel(target,a);
});

const searchDialog=$<HTMLDialogElement>('#search-dialog'), searchInput=$<HTMLInputElement>('#search-input'), searchSection=$<HTMLSelectElement>('#search-section'),results=$('#search-results'),searchStatus=$('#search-status');
type SearchHit={id:string;data:()=>Promise<{url:string;excerpt:string;meta:{title?:string;aliases?:string};filters?:Record<string,string[]>}>};
type SearchApi={init:()=>Promise<void>;search:(q:string,options?:object)=>Promise<{results:SearchHit[]}>};
let pagefindPromise:Promise<SearchApi>|undefined;let searchEpoch=0;let searchTimer:number|undefined;
async function pagefind(){
  if(!pagefindPromise){const path='/pagefind/pagefind.js';pagefindPromise=import(/* @vite-ignore */path).then(async m=>{await m.init();return m as SearchApi;}).catch(err=>{pagefindPromise=undefined;throw err;});}
  return pagefindPromise;
}
function openSearch(){hideTip();if(!searchDialog.open){searchDialog.showModal();searchInput.focus();void pagefind().catch(()=>{searchStatus.textContent='Search index is unavailable. Use the section indexes.';});}}
$('[data-search-open]').addEventListener('click',openSearch);$('[data-search-close]').addEventListener('click',()=>searchDialog.close());
searchDialog.addEventListener('click',e=>{if(e.target===searchDialog)searchDialog.close();});
function scheduleSearch(){clearTimeout(searchTimer);const epoch=++searchEpoch;searchTimer=window.setTimeout(()=>void runSearch(epoch),150);}
searchInput.addEventListener('input',scheduleSearch);searchSection.addEventListener('change',scheduleSearch);
async function runSearch(epoch:number){
  const query=searchInput.value.trim();results.replaceChildren();if(!query){searchStatus.textContent='Type to search published entries.';return;}
  searchStatus.textContent='Searching…';
  try {
    if((await previews()).length===0){if(epoch===searchEpoch)searchStatus.textContent='No published entries yet.';return;}
    const engine=await pagefind();const response=await engine.search(query,searchSection.value?{filters:{section:searchSection.value}}:{});
    const data=await Promise.all(response.results.slice(0,20).map(hit=>hit.data()));
    if(epoch!==searchEpoch)return;
    searchStatus.textContent=response.results.length===0?'No matching entries.':response.results.length+' result'+(response.results.length===1?'':'s');
    for(const result of data){
      const u=new URL(result.url,location.href);if(u.origin!==location.origin||!isEntry(u.pathname))continue;
      const li=document.createElement('li'),a=document.createElement('a'),caption=document.createElement('div'),heading=document.createElement('strong'),p=document.createElement('p');
      a.href=u.href;caption.className='eyebrow';caption.textContent=result.filters?.section?.[0]||u.pathname.split('/')[1];heading.textContent=result.meta.title||u.pathname.split('/')[2];p.textContent=new DOMParser().parseFromString(result.excerpt,'text/html').body.textContent;
      a.append(caption,heading,p);li.append(a);results.append(li);
    }
  }catch{if(epoch===searchEpoch)searchStatus.textContent='Search index is unavailable. Use the section indexes.';}
}
searchDialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    const links=[searchInput,...results.querySelectorAll<HTMLAnchorElement>('a')];
    const idx=links.indexOf(document.activeElement as HTMLAnchorElement);
    if(idx<0)return;e.preventDefault();links[(idx+(e.key==='ArrowDown'?1:-1)+links.length)%links.length]?.focus();
  }else if(e.key==='Enter'&&document.activeElement===searchInput){const first=results.querySelector<HTMLAnchorElement>('a');if(first){e.preventDefault();location.href=first.href;}}
});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();return;}
  if(e.key==='Escape'){hideTip();if(!searchDialog.open&&!panel.hidden){e.preventDefault();closePanel();}}
  if(e.key==='Tab'&&hasModal&&!searchDialog.open){
    const focusable=[...panel.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input,select,[tabindex="0"]')].filter(el=>el.getClientRects().length>0);
    if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){e.preventDefault();last?.focus();}else if(!e.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){e.preventDefault();first?.focus();}
  }
});
let noticeTimer:number|undefined;
function notice(message:string){const el=$('#notice');el.textContent=message;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=window.setTimeout(()=>{el.hidden=true;},2200);}
$('[data-share]')?.addEventListener('click',async()=>{
  const url=location.origin+location.pathname;
  try {if(navigator.share){await navigator.share({title:document.title,url});return;}if(navigator.clipboard){await navigator.clipboard.writeText(url);notice('Link copied');return;}}catch(err){if(err instanceof DOMException&&err.name==='AbortError')return;}
  prompt('Copy this link',url);
});

export {};
