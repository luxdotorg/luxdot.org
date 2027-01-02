'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('luxdot-locale-integrity.js','utf8');
const read=f=>fs.readFileSync(f,'utf8');
const profile={dataset:{luxProfileTopicStatus:'translated'},closest:()=>null,getClientRects:()=>[1],contains:()=>false,hasAttribute:k=>k==='data-lux-profile28'};
const hidden={closest:()=>({hidden:true}),getClientRects:()=>[],contains:()=>false};
const listeners={},window={LuxLang:{get:()=> 'en'}};
let fetchCount=0;const document={documentElement:{dataset:{}},readyState:'loading',currentScript:{src:'https://test.invalid/luxdot-locale-integrity.js'},querySelector:()=>null,querySelectorAll:()=>[hidden,profile],addEventListener:(k,v)=>listeners[k]=v};
const context={window,document,URL,URLSearchParams,location:new URL('https://test.invalid/transformers/test.html?lang=en'),fetch:()=>{fetchCount++;throw Error('profile must not fetch')},getComputedStyle:()=>({visibility:'visible',display:'block'}),setTimeout,clearTimeout,AbortController,Map,Set,WeakMap};
vm.runInNewContext(src.slice(0,src.indexOf('window.LuxLocaleIntegrity={apply};'))+'window.LuxLocaleIntegrity={apply,unique,activeRoots,curatedMap,correctionsFor,curatedMatch,pairedComplete,applyUi};})();',context);
const lib=window.LuxLocaleIntegrity;
assert.equal(lib.unique([['same','A'],['same','B']]).get('same'),null);
assert.equal(lib.unique([[' same ','A'],['same','A']]).get('same'),'A');
assert.equal(lib.curatedMap({'x.':{en:'A'},x:{en:'B'}},'en').get('x'),null);
assert.deepEqual(Array.from(lib.activeRoots()),[profile]);
const scoped={shared:{'عنوان':{pages:['research.html'],translations:{en:'Title'}}},pages:{'research.html':{'عنوان':{en:'Page-specific title'}}}};
assert.equal(lib.correctionsFor(scoped,'research')['عنوان'].en,'Page-specific title');
assert.equal(lib.correctionsFor(scoped,'other')['عنوان'],undefined);
assert.equal(lib.correctionsFor({shared:scoped.shared},'research.html')['عنوان'].en,'Title');
const ambiguous=new Map([['x.',null],['x',{en:'Not applicable'}]]);
assert.equal(lib.curatedMatch(ambiguous,'x.'),null);
// A paired editorial page must fail closed if any source row, visible leaf,
 // image alternative, metadata or declared count does not match.
const locales='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const row=Object.fromEntries(locales.map(l=>[l,l+' text']));
const pack={strings:{body:{translations:row},meta:{translations:row}}};
const main={dataset:{luxEditorialCount:'2',luxEditorialAltCount:'1',luxMetaKey:'meta'}};
const active={children:[],dataset:{luxContentKey:'body',luxLocalized:'de'},textContent:'de text'};
const inactive={children:[],dataset:{luxContentKey:'body'},textContent:'ar text'};
const alt={dataset:{luxAltKey:'body',luxLocalizedAlt:'de'},getAttribute:()=> 'de text'};
const meta={getAttribute:()=> 'de text'};
const complete=()=>lib.pairedComplete(main,[active,inactive],[active],[alt],meta,pack,'de');
assert.equal(complete(),true);
assert.equal(lib.pairedComplete(main,[active],[active],[alt],meta,pack,'de'),false);
assert.equal(lib.pairedComplete(main,[active,inactive],[active],[],meta,pack,'de'),false);
assert.equal(lib.pairedComplete(main,[active,inactive],[active],[alt],{getAttribute:()=> 'en text'},pack,'de'),false);
active.textContent='wrong';assert.equal(complete(),false);active.textContent='de text';
alt.dataset.luxLocalizedAlt='en';assert.equal(complete(),false);alt.dataset.luxLocalizedAlt='de';
delete row.fa;assert.equal(complete(),false);row.fa='fa text';assert.equal(complete(),true);
const option={tagName:'OPTION',textContent:'ar text',dataset:{luxUiKey:'body'},matches:q=>q.startsWith('option'),attrs:{},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v;if(k==='data-lux-ui-localized')this.dataset.luxUiLocalized=v}};
main.dataset.luxEditorialUiCount='1';
lib.applyUi(option,row,'de');assert.equal(option.textContent,'de text');
const withUI=()=>lib.pairedComplete(main,[active,inactive],[active],[alt],meta,pack,'de',[option]);
assert.equal(withUI(),true);assert.equal(complete(),false);
document.documentElement.dataset.luxBilingual='on';lib.applyUi(option,row,'de');assert.equal(option.textContent,'de text · en text');assert.equal(withUI(),true);
document.documentElement.dataset.luxBilingual='off';lib.applyUi(option,row,'de');assert.equal(option.textContent,'de text');assert.equal(withUI(),true);
option.textContent='wrong';assert.equal(withUI(),false);
const field={...option,tagName:'INPUT',value:'visitor search',attrs:{placeholder:'ar text'},matches:q=>q.includes('input')};
lib.applyUi(field,row,'de');assert.equal(field.attrs.placeholder,'de text');assert.equal(field.value,'visitor search');
main.dataset.luxEditorialUiCount='0';

async function retryAndRouteTests(){
 let now=10000,attempt=0,work=0,release,counts={};
 const location=new URL('https://test.invalid/research.html?lang=de');
 const root={closest:()=>null,getClientRects:()=>[1],contains:()=>false,hasAttribute:()=>false,querySelectorAll:()=>{work++;throw Error('stale result rewrote page')}};
 const document={readyState:'loading',currentScript:{src:'https://test.invalid/luxdot-locale-integrity.js'},documentElement:{lang:'fr'},querySelector:()=>null,querySelectorAll:()=>[root],addEventListener(){}};
 const window={LuxLang:{get:()=> 'ar'}},ctx={...context,window,document,location,Date:{now:()=>now},setTimeout:()=>1,clearTimeout(){},fetch:async(url)=>{
  const path=url.pathname;counts[path]=(counts[path]||0)+1;
  if(path.includes('locale-corrections')){
    attempt++;if(attempt===1)return {ok:false};if(attempt===2)return {ok:true,json:async()=>null};
    return {ok:true,json:async()=>({pages:{'research.html':{'عنوان':{en:'Title',de:'Titel'}}}})};
  }
  if(path.includes('content-locales'))return {ok:true,json:async()=>({strings:{}})};
  return {ok:true,json:async()=>({'مرحبا':'Hello'})};
 }};
 vm.runInNewContext(src.slice(0,src.indexOf('window.LuxLocaleIntegrity={apply};'))+'window.LuxLocaleIntegrity={apply,current,dictionaries,dictionaryFiles,read,retryAt};})();',ctx);
 const r=window.LuxLocaleIntegrity,files=r.dictionaryFiles('de'),key='/data/locale-corrections.json';
 assert.equal(r.current(),'de','valid route language overrides stale stored language');
 const both=await Promise.all([r.dictionaries('de','research.html'),r.dictionaries('de','research.html')]);
 assert.equal(both[0].complete,false);assert.equal(counts[key],1);assert.equal(Object.values(counts).reduce((a,b)=>a+b),4);
 now+=4999;await r.dictionaries('de','research.html');assert.equal(counts[key],1);
 now+=1;await Promise.all([r.dictionaries('de','research.html'),r.dictionaries('de','another.html')]);assert.equal(counts[key],2);
 assert.equal(r.retryAt(files,true),now+15000);
 now+=15000;const recovered=await r.dictionaries('de','research.html');assert.equal(counts[key],3);assert.equal(recovered.complete,true);assert.equal(recovered.curated.get('عنوان').de,'Titel');
 assert.equal(counts['/data/bilingual/de.json'],1);assert.equal(counts['/data/bilingual/ar.json'],1);
 assert.equal(r.retryAt(files,true),Infinity);
 // Use a new language to create a pending request, then change path before it resolves.
 location.searchParams.set('lang','fr');
 ctx.fetch=async(url)=>{const path=url.pathname;return path.includes('/fr.json')?new Promise(resolve=>{release=()=>resolve({ok:true,json:async()=>({'Bonjour':'Hello'})})}):{ok:true,json:async()=>({'Bonjour':'Hello'})}};
 const result=r.apply('fr');await Promise.resolve();await Promise.resolve();assert.equal(typeof release,'function');
 location.pathname='/different.html';release();assert.equal((await result).exact,0);assert.equal(work,0);
 location.pathname='/guardian.html';assert.equal((await r.apply('fr')).exact,0);assert.equal(work,0);
}
(async()=>{assert.equal((await lib.apply('en')).profile,'translated');assert.equal(fetchCount,0);await retryAndRouteTests();
 const reader=read('source-reader-v2.js'),ctx={window:{BOOK_READER_DATA:{},LuxLang:{get:()=> 'de'}}};
 vm.runInNewContext(reader.slice(0,reader.indexOf('function apply(){'))+'window.test={UI,selected,current};})();',ctx);
 const r=ctx.window.test;assert.equal(Object.keys(r.UI).length,18);for(const ui of Object.values(r.UI))for(const k of ['original','hideOriginal','listen','stop','fallback','readerNote'])assert.ok(ui[k]);
 assert.equal(r.selected(),'de');assert.equal(r.current(),'en');
 assert.ok(!reader.includes('scheduleAuto')&&!reader.includes("addEventListener('bookopened'"));
 assert.ok(reader.includes("addEventListener('click',speak)")&&reader.includes("addEventListener('pagehide'"));
 assert.ok(reader.includes("setAttribute('aria-label',v)")&&reader.includes("dataset.luxFallbackLang=l"));
 console.log('Locale runtime: exact scopes, route-language priority, deduplicated requests, bounded retry and malformed-data recovery, stale-path suppression, private/profile guards, 18 reader UI locales and explicit playback only.');
})().catch(err=>{console.error(err);process.exit(1)});
