const assert=require('node:assert/strict'),fs=require('node:fs');
const G=require('../living-graph33-core'),E=require('../living-graph36-core'),C=require('../comparison38-core'),A=require('../argument39-core'),L=require('../argument39-locales');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const model=G.build(read('data/semantic-network.json'),read('data/luxdot-2-clusters.json'),read('research-manifest.json'),read('data/research-excerpts29.json').records),quality=read('data/research-quality.json'),triage=read('data/review-triage.json').records,evidence=E.build(model,quality),data=C.build(model,evidence,triage);
assert(data);assert.deepEqual(A.stats(data),{records:295,structured:141,inventoryOnly:154,claims:159,comparisons:83,restricted:16});
assert.equal(A.build(null,'abc'),null);assert.equal(A.build(data,'unknown.html'),null);
for(const [id,t] of data.blocked){const r=A.build(data,id);assert.deepEqual(r.restricted,t);assert(!r.nodes)}
for(const n of data.allowed){
 const T=A.build(data,n.href),r=evidence.records.get(n.href);assert(T);assert.equal(T.edges.length,T.nodes.length-1);assert.equal(T.nodes[0].kind,'root');assert.equal(T.nodes.filter(n=>n.kind==='claim').length,r.claims.length);assert.equal(T.nodes.filter(n=>n.kind==='question').length,Number(!!r.comparison));
 const by=T.by;assert.equal(by.size,T.nodes.length);const used=new Set();
 for(const x of T.nodes){if(x.id==='root')continue;assert(by.has(x.parent));assert(by.get(x.parent).children.includes(x.id));
  if(x.kind==='scope')assert.equal(by.get(x.parent).kind,'claim');
  if(x.kind==='claimSource'){const claim=r.claims.find(c=>c.id===by.get(x.parent).claimId);assert(claim.sources.some(s=>s.url===x.url));assert.equal(x.status,'checked');used.add(x.url)}
  if(x.kind==='supportSource'||x.kind==='counterSource'){assert.equal(by.get(x.parent).parent,'question');const role=x.kind==='supportSource'?'support_sources':'counter_sources';assert(r.comparison[role].some(s=>s.url===x.url));used.add(x.url)}
  if(x.url)assert(A.safeURL(x.url));
 }
 for(const x of T.nodes.filter(n=>n.kind==='inventorySource'))assert(r.listed.has(x.url)&&!used.has(x.url));
 assert.equal(T.unassigned,[...r.listed.keys()].filter(k=>!used.has(k)).length);
 const a=A.layout(T),b=A.layout(T,new Set(),true);assert.equal(a.nodes.length,T.nodes.length);assert.equal(a.edges.length,T.edges.length);assert(a.nodes.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=A.dims.w/2&&p.y>=A.dims.h/2));for(const p of a.nodes)assert.equal(p.x+b.by.get(p.id).x,a.width);
 const collapsed=A.layout(T,new Set(['root']));assert.equal(collapsed.nodes.length,1);assert.equal(collapsed.edges.length,0);
 const levels=new Map();for(const p of a.nodes){if(!levels.has(p.depth))levels.set(p.depth,[]);levels.get(p.depth).push(p.y)}for(const ys of levels.values()){ys.sort((a,b)=>a-b);for(let i=1;i<ys.length;i++)assert(ys[i]-ys[i-1]>=A.dims.h)}
 const v=A.fit(a,1200,620);assert(v.k>0&&Number.isFinite(v.x)&&Number.isFinite(v.y));const z=A.zoom(v,1.4,300,200);assert(Math.abs((300-v.x)/v.k-(300-z.x)/z.k)<1e-8);const c=A.center(z,a.by.get('root'),1200,620);assert(Math.abs(c.x+a.by.get('root').x*c.k-600)<1e-8);
}
assert.equal(model.edges.length,963);
assert.equal(L.languages.length,18);for(const l of L.languages)for(const k of L.keys)assert(L.lookup(l,k)&&L.lookup(l,k)!==k);
for(const f of ['research.html','research-quality.html','knowledge-workbench.html','institutional-memory.html'])assert(fs.readFileSync(f,'utf8').includes('data-lx39-argument'));
assert(fs.readFileSync('knowledge-graph.html','utf8').includes('argument39-ui.js'));
console.log('LX39: 141 structured dossiers, 154 without scoped argument/comparison, 159 claims, 83 comparisons, 16 restricted, exact role and source provenance, deterministic tree, RTL, collapse, fit/zoom/center, 18 locales; 963 graph pairs unchanged');
