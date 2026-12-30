const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const G=require('../living-graph33-core'),E=require('../living-graph36-core'),L=require('../living-graph36-locales'),GL=require('../living-graph33-locales');
const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p)));
const model=G.build(read('data/semantic-network.json'),read('data/luxdot-2-clusters.json'),read('research-manifest.json'),{});
const doc=read('data/research-quality.json'),before=JSON.stringify(model.edges);
const data=E.build(model,doc),s=E.scope(data);
assert.equal(model.nodes.length,311);assert.equal(model.edges.length,963);
assert.equal(s.pairs.length,model.edges.length);assert.equal(s.records.length,model.nodes.length);
assert.equal(s.pairs.length,Object.values(s.counts).reduce((a,b)=>a+b,0));
assert.deepEqual(s.counts,{dual:11,single:42,listed:296,other:614});
assert.equal(s.claims,159);assert.equal(s.sources.length,1037);
assert.equal(JSON.stringify(model.edges),before);
for(const p of s.pairs){
 assert(model.edges.includes(p.edge));assert.equal(p.id,G.pairKey(p.edge));
 if(p.category==='dual')assert(p.shared.some(r=>r.aClaims.length&&r.bClaims.length));
 for(const sh of p.shared)for(const [id,claims] of [[p.a,sh.aClaims],[p.b,sh.bClaims]])for(const c of claims){
  assert(c.sources.some(c=>c.url===sh.url));assert(data.records.get(id).bySource.get(sh.url).includes(c));assert(c.scope.length===3);
  assert.equal(data.records.get(id).listed.get(sh.url).review,'checked-for-scoped-claim');
 }
}
assert(data.records.get('chosen-balance.html').triage.state==='unsupported');
assert(data.records.get('quantum-entanglement.html').comparison.disposition==='unsupported');
const p=s.pairs.find(p=>p.category==='dual'), subset=E.scope(data,new Set([p.a,p.b]),[p.edge]);assert.equal(subset.pairs.length,1);assert.equal(subset.counts.dual,1);assert(subset.sources.every(x=>x.occurrences.every(o=>[p.a,p.b].includes(o.href))));
const altered=structuredClone(doc);for(const sh of p.shared){for(const endpoint of [p.a,p.b])for(const claim of altered.records[endpoint].claims)for(const ref of claim.sources)if(ref.url===sh.url)ref.url+='?different-excerpt'}
const noExact=E.build(model,altered);assert.equal(noExact.byPair.get(p.id).category,'listed');
assert.equal(E.build(model,null),null);assert.equal(E.build(model,{schema:doc.schema,records:[]}),null);assert.equal(E.url('javascript:alert(1)'),null);assert.equal(E.url('https://user:pass@www.example.org'),null);
for(const l of GL.languages){assert(L.languages.includes(l));for(const k of L.keys)assert(L.lookup(l,k)&&L.lookup(l,k)!==k)}
for(const f of ['research.html','knowledge-workbench.html','research-quality.html'])assert(fs.readFileSync(path.join(__dirname,'..',f),'utf8').includes('data-lx36-evidence'));
console.log('LX36 passed: '+s.pairs.length+' unchanged pairs; '+JSON.stringify(s.counts)+'; '+s.claims+' scoped claims in graph; '+s.sources.length+' exact reference URLs; fail closed, scope, exclusion visibility, no inferred edges, 18 languages.');
