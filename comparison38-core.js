/* LX38: read-only parallel evidence comparison. No inference of agreement, contradiction,
 * truth, identity, causal links or quantitative trust. Fail closed on review-triage mismatch. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotCompare38=api})(function(){
'use strict';
const states=['scoped','unsupported','evidence-needed'],dispositions=['historical-context','open','limited','contradicted','unsupported'];
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const tr=x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'&&y.trim());
const url=x=>{if(typeof x!=='string')return false;try{const u=new URL(x);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
const pair=(a,b)=>[a,b].sort().join('|');
function build(model,evidence,triage){
 if(!model?.by||!evidence?.records||!obj(triage)||!Object.keys(triage).length)return null;
 if(!Object.entries(triage).every(([id,r])=>model.by.has(id)&&states.includes(r?.state)&&tr(r.reason)&&tr(r.action)))return null;
 const blocked=new Map(),allowed=[];
 for(const n of model.nodes){const r=evidence.records.get(n.href),t=triage[n.href];if(!r||((r.triage?.state||'')!==(t?.state||'')))return null;if(t&&t.state!=='scoped')blocked.set(n.href,t);else allowed.push(n)}
 const edges=new Map(model.edges.map(e=>[pair(e.a,e.b),e]));
 const example=[...evidence.byPair.values()].filter(p=>p.category==='dual'&&!blocked.has(p.a)&&!blocked.has(p.b)&&evidence.records.get(p.a)?.comparison&&evidence.records.get(p.b)?.comparison).sort((a,b)=>a.id.localeCompare(b.id))[0];
 return {model,evidence,blocked,allowed,edges,example:example?[example.a,example.b]:[]}
}
function resolve(data,ref){if(typeof ref!=='string'||ref.length>300)return '';if(data.model.by.has(ref))return ref;const matches=data.model.nodes.filter(n=>[n.lki,n.legacy_lki].some(x=>x&&x.toUpperCase()===ref.toUpperCase()));return matches.length===1?matches[0].href:''}
function status(r,s){return r.bySource.get(s.url)?.length&&s.review==='checked-for-scoped-claim'?'checked':s.review==='context-reviewed'?'context':'unverified'}
function roleRefs(r,role){const raw=r.comparison?.[role+'_sources'];if(!Array.isArray(raw))return [];const seen=new Set();return raw.filter(s=>url(s?.url)&&!seen.has(s.url)&&seen.add(s.url)).map(s=>({url:s.url,label:typeof s.title==='string'&&s.title.trim()?s.title:s.url,review:r.listed.has(s.url)?status(r,r.listed.get(s.url)):'unregistered'}))}
function side(r){const c=r.comparison;return {record:r,disposition:dispositions.includes(c?.disposition)?c.disposition:'unrecorded',support:roleRefs(r,'support'),counter:roleRefs(r,'counter'),inventory:[...r.listed.values()].map(s=>({...s,reviewStatus:status(r,s)}))}}
function compare(data,a,b){
 if(!data||!data.model.by.has(a)||!data.model.by.has(b)||a===b)return null;
 const restricted=[a,b].filter(id=>data.blocked.has(id));if(restricted.length)return {restricted:restricted.map(id=>({id,...data.blocked.get(id)}))};
 const A=data.evidence.records.get(a),B=data.evidence.records.get(b),edge=data.edges.get(pair(a,b))||null,
 shared=[...A.listed.values()].filter(s=>B.listed.has(s.url)).map(s=>{const z=B.listed.get(s.url);return {url:s.url,label:s.label,a:status(A,s),b:status(B,z),aClaims:A.bySource.get(s.url)||[],bClaims:B.bySource.get(s.url)||[]}});
 const keys=new Set(shared.map(s=>s.url));return {a:side(A),b:side(B),edge,shared,onlyA:[...A.listed.keys()].filter(k=>!keys.has(k)).length,onlyB:[...B.listed.keys()].filter(k=>!keys.has(k)).length}
}
return {build,resolve,compare,dispositions,url,pair}
});
