'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const quality=require('../data/research-quality.json'),tree=require('../data/navigation-tree.json');
const pinned=require('../data/research-quality-locales/triage-source.json');
const source=fs.readFileSync('research-quality.js','utf8'),html=fs.readFileSync('research-quality.html','utf8');
const lang='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const keys=['reason','action','trigger'];
const translations=new Map(fs.readFileSync('data/research-quality-locales/triage.tsv','utf8').trim().split('\n').map(l=>{const [key,...v]=l.split('|');return [key,Object.fromEntries(lang.map((c,i)=>[c,v[i]]))]}));
const ui=new Map(fs.readFileSync('data/research-quality-locales/detail-ui.tsv','utf8').trim().split('\n').map(l=>{const [key,...v]=l.split('|');return [key,Object.fromEntries(lang.map((c,i)=>[c,v[i]]))]}));
const flatten=n=>[n,...n.children.flatMap(flatten)];
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.events={};this.attrs={};this.textContent='';this.value='';this.hidden=false}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 before(){}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(s){return flatten(this).find(n=>s[0]==='.'?n.className===s.slice(1):n.tagName===s)||null}
 querySelectorAll(s){return s==='[data-triage]'?this.children:[]}
 addEventListener(k,f){this.events[k]=f}
 scrollIntoView(){}
}
async function run(l,stale=false){
 const ids=new Map([...html.matchAll(/id="(rq-[^"]+)"/g)].map(m=>[m[1],new El('div')]));
 const groups=[...html.matchAll(/data-rq="([^"]+)"/g)].map(m=>{const n=new El('span');n.dataset.rq=m[1];return n});
 const doc={documentElement:{lang:'en'},readyState:'complete',createElement:t=>new El(t),getElementById:id=>ids.get(id),querySelectorAll:()=>groups,querySelector:()=>null};
 const data=stale?structuredClone(quality):quality;
 const sample='withagen-chaam-toponym.html';
 // Change the AR source only: even unchanged English must not load a stale localization.
 if(stale)data.records[sample].triage.reason[0]+=' modified';
 const location={search:'?lang='+l+'&filter=triage21',pathname:'/research-quality.html'};
 vm.runInNewContext(source,{document:doc,location,URL,URLSearchParams,window:{},fetch:async url=>({ok:true,json:async()=>url.includes('navigation-tree')?tree:data})});
 for(let i=0;i<10;i++)await new Promise(r=>setImmediate(r));
 const results=ids.get('rq-results');
 assert.equal(results.children.length,19,l);
 for(const [p,fields] of Object.entries(pinned.records)){
  const r=data.records[p],row=results.children.find(n=>flatten(n).some(e=>e.href==='/'+p+'?lang='+l));
  assert(row,p+' '+l);
  let details=row.children.find(n=>n.tagName==='details'); details.open=true;details.events.toggle();
  const nodes=flatten(details);
  for(const field of keys){
   const arr=r.triage[field];
   const expected=stale&&p===sample&&field==='reason'?arr[1]:lang.includes(l)?translations.get(fields[field])[l]:arr[['ar','en','nl'].indexOf(l)];
   const n=nodes.find(x=>x.textContent===expected&&x.dataset.luxBiEnglish===arr[1]);
   assert(n,l+' '+p+' '+field);
   assert.equal(n.lang,stale&&p===sample&&field==='reason'?'en':l);
   assert.equal(n.dir,stale&&p===sample&&field==='reason'?'ltr':['ar','he','fa'].includes(l)?'rtl':'ltr');
  }
  if(lang.includes(l)){
   for(const k of ['triageReason','triageAction','triageTrigger'])assert(nodes.find(x=>x.textContent===ui.get(k)[l]&&x.lang===l),l+' '+k);
  }
  const links=nodes.filter(n=>n.tagName==='a');
  for(const s of r.sources)assert(links.some(x=>x.href===s.url),p+' '+s.url);
 }
 if(lang.includes(l)&&!stale){
  // Search must find the dossier by a translated review-note sentence, not only its title.
  const count=ids.get('rq-result-count');count.dataset.luxBiPaired='1';count.dataset.luxBiEn='19 results';
  ids.get('rq-query').value=translations.get(pinned.records[sample].reason)[l];
  ids.get('rq-query').oninput();
  assert(results.children.some(row=>flatten(row).some(x=>x.href==='/'+sample+'?lang='+l)),l+' translated note search');
  assert.equal(count.dataset.luxBiEn,'1 results',l+' bilingual count updates synchronously');
 }
}
(async()=>{for(const l of ['ar','en','nl',...lang])await run(l);await run('fr',true);console.log('Quality triage: 19 records × 18 languages × 3 notes; exact source, English companions, RTL, preserved URLs, localized note search and stale-source fail-closed fallback passed.');})().catch(e=>{console.error(e);process.exit(1)});
