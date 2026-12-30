const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('../living-graph33-core'),I=require('../living-graph35-core'),L=require('../living-graph35-locales'),L33=require('../living-graph33-locales');
const db=require('../data/semantic-network.json'),structure=require('../data/luxdot-2-clusters.json'),manifest=require('../research-manifest.json'),triage=require('../data/review-triage.json').records;
const m=G.build(db,structure,manifest,{}),before=JSON.stringify({nodes:m.nodes,edges:m.edges}),data=I.build(m,triage),s=I.scope(data,m);
assert.deepEqual([...L.languages].sort(),[...L33.languages].sort());for(const l of L.languages){assert.equal(Object.keys(L.packs[l]).length,L.keys.length);for(const k of L.keys)assert(L.lookup(l,k).trim())}
assert.equal(s.nodes.length,311);assert.equal(s.edges.length,963);assert.deepEqual(s.counts,{unlinked:19,unclassified:25,awaiting:9,unscoped:135,noRegister:33});
assert.equal(s.gaps.length,177);assert.equal(s.crossPairs,290);assert.equal(s.proposals.length,15);assert(data.triageAvailable);
assert.deepEqual(I.build(m,triage).proposals,s.proposals);
assert.equal(JSON.stringify({nodes:m.nodes,edges:m.edges}),before);
assert.equal(new Set(s.proposals.map(p=>p.id)).size,s.proposals.length);
for(const p of s.proposals){
 assert(p.bridges.length);assert(!data.direct.has(p.id));assert(I.families[p.family].includes(p.a)&&I.families[p.family].includes(p.b));assert(p.domains.length);
 for(const id of [p.a,p.b]){const n=m.by.get(id);assert.equal(n.quality.stage,'scoped-review');assert(n.quality.claims>0);assert(!triage[id]||triage[id].state==='scoped');assert(p.domains.every(d=>n.domains.includes(d)))}
 for(const x of p.bridges){assert(data.lookup.has(x.aKey)&&data.lookup.has(x.bKey));assert.equal(x.aKey,I.pair(p.a,x.href));assert.equal(x.bKey,I.pair(p.b,x.href));assert(x.aKinds.length&&x.bKinds.length);assert.deepEqual(x.aKinds,I.safeKinds(data.lookup.get(x.aKey)));assert.deepEqual(x.bKinds,I.safeKinds(data.lookup.get(x.bKey)));assert(!triage[x.href]||triage[x.href].state==='scoped')}
 assert.equal(G.validateScene({proposal:p.id},m).proposal,p.id);
}
for(const bad of [null,{},[],{'chosen-balance.html':{state:'unknown'}}]){const d=I.build(m,bad);assert(!d.triageAvailable);assert.equal(d.proposals.length,0);assert.equal(d.gaps.length,177)}
const p=s.proposals[0],limited=I.scope(data,m,new Set([p.a,p.b]));assert.equal(limited.proposals.length,0);assert.equal(limited.edges.length,0);
const b=p.bridges[0],scoped=I.scope(data,m,new Set([p.a,p.b,b.href]));assert.equal(scoped.proposals.length,1);assert.equal(scoped.proposals[0].bridges.length,1);assert.equal(scoped.edges.length,2);
assert.equal(s.coverage.reduce((n,g)=>n+g.records,0),311);assert.equal(s.coverage.reduce((n,g)=>n+g.internal,0),963-290);assert.equal(s.coverage.reduce((n,g)=>n+g.cross,0),2*290);
assert.deepEqual(I.validDrafts({[p.id]:{status:'queued',note:'x'.repeat(650),updated:'2026-12-29T21:00:00Z'},bad:{status:'queued'},[s.gaps[0].id]:{status:'approved'}},data),{[p.id]:{status:'queued',note:'x'.repeat(600),updated:'2026-12-29T21:00:00Z'}});
assert.equal(G.validateScene({proposal:G.pairKey(m.edges[0])},m).proposal,'');assert.equal(G.validateScene({proposal:'../../x|evil'},m).proposal,'');
const html=fs.readFileSync('knowledge-graph.html','utf8');for(const f of ['living-graph35-core.js','living-graph35-ui.js','living-graph35-locales.js'])assert(html.indexOf(f)<html.indexOf('living-graph33.js'));
for(const f of ['research.html','kaizen-observatory.html','knowledge-workbench.html'])assert(fs.readFileSync(f,'utf8').includes('data-lx35-intel'));
const ui=fs.readFileSync('living-graph35-ui.js','utf8');assert(!/fetch\(|XMLHttpRequest|sendBeacon/.test(ui),'No transmission of local queue');
console.log('LX35 passed: 177 records with indexing/review gaps, 15 bounded comparison proposals, 290 cross-cluster pairs, evidence path and no inferred edges, scope integrity, exclusion fail-closed, local-only drafts, 18 UI languages.');
