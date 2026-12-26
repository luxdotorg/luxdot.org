const assert=require('node:assert/strict');
const fs=require('node:fs');
const M=require('../environment-sustainability-model.js');require('../environment-sustainability-data.js');const D=globalThis.LX_ENV_DATA;
assert.deepEqual(Object.keys(M.fields),Object.keys(D.tracks));
const triple=x=>assert(Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'&&y.length));
for(let v of Object.values(D.ui))triple(v);
for(let tr of Object.values(D.tracks))for(let k of ['name','short','goal','method','metric','limits','safety'])triple(tr[k]);
for(let s of D.sources){triple(s.name);triple(s.desc);assert(s.url.startsWith('https://'));}for(let c of D.checks)triple(c);for(let c of D.steps)triple(c);
for(let [track,f] of Object.entries(M.fields)){
 let r=M.calculate(track,...f.example,true);assert(r,track);
 assert.equal(M.report(r,'rehearsal','ar').status,'synthetic-example');
 assert.equal(M.report(r,'observed','nl').verified,false);
 assert(M.csv(r,'observed').includes('unverified'));
 assert.equal(M.report(r,'fake','en'),null);
 for(const key of f.keys){let bad={...f.example[0],[key]:null};assert.equal(M.calculate(track,bad,f.example[1]),null,track+key)}
}
let L=M.calculate('litter',M.fields.litter.example[0],M.fields.litter.example[1],true);assert.equal(L.A.rate,15);assert.equal(L.B.rate,9);assert.equal(L.delta,-6);assert.equal(L.relative,-40);assert(L.comparable);
assert.equal(M.calculate('litter',{distance:0,plastic:0,paper:0,metal:0,other:0},L.B.inputs,true),null);
assert.equal(M.calculate('litter',{distance:100,plastic:0,paper:0,metal:0,other:0},L.B.inputs,true).relative,null);
assert.equal(M.calculate('litter',{...L.A.inputs,distance:101},L.B.inputs,true).comparable,false);
assert.equal(M.calculate('litter',L.A.inputs,L.B.inputs,false).comparable,false);
let R=M.calculate('reuse',M.fields.reuse.example[0]);assert.equal(R.A.rate,50);assert.equal(R.A.unresolved,2);assert.equal(R.B,null);assert.equal(M.calculate('reuse',{total:4,reused:4,repaired:2,discarded:0}),null);assert.equal(M.calculate('reuse',{total:0,reused:0,repaired:0,discarded:0}),null);
let N=M.calculate('nature',...M.fields.nature.example,true);assert.equal(N.A.rate,3.5);assert.equal(N.B.rate,4);assert.equal(M.calculate('nature',{...N.A.inputs,birds:1.5},N.B.inputs,true),null);
let E=M.calculate('energy',...M.fields.energy.example,true);assert.equal(E.A.rate,6);assert.equal(E.B.rate,5);assert.equal(M.calculate('energy',{days:0,kwh:3},E.B.inputs,true),null);assert.equal(M.calculate('energy',{days:7,kwh:-1},E.B.inputs,true),null);
assert.equal(M.calculate('__proto__',{}),null);
const html=fs.readFileSync(require.resolve('../environment-sustainability.html'),'utf8'),js=fs.readFileSync(require.resolve('../environment-sustainability.js'),'utf8');
for(let [,k] of html.matchAll(/data-t="([^"]+)"/g))assert(Object.hasOwn(D.ui,k),'missing translation '+k);
for(let [,id] of js.matchAll(/\$\('([^']+)'\)/g))assert(html.includes('id="'+id+'"'),'missing element '+id);
assert(!/\bfetch\(|localStorage\.setItem|navigator\.geolocation|XMLHttpRequest/.test(js));
const projects=fs.readFileSync(require.resolve('../luxdot-projects-v5.js'),'utf8');assert(projects.includes("'06','environment-sustainability.html','pilot'"));assert(!projects.includes('["البيئة والاستدامة","Environment & Sustainability","برنامج بيئي'));
console.log('PASS: 4 tracks, 3 languages, all HTML keys and IDs, validation, matched conditions, zero baselines, provenance, no input submission, project registration.');
