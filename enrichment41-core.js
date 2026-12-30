/* LX41: validate the reviewed batch against the canonical register and restricted-record boundary. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotEnrichment41=api})(function(){
'use strict';
const tr=x=>Array.isArray(x)&&x.length===3&&x.every(s=>typeof s==='string'&&s.trim());
const safeURL=x=>{try{const u=new URL(x);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
function build(batch,quality,data,audit){
 if(batch?.schema!=='luxdot.research-enrichment.v1'||batch.batch!==41||!/^\d{4}-\d{2}-\d{2}$/.test(batch.checked_on)||!batch.records||!quality?.records||!audit?.by||!data?.model)return null;
 const rows=[];
 for(const [id,b] of Object.entries(batch.records)){
  const q=quality.records[id],r=data.evidence.records.get(id),gap=audit.by.get(id);
  if(!data.model.by.has(id)||data.blocked.has(id)||!q||!r||!gap||q.review_cycle!==41||q.reviewed_on!==batch.checked_on||!tr(b.question)||!tr(b.method)||!b.before||b.before.claims!==0||!Number.isInteger(b.before.sources)||!Number.isInteger(b.before.unverified)||b.before.unverified<0||b.before.unverified>b.before.sources||!Array.isArray(b.claims)||!b.claims.length||JSON.stringify(q.claims)!==JSON.stringify(b.claims)||r.claims.length!==b.claims.length)return null;
  if(!b.claims.every(c=>c.status==='supported-in-source'&&tr(c.claim)&&tr(c.scope)&&c.sources?.length&&c.sources.every(s=>safeURL(s.url)&&(!s.access_url||safeURL(s.access_url))&&typeof s.locator==='string'&&s.locator.trim()&&r.listed.get(s.url)?.review==='checked-for-scoped-claim')))return null;
  const refs=[...new Map(b.claims.flatMap(c=>c.sources).map(s=>[s.url,s])).values()],unverified=[...r.listed.values()].filter(s=>s.review==='unverified').length;
  rows.push({id,...b,refs,after:{claims:r.claims.length,sources:r.listed.size,unverified,level:gap.level}});
 }
 if(!rows.length||rows.length!==Object.values(quality.records).filter(r=>r.review_cycle===41).length)return null;
 return {rows,by:new Map(rows.map(r=>[r.id,r])),date:batch.checked_on,claims:rows.reduce((n,r)=>n+r.claims.length,0),refs:new Set(rows.flatMap(r=>r.refs.map(s=>s.url))).size,remaining:rows.filter(r=>r.after.level!=='none').length};
}
return {build,safeURL};
});
