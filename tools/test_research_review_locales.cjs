'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const quality=require('../data/research-quality.json'),tree=require('../data/navigation-tree.json');
const pinned=require('../data/research-quality-locales/review30-source.json');
const source=fs.readFileSync('research-quality.js','utf8'),html=fs.readFileSync('research-quality.html','utf8');
const lang='de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const read=name=>new Map(fs.readFileSync('data/research-quality-locales/'+name+'.tsv','utf8').trim().split('\n').map(l=>{const [key,...v]=l.split('|');return [key,Object.fromEntries(lang.map((c,i)=>[c,v[i]]))]}));
const translations=read('review30'),triage=read('triage');
const fields=new Map(pinned.fields.map(f=>[f.id,f]));
const expected=(key,l)=>{const f=fields.get(key);return lang.includes(l)?(f.triage_alias?triage.get(f.triage_alias):translations.get(key))[l]:f.source[['ar','en','nl'].indexOf(l)]};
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
const compare=(nodes,k,l,isStale=false,prefix='')=>{
 const english=prefix+fields.get(k).source[1],txt=isStale?english:prefix+expected(k,l);
 const n=nodes.find(x=>x.textContent===txt&&x.dataset.luxBiEnglish===english);
 assert(n,k+' '+l+': '+txt);
 assert.equal(n.lang,isStale?'en':l,k+' '+l);
 assert.equal(n.dir,!isStale&&['ar','fa','he'].includes(l)?'rtl':'ltr',k+' '+l);
 if(isStale)assert.equal(n.dataset.luxOriginal,'');
};
async function run(l,stale=false){
 const ids=new Map([...html.matchAll(/id="(rq-[^"]+)"/g)].map(m=>[m[1],new El('div')]));
 const groups=[...html.matchAll(/data-rq="([^"]+)"/g)].map(m=>{const n=new El('span');n.dataset.rq=m[1];return n});
 const doc={documentElement:{lang:'en'},readyState:'complete',createElement:t=>new El(t),getElementById:id=>ids.get(id),querySelectorAll:()=>groups,querySelector:()=>null};
 const data=stale?structuredClone(quality):quality;
 const sample='history-galaxy.html';
 if(stale)data.records[sample].comparison.question[0]+=' modified';
 const location={search:'?lang='+l+'&filter=comparison',pathname:'/research-quality.html'};
 vm.runInNewContext(source,{document:doc,location,URL,URLSearchParams,window:{},fetch:async url=>({ok:true,json:async()=>url.includes('navigation-tree')?tree:data})});
 for(let i=0;i<10;i++)await new Promise(r=>setImmediate(r));
 const results=ids.get('rq-results'),query=ids.get('rq-query');
 for(const [p,ref] of Object.entries(pinned.records)){
  const r=data.records[p];query.value=p;query.oninput();
  const row=results.children.find(n=>flatten(n).some(e=>e.href==='/'+p+'?lang='+l));assert(row,p+' '+l);
  compare(flatten(row),ref.comparison.title,l,false,r.lki?r.lki+' · ':'');
  let details=row.children.find(n=>n.tagName==='details');details.open=true;details.events.toggle();
  const body=details.querySelector('.rq-body');assert(body);
  const articles=body.children.filter(n=>n.className==='rq-claim');
  const cmp=articles[r.triage?1:0];
  for(const [k,id] of Object.entries(ref.comparison))if(k!=='title')compare(flatten(cmp),id,l,stale&&p===sample&&k==='question');
  let index=r.triage?2:1;
  if(ref.foundation){const article=articles[index++];for(const k of Object.values(ref.foundation))compare(flatten(article),k,l)}
  for(const c of ref.claims){const article=articles[index++];for(const k of Object.values(c))compare(flatten(article),k,l)}
  const nodes=flatten(body),notice=nodes.find(x=>x.dataset.luxBiEnglish==='Some detailed comparison or review notes are still available only in English.');
  assert.equal(!!notice,stale&&p===sample,l+' '+p+' fallback warning');
  for(const s of r.sources)assert(nodes.some(n=>n.tagName==='a'&&n.href===s.url),p+' '+s.url);
  for(const cl of r.claims)for(const s of cl.sources)assert(nodes.some(n=>n.tagName==='a'&&n.href===s.url),p+' claim source');
 }
 if(lang.includes(l)&&!stale){
  query.value=expected(pinned.records[sample].comparison.test,l);query.oninput();
  assert(results.children.some(row=>flatten(row).some(x=>x.href==='/'+sample+'?lang='+l)),l+' translated test search');
 }
}
(async()=>{for(const l of ['ar','en','nl',...lang])await run(l);await run('fr',true);console.log('Quality reviews: five dossiers, 43 pinned fields × 18 locales; register title, comparison, claims, foundation, source URLs, bilingual, RTL, localized prose search and stale-source fallback passed.');})().catch(e=>{console.error(e);process.exit(1)});
