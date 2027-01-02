const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('../living-graph33-core'),V=require('../living-graph34-lenses'),L=require('../living-graph34-locales'),L33=require('../living-graph33-locales');
const db=require('../data/semantic-network.json'),structure=require('../data/luxdot-2-clusters.json'),manifest=require('../research-manifest.json'),excerpts=require('../data/research-excerpts29.json').records;
const build=()=>G.build(db,structure,manifest,excerpts),m=build(),m2=build();
const orig=JSON.stringify(m.nodes.map(n=>[n.href,n.x,n.y,n.r])),edgeSignature=JSON.stringify(m.edges),path=G.shortest(m.edges,'gothic-architecture.html','grote-kerk-breda.html');
assert.deepEqual([...L.languages].sort(),[...L33.languages].sort());
for(const l of L.languages){assert.equal(Object.keys(L.packs[l]).length,L.keys.length);for(const k of L.keys)assert(L.lookup(l,k).trim());}
const coords=new Set();
for(const lens of V.lenses){
 const groups=V.apply(m,lens),again=V.apply(m2,lens);
 assert.equal(JSON.stringify(m.edges),edgeSignature);assert.deepEqual(G.shortest(m.edges,'gothic-architecture.html','grote-kerk-breda.html'),path);assert.equal(groups.flatMap(g=>g.nodes).length,m.nodes.length);assert.equal(new Set(groups.flatMap(g=>g.nodes.map(n=>n.href))).size,m.nodes.length);assert.equal(groups.length,lens==='spectrum'?23:13);
 assert.deepEqual(m.nodes.map(n=>[n.x,n.y]),m2.nodes.map(n=>[n.x,n.y]));coords.add(JSON.stringify(m.nodes.map(n=>[n.x,n.y])));
 for(const n of m.nodes){assert(Number.isFinite(n.x)&&Number.isFinite(n.y));assert(n.x>=0&&n.x<=G.W&&n.y>=0&&n.y<=G.H,n.href+' '+lens);assert.equal(n.degree,m.adj.get(n.href).length)}
 for(const e of m.edges){const a=m.by.get(e.a),b=m.by.get(e.b),pts=V.edgePoints(a,b,lens);assert.deepEqual(pts[0],[a.x,a.y]);assert.deepEqual(pts.at(-1),[b.x,b.y]);assert(V.pointDistance({x:a.x,y:a.y},pts)<1e-8);assert(V.pointDistance({x:b.x,y:b.y},pts)<1e-8)}
 if(lens==='spectrum')for(const g of groups)assert(g.nodes.every(n=>g.id===(n.domains[0]||'untagged')));
 assert.equal(G.validateScene({lens,collection:'GI00',focus:'mysterious-islands-atlas.html'},m).lens,lens);
}
assert.equal(coords.size,V.lenses.length);V.apply(m,'clusters');assert.equal(JSON.stringify(m.nodes.map(n=>[n.href,n.x,n.y,n.r])),orig);
assert.equal(G.validateScene({lens:'bogus',collection:'../x'},m).collection,'');assert.equal(G.validateScene({lens:'bogus'},m).lens,'clusters');
for(const [id,n,e] of [['AU00',22,59],['GI00',21,51],['RE00',15,41]]){const subset=G.visible(m,{collection:id});assert.equal(subset.nodes.length,n);assert.equal(subset.edges.length,e);assert(subset.nodes.every(x=>x.collection===id));assert(subset.edges.every(x=>subset.ids.has(x.a)&&subset.ids.has(x.b)))}
const pages=['research.html','underground-world-atlas.html','science-unknown-frontier.html','mysterious-islands-atlas.html','memory.html','sls-spectrum.html','world-knowledge-atlas.html','knowledge-timeline.html','knowledge-explorer.html','knowledge-workbench.html','galaxies.html','history-galaxy.html','science-galaxy.html','savior-atlas.html','extraterrestrial-intelligence-atlas.html','brabant-sacred-memory-atlas.html','humanity.html','faith.html','human-systems-lab.html'];
for(const p of pages){const s=fs.readFileSync(p,'utf8');assert(/living-graph34-entry\.js\?v=3[45]/.test(s),p);assert(s.includes('data-lx34-lens='),p)}
const s=fs.readFileSync('knowledge-graph.html','utf8');assert(s.indexOf('living-graph34-lenses.js')<s.indexOf('living-graph33.js'));assert(s.includes('living-graph34-locales.js'));assert(fs.readFileSync('research.html','utf8').includes('id="lx34-archive"'));
console.log('LX34 passed:',V.lenses.length,'distinct deterministic layouts; identical nodes, edges, path, evidence; exact legacy collection filters; 18 UI languages;',pages.length,'entry pages.');
