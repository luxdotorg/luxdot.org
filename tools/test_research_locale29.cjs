'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),readJson=f=>JSON.parse(read(f));
const langs='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const window={};vm.runInNewContext(read('luxdot-research-locales29.js'),{window});const L=window.LuxDotResearchLocales29;
assert.deepEqual(Array.from(L.languages),langs);
const cluster=readJson('data/luxdot-2-clusters.json');
for(const l of langs){
 assert.equal(Object.keys(L.packs[l]).length,48);
 for(const c of cluster.clusters)assert.ok(L.lookup(l,c.name[1]));
 for(const label of [...read('research.html').matchAll(/data-lx2-label="([^"]+)"/g)].map(m=>JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&'))[1]))assert.ok(L.lookup(l,label),l+' '+label);
}
const d=readJson('data/research-excerpts29.json'),quality=readJson('data/research-quality.json').records,inv=readJson('data/i18n-coverage.json');
assert.equal(Object.keys(d.records).length,14);
assert.equal(Object.values(d.records).filter(r=>r.translationStage===30).length,9);
const doc={readyState:'loading',addEventListener(){}};
vm.runInNewContext(read('research-excerpts29.js'),{window,document:doc});
const V=window.LuxDotEvidence29;
for(const [p,r] of Object.entries(d.records)){
 const c=quality[p].claims[r.claimIndex];assert.ok(V.verified(r,quality[p]),p);
 assert.equal(V.verified({...r,anchorClaim:'changed'},quality[p]),false);
 assert.equal(V.verified({...r,anchorScope:'changed'},quality[p]),false);
 assert.equal(V.verified(r,{claims:[{...c,sources:[]}]}),false);
 assert.equal(V.verified(r,{claims:[{...c,sources:[{url:'https://example.invalid/replaced'}]}]}),false);
 assert.deepEqual(Object.keys(r.translations).sort(),langs.slice().sort());
 for(const l of langs){const x=r.translations[l];assert.equal(x.length,3);x.forEach(v=>assert.ok(v.trim().length>0));}
 for(const [i,l] of ['ar','en','nl'].entries()){assert.equal(r.translations[l][1],c.claim[i]);assert.equal(r.translations[l][2],c.scope[i]);}
 assert.ok(read(p).includes('data-lux-evidence29')&&read(p).includes('/research-excerpts29.js?v=32'));
 assert.deepEqual(inv[p].localizedModules['reviewed-excerpt'],langs);assert.ok(inv[p].native.length<18);
}
const clean=V.validatedCatalog(d.records,quality);assert.equal(Object.keys(clean).length,14);
const stale=Object.fromEntries(Object.entries(d.records).map(([p,r],i)=>[p,i===0?{...r,anchorScope:'stale'}:r]));
assert.equal(Object.keys(V.validatedCatalog(stale,quality)).length,13);
const reviewedPrimaries=new Set(cluster.records.filter(r=>!r.aliasOf&&quality[r.id]?.claims?.length).map(r=>r.primary));
const coveredPrimaries=new Set(cluster.records.filter(r=>!r.aliasOf&&clean[r.id]).map(r=>r.primary));
assert.deepEqual([...coveredPrimaries].sort(),[...reviewedPrimaries].sort());
assert.equal(reviewedPrimaries.size,11);assert.ok(!reviewedPrimaries.has('cosmos'));
for(const l of langs)for(const k of ['Only studies with a translated evidence excerpt','Translated evidence excerpts','Translation coverage temporarily unavailable','No matching studies'])assert.ok(L.lookup(l,k),l+' '+k);
assert.deepEqual(inv['research.html'].localizedModules['research-clusters'],langs);assert.ok(inv['research.html'].native.length<18);
const report=read('research-report.js');for(const l of langs.filter(l=>!['ar','en','nl'].includes(l)))assert.ok(report.includes(JSON.stringify(L.lookup(l,'Print page report'))));
const s=read('luxdot-2-research.js');for(const token of ['title(r)','Original title','root.dataset.luxLocalized=lang','u.searchParams.set(\'lang\',lang)','Reviewed evidence excerpt'])assert.ok(s.includes(token),token);
console.log('LX29: 18 × 48 local labels; 12 clusters; 14 × 18 evidence excerpts bound to current checked claims and limitations; stale claims suppressed, original-title fallback and locale links passed.');
