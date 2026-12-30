const assert=require('node:assert/strict'),fs=require('fs'),A=require('../local-atlas42-core'),L=require('../local-atlas42-locales'),G=require('../living-graph33-locales');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),batch=read('data/local-atlas42.json'),q=read('data/research-quality.json'),canonical=read('data/research-reviewed-claims.json'),ledger=read('data/research-lifecycle.json'),model=A.build(batch,q);
assert(model);assert.equal(model.rows.length,5);assert.equal(model.claims,10);assert.equal(model.refs,8);assert.equal(model.timeline.length,10);
assert.deepEqual(A.filter(model,'chaam').rows.map(r=>r.id),['chaam-deep-history.html','chaam-genealogy.html']);assert.equal(A.filter(model,'breda').timeline.length,6);assert.equal(A.filter(model,'not-a-city').rows.length,5);
for(let i=1;i<model.timeline.length;i++)assert(model.timeline[i].year>=model.timeline[i-1].year);
for(const row of model.rows){const h=ledger.records[row.id].history;assert.equal(h.at(-1).kind,'evidence-change');assert.equal(h.at(-2).claims,row.before.claims);assert.equal(h.at(-1).claims,row.before.claims+2);assert.equal(row.after.sources,row.before.sources);assert(row.after.unverified<=row.before.unverified);assert.equal(canonical.records[row.id].review_cycle,42);assert.deepEqual(q.records[row.id].claims,canonical.records[row.id].claims);assert(fs.readFileSync(row.id,'utf8').includes('data-record="'+row.id+'"'))}
assert.equal(read('data/semantic-network.json').edges.length,963);
assert.deepEqual([...L.languages].sort(),[...G.languages].sort());for(const l of L.languages)for(const k of L.keys)assert(L.lookup(l,k)!==k);
const mutate=()=>structuredClone(batch);
let b=mutate();b.records['chaam-deep-history.html'].events[0].evidence.claim[0]='altered';assert(!A.build(b,q));
b=mutate();b.records['waalse-kerk-breda.html'].city='chaam';assert(!A.build(b,q));
b=mutate();b.records['waalse-kerk-breda.html'].events[0].period='1445';assert(!A.build(b,q));
b=mutate();b.records['waalse-kerk-breda.html'].events[0].evidence.sources[0].url='javascript:alert(1)';assert(!A.build(b,q));assert(!A.safeURL('https://user:pass@example.org'));
b=mutate();delete b.records['chaam-genealogy.html'];assert(!A.build(b,q));
for(const f of ['shaam-breda.html','knowledge-graph.html','research.html','research-quality.html','knowledge-workbench.html','institutional-memory.html'])assert(fs.readFileSync(f,'utf8').includes('local-atlas42-locales.js'));
console.log('LX42: five public dossiers, two towns, ten new scoped claims, eight reviewed URLs; five evidence-history appends, 963 unchanged graph pairs, exact canonical match, chronological/city filters, 18 locale packs, fail-closed data.');
