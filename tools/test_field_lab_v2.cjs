const assert=require('node:assert/strict');
const M=require('../field-lab-v2-model.js');require('../field-lab-v2-data.js');
const D=globalThis.LX_FIELD_DATA;
assert.equal(D.protocols.length,9);assert.equal(new Set(D.protocols.map(p=>p.code)).size,9);assert.equal(D.checks.length,6);
for(const p of D.protocols)for(const k of ['question','comparison','measure','limits'])assert(p[k].length===3&&p[k].every(Boolean));
for(const [k,v] of Object.entries(D.ui))assert(v.length===3&&v.every(Boolean),k);
assert.equal(D.pilot.qa.length,3);assert.equal(D.pilot.stimulus[1].length,3);
let r=M.calculate({assigned:8,completed:8,perfect:4},{assigned:8,completed:7,perfect:5});
assert.equal(r.A.rate,50);assert.equal(r.B.incomplete,1);assert(Math.abs(r.difference-(500/7-50))<1e-10);
assert.equal(r.B.completion,87.5);
assert.equal(M.report(r,'rehearsal','ar').status,'synthetic-rehearsal');assert.equal(M.report(r,'field','nl').verified,false);
assert.equal(M.csv(r,'rehearsal').trim().split('\r\n').length,3);
for(const bad of [{assigned:8,completed:9,perfect:4},{assigned:8,completed:8,perfect:9},{assigned:-1,completed:0,perfect:0},{assigned:8,completed:NaN,perfect:0},{assigned:8,completed:7,perfect:1.5},{assigned:8,completed:7,perfect:null},{assigned:21,completed:1,perfect:1}])assert.equal(M.calculate(bad,r.B),null);
let zero={assigned:0,completed:0,perfect:0};assert.equal(M.calculate(zero,zero),null);assert.equal(M.calculate(zero,r.B).difference,null);assert.equal(M.calculate({assigned:1,completed:0,perfect:0},r.B).A.rate,null);
assert.equal(M.calculate({assigned:20,completed:0,perfect:0},r.B),null);
for(let n of [12,14,16,18,20]){let seq=M.allocation(n,()=>0);assert.equal(seq.length,n);assert.equal(seq.filter(x=>x==='A').length,n/2);for(let i=0;i<n;i+=2)assert.notEqual(seq[i],seq[i+1]);assert.equal(M.allocation(n,()=>1)[0],'A');}
assert.equal(M.allocation(13,()=>1),null);assert.equal(M.allocation(12,()=>2),null);console.log('PASS: nine protocols; three locales; counts, missing denominators, caps, provenance and balanced allocation');
