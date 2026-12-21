(function(root){
'use strict';
const fields={
 litter:{keys:['distance','plastic','paper','metal','other'],example:[{distance:200,plastic:12,paper:8,metal:4,other:6},{distance:200,plastic:7,paper:5,metal:2,other:4}]},
 reuse:{keys:['total','reused','repaired','discarded'],example:[{total:12,reused:4,repaired:2,discarded:4}]},
 nature:{keys:['minutes','birds','insects','other'],example:[{minutes:20,birds:4,insects:2,other:1},{minutes:20,birds:3,insects:4,other:1}]},
 energy:{keys:['days','kwh'],example:[{days:7,kwh:42},{days:7,kwh:35}]}
};
const integer=(n,max=100000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
function read(track,a){
 if(!Object.hasOwn(fields,track)||!a||!fields[track].keys.every(k=>Object.hasOwn(a,k)))return null;
 const v=Object.fromEntries(fields[track].keys.map(k=>[k,a[k]]));
 if(track==='litter'){if(!finite(v.distance,1,10000)||!['plastic','paper','metal','other'].every(k=>integer(v[k])))return null;let total=v.plastic+v.paper+v.metal+v.other;return {inputs:v,total,rate:100*total/v.distance,denominator:v.distance};}
 if(track==='reuse'){if(!Object.values(v).every(x=>integer(x))||v.total===0||v.reused+v.repaired+v.discarded>v.total)return null;let kept=v.reused+v.repaired;return {inputs:v,total:v.total,rate:100*kept/v.total,kept,unresolved:v.total-kept-v.discarded,denominator:v.total};}
 if(track==='nature'){if(!integer(v.minutes,240)||v.minutes===0||!['birds','insects','other'].every(k=>integer(v[k])))return null;let total=v.birds+v.insects+v.other;return {inputs:v,total,rate:10*total/v.minutes,denominator:v.minutes};}
 if(track==='energy'){if(!integer(v.days,365)||!v.days||!finite(v.kwh,0,100000))return null;return {inputs:v,total:v.kwh,rate:v.kwh/v.days,denominator:v.days};}
 return null;
}
function calculate(track,first,second,matched=false){
 let A=read(track,first);if(!A)return null;
 if(track==='reuse')return {track,A,B:null,delta:null,relative:null,comparable:null,unit:'percent'};
 let B=read(track,second);if(!B)return null;
 return {track,A,B,delta:B.rate-A.rate,relative:A.rate===0?null:100*(B.rate-A.rate)/A.rate,comparable:matched===true&&A.denominator===B.denominator,unit:{litter:'items/100m',nature:'observations/10min',energy:'kWh/day'}[track]};
}
function report(r,mode,language){
 if(!r||!['rehearsal','observed'].includes(mode))return null;
 return {schema:'luxdot.environment.measurement.v1',protocol:'LX-ENV-001',version:'1.0',language,mode,status:mode==='observed'?'self-reported-unverified':'synthetic-example',verified:false,interpretation:'Descriptive only. No causal inference or extrapolation; no automatic publication.',...r};
}
function csv(r,mode){
 if(!r||!['rehearsal','observed'].includes(mode))return null;
 let rows=[['protocol','track','mode','status','period','metric','value','unit']];
 for(let [period,a] of [['baseline',r.A],['followup',r.B]]){
  if(!a)continue;for(let [k,v] of Object.entries(a.inputs))rows.push(['LX-ENV-001',r.track,mode,mode==='observed'?'unverified':'synthetic',period,k,v,'']);
  rows.push(['LX-ENV-001',r.track,mode,mode==='observed'?'unverified':'synthetic',period,'rate',a.rate,r.unit]);
  if(r.track==='reuse')rows.push(['LX-ENV-001',r.track,mode,mode==='observed'?'unverified':'synthetic',period,'unresolved',a.unresolved,'items']);
 }
 if(r.B){rows.push(['LX-ENV-001',r.track,mode,mode==='observed'?'unverified':'synthetic','comparison','change',r.delta,r.unit],['LX-ENV-001',r.track,mode,mode==='observed'?'unverified':'synthetic','comparison','matched',r.comparable,'']);}
 return rows.map(x=>x.join(',')).join('\r\n')+'\r\n';
}
const api={fields,read,calculate,report,csv};if(typeof module==='object'&&module.exports)module.exports=api;else root.LX_ENV_MODEL=api;
})(globalThis);
