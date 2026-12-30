const assert=require('node:assert/strict'),fs=require('node:fs');
const G=require('../living-graph33-core'),E=require('../living-graph36-core'),C=require('../comparison38-core'),L=require('../comparison38-locales');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const model=G.build(read('data/semantic-network.json'),read('data/luxdot-2-clusters.json'),read('research-manifest.json'),read('data/research-excerpts29.json').records),quality=read('data/research-quality.json'),triage=read('data/review-triage.json').records,evidence=E.build(model,quality),data=C.build(model,evidence,triage);
assert(data);assert.equal(data.allowed.length+data.blocked.size,model.nodes.length);assert.equal(data.allowed.length,295);assert.equal(data.blocked.size,16);
assert.equal(C.build(model,evidence,null),null);assert.equal(C.build(model,evidence,{}),null);
const mismatch={...triage};delete mismatch[[...data.blocked.keys()][0]];assert.equal(C.build(model,evidence,mismatch),null);
assert.equal(data.example.length,2);
const [a,b]=data.example,cmp=C.compare(data,a,b);assert(cmp.edge);assert(cmp.shared.length>0);assert(cmp.a.record.claims.length&&cmp.b.record.claims.length);
for(const s of cmp.shared){assert(cmp.a.record.listed.has(s.url)&&cmp.b.record.listed.has(s.url));assert(['checked','context','unverified'].includes(s.a));assert(['checked','context','unverified'].includes(s.b))}
assert.equal(cmp.shared.length+cmp.onlyA,cmp.a.record.listed.size);assert.equal(cmp.shared.length+cmp.onlyB,cmp.b.record.listed.size);
const swap=C.compare(data,b,a);assert.equal(swap.a.record.href,b);assert.equal(swap.onlyB,cmp.onlyA);assert.deepEqual(new Set(swap.shared.map(s=>s.url)),new Set(cmp.shared.map(s=>s.url)));
assert.equal(C.compare(data,a,a),null);assert.equal(C.compare(data,'missing.html',b),null);
const blocked=[...data.blocked.keys()][0],restricted=C.compare(data,blocked,b);assert(restricted.restricted.length===1&&!restricted.shared&&!restricted.edge);
assert.equal(C.resolve(data,blocked),blocked);assert.equal(C.resolve(data,'javascript:alert(1)'),'');
const x=data.allowed.find(n=>n.href!==a&&!data.edges.has(C.pair(n.href,a)));assert(x);const unlinked=C.compare(data,a,x.href);assert.equal(unlinked.edge,null);assert.equal(model.edges.length,963);
assert.equal(C.url('https://example.org/a#x'),true);assert.equal(C.url('javascript:alert(1)'),false);assert.equal(C.url('https://user:pass@example.org/'),false);
// Exact URL identity: differing fragments do not match, shared reference can be distinct even with no edge.
const ra={href:'a.html',listed:new Map([['https://example.org/p#A',{url:'https://example.org/p#A',review:'unverified'}],['https://example.org/p',{url:'https://example.org/p',review:'context-reviewed'}]]),claims:[],bySource:new Map()};
const rb={href:'b.html',listed:new Map([['https://example.org/p#B',{url:'https://example.org/p#B',review:'unverified'}],['https://example.org/p',{url:'https://example.org/p',review:'checked-for-scoped-claim'}]]),claims:[],bySource:new Map()};
const both=C.compare({model:{by:new Map([['a.html',{}],['b.html',{}]])},evidence:{records:new Map([[ra.href,ra],[rb.href,rb]])},blocked:new Map(),edges:new Map()},ra.href,rb.href);
assert.equal(both.shared.length,1);assert.equal(both.shared[0].a,'context');assert.equal(both.shared[0].b,'unverified');assert.equal(both.edge,null);
for(const side of [cmp.a,cmp.b])for(const [field,role] of [['support','support_sources'],['counter','counter_sources']])for(const ref of side[field])assert(side.record.comparison[role].some(x=>x.url===ref.url));
assert.equal(L.languages.length,18);for(const l of L.languages)for(const k of L.keys)assert(L.lookup(l,k)&&L.lookup(l,k)!==k);
for(const f of ['research.html','research-quality.html','knowledge-workbench.html','institutional-memory.html'])assert(fs.readFileSync(f,'utf8').includes('data-lx38-compare'));
assert(fs.readFileSync('knowledge-graph.html','utf8').includes('comparison38-ui.js'));
console.log('LX38: 295 selectable, 16 restricted, exact URL intersection, no inferred relation, role provenance, guarded data, 18 locales; 963 graph pairs unchanged');
