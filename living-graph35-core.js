/* LX35 · read-only research triage. The review queue is not part of the evidence graph.
 * No entity resolution, identity inference, resemblance matching, or historical/causal predictions.
 * Only manually bounded subject-matter comparisons and existing traceable two-hop routes.
 */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotIntel35=api})(function(){
'use strict';
const categories=['unlinked','unclassified','awaiting','unscoped','noRegister'];
const topics={
 archaeology:'gothic-architecture burial-settlement-layers egyptology ancient-megastructures-rockcut-axis prewriting-history history-galaxy brabant-research-architecture tongerlo-fourteen-churches historic-brabant-crossborder chaam-deep-history',
 language:'language-genealogy language-structure phonetics-phonology chomsky-language-mind human-writing-geometry-atlas prewriting-history',
 practice:'praxis-ubuntu praxis-stoic-practice praxis-kintsugi praxis-ikigai praxis-mottainai praxis-wabi-sabi praxis-buen-vivir praxis-hygge praxis-lagom value-care value-precision value-tolerance knowledge-laws-galaxy laws-principles-atlas',
 science:'science-galaxy science-unknown-frontier quantum-entanglement biology-animals-galaxy'
};
const families=Object.fromEntries(Object.entries(topics).map(([k,v])=>[k,v.split(' ').map(x=>x+'.html')]));
// A broad index/category hub alone is not a useful basis for a proposed comparison.
const generic=new Set('praxis values science-galaxy history-galaxy knowledge-laws-galaxy laws-principles-atlas'.split(' ').map(x=>x+'.html'));
// Specific public-topic intermediaries, not people/families, names/numbers, religious identity, alleged events or private records.
const safeBridge=new Set([...Object.values(families).flat(),...'sacred-verticality-atlas underground-world-atlas willibrord-echternach value-beneficence value-compassion value-solidarity value-hope value-peace value-freedom value-beauty value-repair value-sustainability value-dignity praxis-five-s praxis-kaizen praxis-pdca'.split(' ').map(x=>x+'.html')]);
const pair=(a,b)=>[a,b].sort().join('|');
const substantive=e=>e.kinds.includes('editorial')||e.kinds.includes('sources');
const safeKinds=e=>e.kinds.filter(x=>x==='editorial'||x==='sources');
const order=(a,b)=>a.localeCompare(b,'en');
function blocked(id,triage){return triage[id]&&triage[id].state!=='scoped'}
function gapTypes(n){
 const a=[];if(!n.degree)a.push('unlinked');if(!n.domains.length)a.push('unclassified');
 if(n.quality?.stage==='awaiting-review')a.push('awaiting');else if(n.quality?.stage==='existing-record')a.push('unscoped');else if(!n.quality)a.push('noRegister');return a;
}
function build(model,triage){
 // If triage cannot load, fail closed for recommendations, while descriptive gaps still work.
 const triageReady=!!triage&&typeof triage==='object'&&!Array.isArray(triage)&&Object.keys(triage).length>0&&Object.values(triage).every(r=>r&&['unsupported','evidence-needed','scoped'].includes(r.state));
 const direct=new Set(model.edges.map(e=>pair(e.a,e.b))),lookup=new Map(model.edges.map(e=>[pair(e.a,e.b),e]));
 const gaps=model.nodes.flatMap(n=>{const types=gapTypes(n);return types.length?[{id:'gap:'+n.href,href:n.href,types,priority:types.includes('unlinked')?0:types.includes('unclassified')?1:types.includes('awaiting')?2:types.includes('noRegister')?3:4}]:[]}).sort((a,b)=>a.priority-b.priority||order(a.href,b.href));
 const proposals=new Map();
 if(triageReady){
  for(const [family,ids] of Object.entries(families)){
   const records=ids.map(id=>model.by.get(id)).filter(n=>n&&n.indexed&&n.quality?.stage==='scoped-review'&&n.quality.claims>0&&!blocked(n.href,triage));
   for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length;j++){
    const [a,b]=[records[i],records[j]].sort((a,b)=>order(a.href,b.href)),id=pair(a.href,b.href);
    if(direct.has(id)||proposals.has(id))continue;
    const domains=a.domains.filter(d=>b.domains.includes(d));if(!domains.length)continue;
    const bridges=(model.adj.get(a.href)||[]).filter(r=>safeBridge.has(r.href)&&!generic.has(r.href)&&!blocked(r.href,triage)&&r.href!==b.href&&substantive(r.edge)).flatMap(r=>{
     const second=lookup.get(pair(r.href,b.href));if(!second||!substantive(second))return [];
     return [{href:r.href,aKey:pair(a.href,r.href),bKey:pair(b.href,r.href),aKinds:safeKinds(r.edge),bKinds:safeKinds(second)}];
    }).sort((x,y)=>order(x.href,y.href));
    if(!bridges.length)continue;
    // For comparison planning only; no likelihood/probability/strength of the suggested relation.
    proposals.set(id,{id,a:a.href,b:b.href,family,domains,bridges});
   }
  }
 }
 const list=[...proposals.values()].sort((a,b)=>b.bridges.length-a.bridges.length||b.domains.length-a.domains.length||order(a.id,b.id));
 return {gaps,proposals:list,byProposal:new Map(list.map(p=>[p.id,p])),byGap:new Map(gaps.map(g=>[g.id,g])),triageAvailable:triageReady,direct,lookup};
}
function scope(data,model,ids){
 const inScope=ids||new Set(model.nodes.map(n=>n.href)),nodes=model.nodes.filter(n=>inScope.has(n.href)),edges=model.edges.filter(e=>inScope.has(e.a)&&inScope.has(e.b)),gaps=data.gaps.filter(g=>inScope.has(g.href));
 const proposals=data.proposals.filter(p=>inScope.has(p.a)&&inScope.has(p.b)&&p.bridges.some(b=>inScope.has(b.href))).map(p=>({...p,bridges:p.bridges.filter(b=>inScope.has(b.href))}));
 const counts=Object.fromEntries(categories.map(k=>[k,gaps.filter(g=>g.types.includes(k)).length]));
 const coverage=model.groups.map(g=>{const ns=nodes.filter(n=>n.cluster===g.id),idSet=new Set(ns.map(n=>n.href));return {cluster:g.id,records:ns.length,internal:edges.filter(e=>idSet.has(e.a)&&idSet.has(e.b)).length,cross:edges.filter(e=>idSet.has(e.a)!==idSet.has(e.b)).length,unlinked:ns.filter(n=>!n.degree).length,unclassified:ns.filter(n=>!n.domains.length).length,awaiting:ns.filter(n=>n.quality?.stage==='awaiting-review').length,scoped:ns.filter(n=>n.quality?.stage==='scoped-review').length}}).filter(g=>g.records);
 return {nodes,edges,gaps,proposals,counts,coverage,crossPairs:edges.filter(e=>model.by.get(e.a).cluster!==model.by.get(e.b).cluster).length};
}
function validDrafts(raw,data){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const out={};for(const [id,d] of Object.entries(raw).slice(0,200)){
  if((!data.byProposal.has(id)&&!data.byGap.has(id))||!d||!['queued','deferred'].includes(d.status))continue;
  out[id]={status:d.status,note:typeof d.note==='string'?d.note.slice(0,600):'',updated:typeof d.updated==='string'&&!Number.isNaN(Date.parse(d.updated))?d.updated:''};
 }return out;
}
return {categories,families,build,scope,gapTypes,pair,safeKinds,validDrafts};
});
