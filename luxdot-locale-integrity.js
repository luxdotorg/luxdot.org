/* Locale integrity: exact local translations, bounded shared caches, no user text transmission. */
(()=>{'use strict';
if(window.LuxLocaleIntegrity)return;
const d=document,script=new URL(d.currentScript.src,location.href);
const langs='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const norm=s=>String(s??'').replace(/\s+/gu,' ').trim();
const arabic=/[\u0621-\u064A\u0671-\u06D3]/u,cache=new Map(),indexCache=new Map(),failures=new Map();
const RETRY_DELAYS=[5000,15000,60000],MAX_AUTO_ATTEMPTS=3;
const skip='script,style,noscript,svg,canvas,iframe,audio,video,code,pre,kbd,samp,form,input,textarea,select,option,[contenteditable],[hidden],[aria-hidden=true],[data-lux-original],[data-lux-private],[data-lux-private-page],[data-lux-local-vault],[data-lux-bi-ignore],.lux-bi-secondary,.lux-header-43108,#lux-language-status,#lux-bi-coverage,header,nav,footer,#luxdot-radio-dock,#luxdot-route-bar,#luxSearchOverlay';
const candidate='p,h1,h2,h3,h4,h5,h6,li,dt,dd,td,th,figcaption,caption,button,a,summary,label,span,strong,b,small,[data-lx2-label]';
const mainSelector='main,[role=main],[data-lux-native-content]';
const privatePaths=new Set('removing-harm-way corrections contact participate support person-record radio-studio report-verify ruqayya-green-journey living-book academy knowledge-workbench kaizen-observatory common-ground sls-system sls-spectrum nabd human-systems-lab human-systems-field-lab human-systems-simulation human-systems-observatory environment-sustainability pet-galaxy'.split(' '));
const sensitive=()=>location.pathname.toLowerCase().split('/').filter(Boolean).map(x=>x.replace(/\.html$/,'')).some(x=>/^(?:admin|guardian|account|login|harm|witness)(?:-|$)/.test(x)||privatePaths.has(x))||!!d.querySelector('[data-lux-private-page],[data-lux-local-vault],input[type=password],form input[type=email],form input[type=tel],form input[type=file],main textarea,main [contenteditable=true],main input[type=file],main input[type=email],main input[type=tel]');
const current=()=>{const q=new URLSearchParams(location.search).get('lang'),stored=window.LuxLang?.get?.();return langs.includes(q)?q:langs.includes(stored)?stored:langs.includes(d.documentElement.lang)?d.documentElement.lang:'ar'};
const pagePath=()=>location.pathname.replace(/^\/+|\/+$/g,'')||'index.html';
function validResource(file,v){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 if(file.includes('content-locales/'))return !!v.strings&&typeof v.strings==='object'&&!Array.isArray(v.strings);
 if(file.includes('locale-corrections'))return !!v.pages&&typeof v.pages==='object'&&!Array.isArray(v.pages);
 return Object.keys(v).length>0;
}
function read(file){
 const failed=failures.get(file);
 if(cache.has(file)&&(!failed||failed.retryAt>Date.now()))return cache.get(file);
 // A failed response remains cached during its cooldown. Only one request may
 // be in flight for a file, even when several panels are refreshed at once.
 failures.delete(file);
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
 const p=Promise.resolve().then(()=>fetch(new URL(file,script),{credentials:'same-origin',signal:controller.signal})).then(r=>{if(!r.ok)throw Error('missing local dictionary');return r.json()}).then(v=>{if(!validResource(file,v))throw Error('invalid local dictionary');return v}).catch(()=>{
  const attempts=(failed?.attempts||0)+1,delay=RETRY_DELAYS[Math.min(attempts-1,RETRY_DELAYS.length-1)];
  failures.set(file,{attempts,retryAt:Date.now()+delay});return {};
 }).finally(()=>clearTimeout(timeout));
 cache.set(file,p);return p;
}
function dictionaryFiles(l){return ['data/bilingual/ar.json',...(l==='en'||l==='ar'?[]:['data/bilingual/'+l+'.json']),'data/content-locales/index.json?v=17','data/locale-corrections.json?v=6']}
function retryAt(files,automatic=false){return Math.min(Infinity,...files.map(f=>failures.get(f)).filter(x=>x&&(!automatic||x.attempts<MAX_AUTO_ATTEMPTS)).map(x=>x.retryAt))}
function unique(pairs){const m=new Map();for(const [a,b] of pairs){const k=norm(a),v=norm(b);if(!k||!v)continue;if(!m.has(k))m.set(k,v);else if(m.get(k)!==v)m.set(k,null)}return m}
function visible(e,editorial=false){
 // Only explicitly keyed leaves in a verified editorial main may traverse its local header/nav.
 const blocked=editorial?skip.replace(',header,nav,footer,',',footer,'):skip;
 if(!e||e.closest(blocked))return false;
 const style=getComputedStyle(e);
 if(style.display==='none'||style.visibility==='hidden'||style.visibility==='collapse')return false;
 return e.getClientRects().length>0||style.display==='contents';
}
function activeRoots(){const roots=[...d.querySelectorAll(mainSelector)].filter(visible);return roots.filter(e=>!roots.some(other=>other!==e&&other.contains(e)))}
const setAttr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
function mark(e,l,en){setAttr(e,'lang',l);setAttr(e,'dir',['ar','he','fa'].includes(l)?'rtl':'ltr');setAttr(e,'data-lux-localized',l);setAttr(e,'translate','no');if(en)setAttr(e,'data-lux-bi-english',en);if(e.hasAttribute('data-lux-fallback-lang'))e.removeAttribute('data-lux-fallback-lang')}
function setText(e,v,l,en){if(norm(e.textContent)!==norm(v))e.textContent=v;mark(e,l,en)}
function validLocaleRow(row,l){return row&&typeof row[l]==='string'&&norm(row[l])}
// Paired dossiers retain an Arabic and English source leaf for each instance.
// Source-keyed options and placeholders are plain controls, never user-entered values.
const uiLabel=(row,l)=>d.documentElement.dataset.luxBilingual==='on'&&l!=='en'&&row[l]!==row.en?row[l]+' · '+row.en:row[l];
const uiValue=e=>e.matches('input[data-lux-ui-attribute="placeholder"]')?e.getAttribute('placeholder'):e.textContent;
function applyUi(e,row,l){
 if(!validLocaleRow(row,l)||!validLocaleRow(row,'en')||!e.matches('option[value],input[data-lux-ui-attribute="placeholder"]'))return;
 const value=uiLabel(row,l);
 if(e.tagName==='INPUT')setAttr(e,'placeholder',value);else if(e.textContent!==value)e.textContent=value;
 setAttr(e,'data-lux-ui-localized',l);setAttr(e,'lang',l);setAttr(e,'dir',['ar','he','fa'].includes(l)?'rtl':'ltr');
}
function pairedComplete(main,keys,active,alts,meta,pack,l,ui=[]){
 const total=Number(main.dataset.luxEditorialCount),altCount=Number(main.dataset.luxEditorialAltCount);
 const rowFor=k=>pack.strings?.[k]?.translations,valid=k=>langs.every(t=>validLocaleRow(rowFor(k),t));
 if(!total||keys.length!==total||active.length*2!==total||alts.length!==altCount||ui.length!==Number(main.dataset.luxEditorialUiCount||0)||!meta||!valid(main.dataset.luxMetaKey))return false;
 if(!keys.every(e=>!e.children.length&&valid(e.dataset.luxContentKey)))return false;
 return active.every(e=>e.dataset.luxLocalized===l&&norm(e.textContent)===norm(rowFor(e.dataset.luxContentKey)[l]))&&
  alts.every(e=>valid(e.dataset.luxAltKey)&&e.dataset.luxLocalizedAlt===l&&norm(e.getAttribute('alt'))===norm(rowFor(e.dataset.luxAltKey)[l]))&&
  ui.every(e=>valid(e.dataset.luxUiKey)&&e.dataset.luxUiLocalized===l&&norm(uiValue(e))===norm(uiLabel(rowFor(e.dataset.luxUiKey),l)))&&
  norm(meta.getAttribute('content'))===norm(rowFor(main.dataset.luxMetaKey)[l]);
}
function curatedMap(page,l){
 const m=new Map();
 for(const [a,row] of Object.entries(page)){
  if(!validLocaleRow(row,l))continue;
  for(const key of new Set([norm(a),norm(a).replace(/[.。]$/u,'')])){
   if(!m.has(key))m.set(key,row);else if(m.get(key)?.[l]!==row[l])m.set(key,null);
  }
  // Existing translations are also valid, unambiguous exact lookup sources.
  if(l!=='en'&&row.en){const key=norm(row.en);if(!m.has(key))m.set(key,row);else if(m.get(key)?.[l]!==row[l])m.set(key,null)}
 }
 return m;
}
function correctionsFor(doc,path){
 const routes=new Set([path,path+'.html',path+'/index.html']);
 const result={};
 // The shared corpus is allowlisted by exact, audited source page.
 for(const [a,entry] of Object.entries(doc.shared||{}))
  if(Array.isArray(entry.pages)&&entry.pages.some(p=>routes.has(p)))result[a]=entry.translations;
 const page=doc.pages?.[path]||doc.pages?.[path+'.html']||doc.pages?.[path+'/index.html']||{};
 // Page-specific editorial translations always take precedence.
 return {...result,...page};
}
function curatedMatch(map,raw){
 const key=norm(raw);return map.has(key)?map.get(key):map.get(key.replace(/[.。]$/u,''));
}
async function dictionaries(l,path){
 const key=l+'|'+path,old=indexCache.get(key);
 if(old&&old.retryAt>Date.now())return old.promise;
 const files=dictionaryFiles(l),entry={retryAt:Infinity,promise:null};
 const p=Promise.all([read(files[0]),l==='en'||l==='ar'?Promise.resolve({}):read(files[1]),read(files[files.length-2]),read(files[files.length-1])]).then(([ar,target,pack,corrections])=>{
  const page=correctionsFor(corrections,path);
  const arToEn=unique(Object.entries(ar)),enToTarget=unique(Object.entries(l==='ar'?ar:target).map(([v,en])=>[en,v]));
  const rows=Object.fromEntries(Object.entries(page).map(([a,r])=>[a,{ar:a,...r}]));
  entry.retryAt=retryAt(files);
  return {arToEn,enToTarget,pack,curated:curatedMap(rows,l),complete:entry.retryAt===Infinity};
 }).catch(()=>{entry.retryAt=Date.now()+RETRY_DELAYS[0];return null});
 entry.promise=p;indexCache.set(key,entry);return p;
}
function profileResult(main){return {exact:0,remainingArabic:null,profile:main.dataset.luxProfileTopicStatus||'source'}}
function process(main,l,index){
 if(main.hasAttribute('data-lux-profile28'))return profileResult(main);
 const {arToEn,enToTarget,pack,curated}=index,edits=[],reserved=new Set(),visibility=new WeakMap();
 const shown=e=>{if(!e)return false;if(!visibility.has(e))visibility.set(e,visible(e));return visibility.get(e)};
 const match=v=>curatedMatch(curated,v);
 const targetFor=en=>l==='en'?en:enToTarget.get(en);
 const editorial=main.dataset.luxLocalEditorial==='au',partial=main.dataset.luxLocalEditorial==='partial',paired=main.dataset.luxLocalEditorial==='paired',keys=[...main.querySelectorAll('[data-lux-content-key]')];
 // Only the active authored leaf is rendered; the other source remains available.
 const active=paired?keys.filter(e=>e.classList.contains(l==='ar'?'hsl-ar':'hsl-en')):keys;
 if(paired){main.classList.toggle('hsl-english',l!=='ar');setAttr(main,'lang',l);setAttr(main,'dir',['ar','he','fa'].includes(l)?'rtl':'ltr')}

 // Collect all reads before writes to avoid forced layout on each translated element.
 for(const e of active){
  if((!paired&&!((editorial||partial)?visible(e,true):shown(e)))||e.children.length)continue;
  const row=pack.strings?.[e.dataset.luxContentKey]?.translations;
  if(validLocaleRow(row,l)){reserved.add(e);if(norm(e.textContent)!==norm(row[l])||e.dataset.luxLocalized!==l)edits.push(()=>setText(e,row[l],l,row.en))}
 }
 if(curated.size){
  const w=d.createTreeWalker(main,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){
   const e=n.parentElement;if(!e||!shown(e)||e.closest('[data-lux-content-key]'))continue;
   const row=match(n.nodeValue);if(!validLocaleRow(row,l)||norm(n.nodeValue)===norm(row[l]))continue;
   const node=n,v=n.nodeValue,leaf=e.children.length===0&&e.childNodes.length===1;
   if(leaf)reserved.add(e);
   edits.push(()=>{if(node.nodeValue!==v||!node.isConnected)return;node.nodeValue=v.replace(v.trim(),()=>row[l]);if(leaf)mark(e,l,row.en)});
  }
  for(const e of main.querySelectorAll('[alt],[aria-label],[title]'))if(shown(e))for(const attr of ['alt','aria-label','title']){
   const raw=e.getAttribute(attr),row=match(raw);if(validLocaleRow(row,l)&&raw!==row[l])edits.push(()=>{if(e.getAttribute(attr)===raw)setAttr(e,attr,row[l])});
  }
 }
 for(const e of main.querySelectorAll(candidate)){
  if(reserved.has(e)||e.children.length||!shown(e)||e.hasAttribute('data-lux-content-key')||e.dataset.luxLocalized===l)continue;
  const raw=norm(e.textContent);if(!raw||raw.length<2)continue;
  let en=e.dataset.luxLocalized&&e.dataset.luxLocalized!==l&&e.dataset.luxBiEnglish||null;
  // A known fallback can be replaced locally even on data-lx2-label modules.
  if(!en&&e.dataset.luxFallbackLang==='en')en=raw;
  else if(!en&&e.hasAttribute('data-lx2-label'))continue;
  else if(!en&&arabic.test(raw)&&l!=='ar'&&!e.closest('[lang="fa"]'))en=arToEn.get(raw);
  if(!en&&l!=='en'&&e.closest('[data-lux-fallback-lang="en"],[lang="en"]'))en=raw;
  if(!en)continue;
  const v=targetFor(en);
  if(v&&v!==raw){edits.push(()=>{if(norm(e.textContent)===raw)setText(e,v,l,en)})}
 }
 const count=edits.length;for(const edit of edits)edit();
 if(partial||paired){
  const title=[...main.querySelectorAll('h1 [data-lux-content-key]')].find(e=>e.dataset.luxLocalized===l&&visible(e,true));
  if(title)d.title=title.textContent+' · LuxDot';
 }
 if(paired){
  const alts=[...main.querySelectorAll('img[data-lux-alt-key]')],meta=d.head.querySelector('meta[name=description]');
  for(const image of alts){
   const row=pack.strings?.[image.dataset.luxAltKey]?.translations;
   if(validLocaleRow(row,l)){setAttr(image,'alt',row[l]);setAttr(image,'lang',l);setAttr(image,'translate','no');setAttr(image,'data-lux-localized-alt',l)}
  }
  const ui=[...main.querySelectorAll('[data-lux-ui-key]')];
  for(const e of ui)applyUi(e,pack.strings?.[e.dataset.luxUiKey]?.translations,l);
  const row=pack.strings?.[main.dataset.luxMetaKey]?.translations;
  if(meta&&validLocaleRow(row,l))setAttr(meta,'content',row[l]);
  if(index.complete&&pairedComplete(main,keys,active,alts,meta,pack,l,ui)){
   const changed=main.dataset.luxLocalPage!=='all'||main.dataset.luxEditorialLocale!==l;
   setAttr(main,'data-lux-local-page','all');setAttr(main,'data-lux-editorial-locale',l);
   if(changed)d.dispatchEvent(new CustomEvent('luxdot-editorial-localized'));
  }else{main.removeAttribute('data-lux-local-page');main.removeAttribute('data-lux-editorial-locale')}
 }
 if(editorial){
  // Do not certify a partial, malformed, missing or stale pack as local editorial content.
  const complete=index.complete&&keys.length===Number(main.dataset.luxEditorialCount)&&keys.length>0&&keys.every(e=>{
   const row=pack.strings?.[e.dataset.luxContentKey]?.translations;
   return !e.children.length&&langs.every(t=>validLocaleRow(row,t))&&e.dataset.luxLocalized===l&&norm(e.textContent)===norm(row[l]);
  });
  if(complete){
   const changed=main.dataset.luxLocalPage!=='all'||main.dataset.luxEditorialLocale!==l;
   setAttr(main,'data-lux-local-page','all');
   setAttr(main,'data-lux-editorial-locale',l);
   const title=main.querySelector('h1[data-lux-content-key]'),lead=main.querySelector('.lead[data-lux-content-key],.lead [data-lux-content-key]');
   if(title)d.title=title.textContent+' · LuxDot';
   if(lead&&d.head.querySelector('meta[name=description]'))setAttr(d.head.querySelector('meta[name=description]'),'content',lead.textContent);
   if(changed)d.dispatchEvent(new CustomEvent('luxdot-editorial-localized'));
  }else{
   main.removeAttribute('data-lux-local-page');
   main.removeAttribute('data-lux-editorial-locale');
  }
 }

 let remainingArabic=null;
 if(l==='en'){
  remainingArabic=0;const w=d.createTreeWalker(main,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode())if(arabic.test(n.nodeValue)&&visible(n.parentElement))remainingArabic++;
  setAttr(main,'data-lux-locale-integrity',remainingArabic?'partial':'no-visible-arabic-detected');
  setAttr(main,'data-lux-arabic-residue',String(remainingArabic));
 }
 let visibleFallbacks=0;
 for(const e of main.querySelectorAll('[data-lux-fallback-lang]'))if(visible(e)&&e.dataset.luxFallbackLang!==l)visibleFallbacks++;
 return {exact:count,remainingArabic,visibleFallbacks};
}
let inFlight=null,scheduled=false,observer=null,timer,recoveryTimer;
function queueRecovery(l,path){clearTimeout(recoveryTimer);const next=retryAt(dictionaryFiles(l),true);if(Number.isFinite(next))recoveryTimer=setTimeout(()=>{if(l===current()&&path===pagePath()&&!sensitive())schedule()},Math.max(0,next-Date.now()))}
async function apply(l=current(),provided=null){
 if(!langs.includes(l)||l!==current()||sensitive())return {exact:0,remainingArabic:null};
 const roots=activeRoots();if(!roots.length&&provided&&provided!==d.body&&visible(provided))roots.push(provided);
 if(!roots.length)return {exact:0,remainingArabic:null};
 if(roots.every(e=>e.hasAttribute('data-lux-profile28')))return profileResult(roots[0]);
 const path=pagePath();
 if(inFlight?.language===l&&inFlight?.path===path)return inFlight.promise;
 const task=(async()=>{
  const idx=await dictionaries(l,path);
  if(!idx||l!==current()||path!==pagePath()||sensitive())return {exact:0,remainingArabic:null};
  // Re-resolve the active panel after async loads; never localize the stale hidden panel.
  const actual=activeRoots();if(!actual.length&&provided&&provided!==d.body&&visible(provided))actual.push(provided);
  const results=actual.map(e=>process(e,l,idx));queueRecovery(l,path);
  return {exact:results.reduce((n,r)=>n+r.exact,0),remainingArabic:l==='en'&&results.some(r=>r.remainingArabic!==null)?results.reduce((n,r)=>n+(r.remainingArabic||0),0):null,visibleFallbacks:results.reduce((n,r)=>n+(r.visibleFallbacks||0),0)};
 })();
 inFlight={language:l,path,promise:task};try{return await task}finally{if(inFlight?.promise===task)inFlight=null;if(scheduled){scheduled=false;schedule()}}
}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>{if(inFlight){scheduled=true;return}void apply().catch(()=>{})},180)}
function relevant(m){const e=m.target.nodeType===1?m.target:m.target.parentElement;if(!e)return false;
 const keyed=e.closest('[data-lux-content-key]')&&e.closest('[data-lux-local-editorial=au],[data-lux-local-editorial=partial],[data-lux-local-editorial=paired]');
 if(e.closest(keyed?skip.replace(',header,nav,footer,',',footer,'):skip))return false;
 if(e.closest(mainSelector))return true;
 if(m.type==='attributes'&&e.querySelector?.(mainSelector))return true;
 return [...(m.addedNodes||[]),...(m.removedNodes||[])].some(n=>n.nodeType===1&&(n.matches(mainSelector)||n.querySelector?.(mainSelector)));
}
function boot(){if(sensitive()||!d.body)return;schedule();observer=new MutationObserver(records=>{if(records.some(relevant))schedule()});observer.observe(d.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-locale','data-lang-panel','open']});}
window.LuxLocaleIntegrity={apply};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
d.addEventListener('luxdot-content-language-ready',schedule);d.addEventListener('luxdot-bilingual-change',schedule);
if(d.querySelector('[data-lux-ui-key]'))new MutationObserver(schedule).observe(d.documentElement,{attributes:true,attributeFilter:['data-lux-bilingual']});d.addEventListener('luxdot-language-ready',schedule);
})();
