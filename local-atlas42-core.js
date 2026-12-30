/* LX42: immutable, source-scoped local history batch, not a new inference graph. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotLocalAtlas42=api})(function(){
'use strict';
const tr=x=>Array.isArray(x)&&x.length===3&&x.every(s=>typeof s==='string'&&s.trim());
const safeURL=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
const ids={'chaam-deep-history.html':'chaam','chaam-genealogy.html':'chaam','waalse-kerk-breda.html':'breda','grote-kerk-breda-nassau.html':'breda','grote-kerk-breda-skyline.html':'breda'};
function build(batch,quality){
 if(batch?.schema!=='luxdot.local-atlas-review.v1'||batch.batch!==42||!/^\d{4}-\d{2}-\d{2}$/.test(batch.checked_on)||!batch.records||!quality?.records)return null;
 if(Object.keys(batch.records).length!==Object.keys(ids).length)return null;
 const rows=[],timeline=[];
 for(const [id,b] of Object.entries(batch.records)){
  const q=quality.records[id],before=b.before;
  if(!q||!Object.hasOwn(ids,id)||b.city!==ids[id]||q.review_cycle!==42||q.reviewed_on!==batch.checked_on||q.stage!=='scoped-review'||q.triage&&q.triage.state!=='scoped'||!tr(b.title)||!tr(b.place)||!tr(b.question)||!tr(b.method)||!before||!Number.isInteger(before.claims)||before.claims<0||!Number.isInteger(before.sources)||!Number.isInteger(before.unverified)||before.unverified>before.sources||!Array.isArray(b.events)||b.events.length!==2)return null;
  if(Boolean(b.prior_review)!==Boolean(before.claims)||b.prior_review&&(!Number.isInteger(b.prior_review.cycle)||!/^\d{4}-\d{2}-\d{2}$/.test(b.prior_review.date)))return null;
  const claims=b.events.map(e=>e.evidence);
  if(q.claims.length!==before.claims+claims.length||JSON.stringify(q.claims.slice(before.claims))!==JSON.stringify(claims))return null;
  const sourceMap=new Map(q.sources.map(s=>[s.url,s]));
  if(!b.events.every(e=>Number.isInteger(e.year)&&e.year>=1000&&e.year<=2100&&/^\d{4}(?:–\d{4})?$/.test(e.period)&&Number(e.period.slice(0,4))===e.year&&e.evidence?.status==='supported-in-source'&&tr(e.evidence.claim)&&tr(e.evidence.scope)&&e.evidence.sources?.length&&e.evidence.sources.every(s=>safeURL(s.url)&&typeof s.locator==='string'&&s.locator.trim()&&sourceMap.get(s.url)?.review==='checked-for-scoped-claim')))return null;
  const refs=[...new Map(claims.flatMap(c=>c.sources).map(s=>[s.url,s])).values()];
  rows.push({id,lki:q.lki,...b,refs,after:{claims:q.claims.length,sources:q.sources.length,unverified:q.sources.filter(s=>s.review==='unverified').length}});
  for(const [index,e] of b.events.entries())timeline.push({id,city:b.city,index,...e});
 }
 timeline.sort((a,b)=>a.year-b.year||a.id.localeCompare(b.id)||a.index-b.index);
 return {rows,by:new Map(rows.map(r=>[r.id,r])),timeline,date:batch.checked_on,claims:timeline.length,refs:new Set(rows.flatMap(r=>r.refs.map(s=>s.url))).size};
}
function filter(model,city){if(!model)return {rows:[],timeline:[]};if(!['all','chaam','breda'].includes(city))city='all';return {rows:model.rows.filter(r=>city==='all'||r.city===city),timeline:model.timeline.filter(e=>city==='all'||e.city===city)}}
return {build,filter,safeURL,ids};
});
