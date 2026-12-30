/* LX36 · evidence provenance, not a credibility score. Exact indexed source matches;
 * no inferred links, inferred claim equivalence, or external verification. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotEvidence36=api})(function(){
'use strict';
const categories=['dual','single','listed','other'];
const claimStates=new Set(['supported-in-source','documented-interpretation']);
const reviewStates=new Set(['checked-for-scoped-claim','context-reviewed','unverified']);
const pair=(a,b)=>[a,b].sort().join('|');
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const arr=x=>Array.isArray(x)?x:[];
const tr=x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'&&y.trim());
function url(raw){if(typeof raw!=='string')return null;try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?raw:null}catch{return null}}
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d));
function build(model,doc){
 if(doc?.schema!=='luxdot.research-quality.v1'||!obj(doc.records)||!Object.keys(doc.records).length)return null;
 const records=new Map(),sources=new Map(),byPair=new Map();
 for(const n of model.nodes){
  const r=Object.hasOwn(doc.records,n.href)?doc.records[n.href]:null;
  const listed=new Map();
  for(const s of arr(r?.sources)){if(!url(s?.url)||listed.has(s.url))continue;listed.set(s.url,{url:s.url,label:typeof s.label==='string'?s.label:s.url,review:reviewStates.has(s.review)?s.review:'unverified',class:typeof s.class==='string'?s.class:'',origin:typeof s.origin==='string'?s.origin:''})}
  const claims=arr(r?.claims).flatMap((c,i)=>{
   if(!claimStates.has(c?.status)||!tr(c.claim)||!tr(c.scope))return [];
   const refs=arr(c.sources).filter(s=>url(s?.url)&&listed.get(s.url)?.review==='checked-for-scoped-claim').map(s=>({url:s.url,title:typeof s.title==='string'?s.title:s.url,class:typeof s.class==='string'?s.class:''}));
   return refs.length?[{id:n.href+'#claim-'+(i+1),status:c.status,claim:c.claim,scope:c.scope,sources:refs}]:[];
  });
  const bySource=new Map();
  for(const c of claims)for(const s of c.sources){if(!bySource.has(s.url))bySource.set(s.url,[]);if(!bySource.get(s.url).includes(c))bySource.get(s.url).push(c)}
  const comparison=obj(r?.comparison)&&tr(r.comparison.question)&&tr(r.comparison.counter)&&tr(r.comparison.test)?r.comparison:null;
  const triage=obj(r?.triage)&&['scoped','unsupported','evidence-needed'].includes(r.triage.state)&&tr(r.triage.reason)&&tr(r.triage.action)?r.triage:null;
  const record={href:n.href,registered:obj(r),date:validDate(r?.reviewed_on)?r.reviewed_on:'',claims,listed,bySource,comparison,triage};
  records.set(n.href,record);
  for(const s of listed.values()){
   if(!sources.has(s.url))sources.set(s.url,{url:s.url,label:s.label,occurrences:[]});
   sources.get(s.url).occurrences.push({href:n.href,...s,claims:bySource.get(s.url)||[]});
  }
 }
 for(const edge of model.edges){
  const a=records.get(edge.a),b=records.get(edge.b),shared=arr(edge.sources).flatMap(s=>{
   if(!url(s?.url))return [];
   // Only the exact URL (including query/fragment) and both actual inventory entries.
   const sa=a.listed.get(s.url),sb=b.listed.get(s.url);
   const ac=sa&&s.a_review==='checked-for-scoped-claim'?a.bySource.get(s.url)||[]:[],bc=sb&&s.b_review==='checked-for-scoped-claim'?b.bySource.get(s.url)||[]:[];
   return [{url:s.url,label:typeof s.label==='string'?s.label:s.url,a:sa||null,b:sb||null,aClaims:ac,bClaims:bc}];
  });
  // Dual requires a single exact common reference with scoped claims on both sides.
  const category=shared.some(s=>s.aClaims.length&&s.bClaims.length)?'dual':shared.some(s=>s.aClaims.length||s.bClaims.length)?'single':shared.length?'listed':'other';
  const id=pair(edge.a,edge.b);
  byPair.set(id,{id,a:edge.a,b:edge.b,edge,shared,category,triage:[a,b].filter(r=>r.triage&&r.triage.state!=='scoped').map(r=>r.href)});
 }
 return {records,sources,byPair};
}
function scope(data,ids,edges){
 const rs=[...data.records.values()].filter(r=>!ids||ids.has(r.href));
 const ps=edges?edges.map(e=>data.byPair.get(pair(e.a,e.b))).filter(Boolean):[...data.byPair.values()].filter(p=>!ids||ids.has(p.a)&&ids.has(p.b));
 const ss=[...data.sources.values()].map(s=>({...s,occurrences:s.occurrences.filter(o=>!ids||ids.has(o.href))})).filter(s=>s.occurrences.length);
 const counts=Object.fromEntries(categories.map(k=>[k,ps.filter(p=>p.category===k).length]));
 return {records:rs,pairs:ps,sources:ss,counts,claims:rs.reduce((n,r)=>n+r.claims.length,0),triaged:ps.filter(p=>p.triage.length).length};
}
return {categories,build,scope,pair,url};
});
