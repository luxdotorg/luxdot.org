/* LX37. Scheduling and local editorial review drafts; never changes the published epistemic status. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotLifecycle37=api})(function(){
'use strict';
const categories=['pending','unscoped','due','scoped','restricted'],states=['draft','reviewing','comparison','revision','packet'],transitions={draft:['reviewing'],reviewing:['comparison','revision'],comparison:['reviewing','revision','packet'],revision:['reviewing'],packet:[]};
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const dateOf=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
function classify(v,today){if(['unsupported','evidence-needed'].includes(v.triage))return {category:'restricted',due:''};if(v.stage==='awaiting-review')return {category:'pending',due:''};if(v.stage!=='scoped-review'||!v.claims||!validDate(v.reviewed_on)||v.reviewed_on>today)return {category:'unscoped',due:''};const due=addDays(v.reviewed_on,['open','limited','contradicted'].includes(v.comparison)?90:180);return {category:due<=today?'due':'scoped',due}}
function build(model,ledger,quality,memory,today=dateOf()){
 if(ledger?.schema!=='luxdot.research-lifecycle.v1'||quality?.schema!=='luxdot.research-quality.v1'||!ledger.records||!quality.records||!validDate(today))return null;
 const hist=new Map((Array.isArray(memory?.records)?memory.records:[]).map(r=>[r.href,r]));
 const records=[];
 for(const n of model.nodes){const x=ledger.records[n.href],q=quality.records[n.href];if(!x||!hex(x.current?.fingerprint)||!Array.isArray(x.history)||!x.history.length||x.history.at(-1)?.fingerprint!==x.current.fingerprint)return null;
  const v=x.current; // guard against a stale summary; build-time SHA contract checks complete fields
  if(v.stage!==(q?.stage||'unlisted')||v.reviewed_on!==(q?.reviewed_on||null)||v.claims!==(q?.claims?.length||0)||v.references!==(q?.sources?.length||0)||v.triage!==(q?.triage?.state||null)||v.comparison!==(q?.comparison?.disposition||null))return null;
  records.push({href:n.href,...classify(v,today),fingerprint:v.fingerprint,current:v,history:x.history,memory:hist.get(n.href)||null,triage:q?.triage||null,quality:q||null});
 }
 if(records.length!==Object.keys(ledger.records).length)return null;
 return {records,by:new Map(records.map(r=>[r.href,r])),today,snapshot:ledger.snapshot_date,revision:ledger.revision,counts:Object.fromEntries(categories.map(c=>[c,records.filter(r=>r.category===c).length]))};
}
function validSource(s){if(typeof s!=='string'||s.length>700)return false;try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}}
const trim=(x,max)=>typeof x==='string'?x.trim().slice(0,max):'';
function cleanFields(x){return {question:trim(x?.question,600),source:trim(x?.source,700),scope:trim(x?.scope,1000),counter:trim(x?.counter,1000),decision:trim(x?.decision,800)}}
function fieldsValid(f,to){if(!f.question)return false;if(f.source&&!validSource(f.source))return false;if(['comparison','packet'].includes(to)&&(!validSource(f.source)||!f.scope||!f.counter))return false;if(['revision','packet'].includes(to)&&!f.decision)return false;return true}
function validEvent(e){return e&&states.includes(e.state)&&typeof e.time==='string'&&Number.isFinite(Date.parse(e.time))&&hex(e.base)&&e.fields&&fieldsValid(cleanFields(e.fields),e.state)}
function loadDrafts(raw,data){
 const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [id,d] of Object.entries(raw).slice(0,311)){const r=data.by.get(id);if(!r||r.category==='restricted'||!d||!Array.isArray(d.events)||!d.events.length||d.events.length>80||!d.events.every(validEvent))continue;
  const events=d.events.map(e=>({state:e.state,time:e.time,base:e.base,fields:cleanFields(e.fields)}));if(events[0].state!=='draft')continue;
  if(events.some((e,i)=>i>0&&(events[i-1].state==='packet'||!transitions[events[i-1].state].includes(e.state)&&e.state!==events[i-1].state||e.base!==events[0].base||Date.parse(e.time)<Date.parse(events[i-1].time))))continue;
  out[id]={events};
 }return out
}
function advance(r,d,to,fields,time=new Date().toISOString()){
 const f=cleanFields(fields),events=d?.events||[],last=events.at(-1);
 if(r.category==='restricted'||!states.includes(to)||!fieldsValid(f,to)||events.length>=80||!Number.isFinite(Date.parse(time)))return null;
 if(last){if(last.base!==r.fingerprint||Date.parse(time)<Date.parse(last.time)||last.state==='packet'||(to!==last.state&&!transitions[last.state].includes(to)))return null}
 else if(to!=='draft')return null;
 return {events:[...events,{state:to,time,base:r.fingerprint,fields:f}]}
}
return {categories,states,transitions,build,classify,validDate,addDays,loadDrafts,advance,cleanFields,fieldsValid,validSource};
});
