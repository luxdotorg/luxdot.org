const assert=require('node:assert/strict'),fs=require('node:fs');
const G=require('../living-graph33-core'),E=require('../living-graph36-core'),C=require('../comparison38-core'),A=require('../argument39-core'),X=require('../gap40-core'),R=require('../enrichment41-core'),L=require('../enrichment41-locales');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const model=G.build(read('data/semantic-network.json'),read('data/luxdot-2-clusters.json'),read('research-manifest.json'),read('data/research-excerpts29.json').records),quality=read('data/research-quality.json'),batch=read('data/research-enrichment41.json'),ledger=read('data/research-lifecycle.json'),data=C.build(model,E.build(model,quality),read('data/review-triage.json').records),audit=X.build(data,A),program=R.build(batch,quality,data,audit);
assert(program);assert.equal(program.rows.length,5);assert.equal(program.claims,10);assert.equal(program.refs,11);assert.equal(program.remaining,3);assert.equal(model.edges.length,963);
for(const row of program.rows){
 assert.equal(row.before.claims,0);assert.equal(row.after.claims,2);assert.equal(row.after.level,['abu-simbel.html','ellora-caves.html'].includes(row.id)?'none':'provenance');
 const q=quality.records[row.id];assert.equal(q.review_cycle,41);assert.equal(q.reviewed_on,program.date);assert.deepEqual(row.claims,q.claims);
 for(const c of row.claims){assert.equal(c.claim.length,3);assert.equal(c.scope.length,3);assert(c.sources.every(s=>R.safeURL(s.url)&&s.locator));}
 const h=ledger.records[row.id].history;assert.equal(h.at(-1).kind,'evidence-change');assert.equal(h.at(-1).claims,2);assert.equal(h.at(-2).claims,0);
}
assert.equal(L.languages.length,18);for(const l of L.languages)for(const k of L.keys)assert(L.lookup(l,k));
assert(!R.build(null,quality,data,audit));assert(!R.safeURL('javascript:alert(1)'));assert(!R.safeURL('https://user:password@example.org'));
const mutated=()=>structuredClone(batch);
let b=mutated();b.records['abu-simbel.html'].claims[0].claim[0]='altered';assert(!R.build(b,quality,data,audit));
b=mutated();b.records['abu-simbel.html'].claims[0].sources[0].url='javascript:alert(1)';assert(!R.build(b,quality,data,audit));
b=mutated();b.records['abu-simbel.html'].method=[];assert(!R.build(b,quality,data,audit));
b=mutated();delete b.records['abu-simbel.html'];assert(!R.build(b,quality,data,audit));
const blocked={...data,blocked:new Map([...data.blocked,['abu-simbel.html',{}]])};assert(!R.build(batch,quality,blocked,audit));
for(const file of ['research.html','research-quality.html','knowledge-workbench.html','institutional-memory.html'])assert(fs.readFileSync(file,'utf8').includes('enrichment41-entry.js'));
console.log('LX41: five scoped dossiers, ten claims, eleven exact sources, three remaining checks; locale, provenance, immutable graph and fail-closed boundaries passed.');
