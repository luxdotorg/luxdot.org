(function(root){
'use strict';
const fields=['assigned','completed','perfect'],MAX=20;
const validCount=x=>Number.isSafeInteger(x)&&x>=0&&x<=MAX;
function arm(a){if(!a||!fields.every(k=>validCount(a[k]))||a.perfect>a.completed||a.completed>a.assigned)return null;return {...a,incomplete:a.assigned-a.completed,rate:a.completed===0?null:100*a.perfect/a.completed,completion:a.assigned===0?null:100*a.completed/a.assigned};}
function calculate(a,b){const A=arm(a),B=arm(b);if(!A||!B||A.assigned+B.assigned>MAX||A.assigned+B.assigned===0)return null;return {A,B,difference:A.rate===null||B.rate===null?null:B.rate-A.rate,total:A.assigned+B.assigned};}
function allocation(size,random){if(![12,14,16,18,20].includes(size)||typeof random!=='function')return null;const out=[];for(let i=0;i<size;i+=2){const v=random();if(v!==0&&v!==1)return null;out.push(...(v?['A','B']:['B','A']));}return out;}
function report(r,mode,language){if(!r||!['rehearsal','field'].includes(mode))return null;return {schema:'luxdot.ss04.aggregate.v2',protocol:'SS04-P01',version:'2.0',language,mode,status:mode==='field'?'self-reported-unverified':'synthetic-rehearsal',verified:false,units:{rate:'percent',difference:'percentage points'},...r,limitations:'Feasibility only; no causal or population inference. No participant-level records. Missing denominators produce null.'};}
function csv(r,mode){if(!r||!['rehearsal','field'].includes(mode))return null;const rows=[['protocol','mode','status','arm','assigned','completed','perfect','incomplete','perfect_pct','completion_pct','difference_B_minus_A_pp']];for(const k of ['A','B']){let a=r[k];rows.push(['SS04-P01',mode,mode==='field'?'unverified':'synthetic',k,a.assigned,a.completed,a.perfect,a.incomplete,a.rate??'',a.completion??'',k==='B'?r.difference??'':'']);}return rows.map(x=>x.join(',')).join('\r\n')+'\r\n';}
const api={fields,MAX,arm,calculate,allocation,report,csv};if(typeof module==='object'&&module.exports)module.exports=api;else root.LX_FIELD_MODEL=api;
})(globalThis);
