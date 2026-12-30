const assert=require('node:assert/strict'),fs=require('node:fs');
const G=require('../living-graph33-core'),E=require('../living-graph36-core'),C=require('../comparison38-core'),A=require('../argument39-core'),X=require('../gap40-core'),L=require('../gap40-locales');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const model=G.build(read('data/semantic-network.json'),read('data/luxdot-2-clusters.json'),read('research-manifest.json'),read('data/research-excerpts29.json').records),quality=read('data/research-quality.json'),triage=read('data/review-triage.json').records,evidence=E.build(model,quality),data=C.build(model,evidence,triage),audit=X.build(data,A);
assert(audit);assert.equal(X.build(null,A),null);
assert.deepEqual(audit.counts,{total:311,actionable:233,byKind:{inventory:1,scope:138,unverified:223,role:0,unassigned:232,comparison:198},byLevel:{foundation:138,provenance:95,refinement:0,none:48,restricted:16,tool:14}});
for(const r of audit.records){
 const original=evidence.records.get(r.href),tree=A.build(data,r.href);
 if(data.blocked.has(r.href)){assert.equal(r.level,'restricted');assert.equal(r.gaps.length,0);assert.deepEqual(r.restriction,data.blocked.get(r.href));assert(!r.counts);continue}
 if(X.toolPages.has(r.href)&&model.by.get(r.href).cluster==='tools'&&!original.registered){assert.equal(r.level,'tool');assert(!r.gaps.length);assert(!r.counts);continue}
 const m=new Map(r.gaps.map(g=>[g.kind,g]));
 assert.equal(m.has('inventory'),!original.listed.size);
 assert.equal(m.has('scope'),!original.claims.length);
 assert.equal(m.has('comparison'),!tree.comparison);
 assert.equal(m.get('unverified')?.count||0,[...original.listed.values()].filter(s=>s.review==='unverified').length);
 for(const s of m.get('unverified')?.refs||[])assert.equal(original.listed.get(s.url).review,'unverified');
 assert.equal(m.get('unassigned')?.count||0,tree.unassigned);
 for(const s of m.get('unassigned')?.refs||[])assert.equal(tree.by.get(s.node).url,s.url);
 if(r.level==='none')assert(r.gaps.every(g=>g.kind==='comparison'));if(r.level==='foundation')assert(m.has('scope')||m.has('inventory'));
}
for(const k of X.kinds)assert.equal(X.filter(audit,{kind:k}).length,audit.counts.byKind[k]);
for(const k of X.levels)assert.equal(X.filter(audit,{level:k}).length,audit.counts.byLevel[k]);
for(const g of model.groups){const set=new Set(model.nodes.filter(n=>n.cluster===g.id).map(n=>n.href));assert.equal(X.filter(audit,{cluster:g.id}).length,set.size);assert(X.filter(audit,{cluster:g.id,kind:'scope',ids:set}).every(r=>r.cluster===g.id&&r.gaps.some(x=>x.kind==='scope')))}
assert.equal(X.filter(audit,{ids:new Set()}).length,0);
const missing=C.build(model,evidence,{});assert.equal(X.build(missing,A),null);
const sample=data.allowed.find(n=>evidence.records.get(n.href).comparison),rr=evidence.records.get(sample.href),orig=rr.comparison;rr.comparison={...orig,support_sources:[],counter_sources:[{url:'https://example.invalid/unregistered',title:'Synthetic test'}]};const synthetic=X.build(data,A).by.get(sample.href).gaps.find(g=>g.kind==='role');assert.equal(synthetic.count,2);assert.deepEqual(synthetic.nodes,['question','counter-source-1']);assert.equal(synthetic.refs[0].url,'https://example.invalid/unregistered');rr.comparison=orig;
assert.equal(audit.records.filter(r=>r.level==='tool').length,14);assert(!audit.records.some(r=>r.level==='tool'&&!X.toolPages.has(r.href)));assert.equal(model.edges.length,963);
assert.equal(L.languages.length,18);for(const l of L.languages)for(const k of L.keys)assert(L.lookup(l,k)&&L.lookup(l,k)!==k);
for(const f of ['research.html','research-quality.html','knowledge-workbench.html','institutional-memory.html'])assert(fs.readFileSync(f,'utf8').includes('data-lx40-gap'));
assert(fs.readFileSync('knowledge-graph.html','utf8').includes('gap40-ui.js'));
console.log('LX40: 311 dossiers; 233 documentation work, 138 foundation, 95 source review, 48 no required check, 16 restricted, 14 tool/index pages excluded; exact references, optional comparison, role mismatch, intersecting filters, 18 locales; 963 graph pairs unchanged');
