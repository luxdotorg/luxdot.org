const assert=require('node:assert/strict'),fs=require('node:fs'),G=require('../living-graph33-core'),L=require('../living-graph33-locales');
const db=require('../data/semantic-network.json'),structure=require('../data/luxdot-2-clusters.json'),manifest=require('../research-manifest.json'),excerpts=require('../data/research-excerpts29.json').records;
const model=G.build(db,structure,manifest,excerpts),again=G.build(db,structure,manifest,excerpts);
assert.equal(L.languages.length,18);for(const l of L.languages){assert.equal(Object.keys(L.packs[l]).length,L.keys.length);assert.equal(Object.keys(L.domains[l]).length,22);for(const k of L.keys)assert(L.packs[l][k].trim())}
assert.equal(model.nodes.length,new Set([...db.nodes.map(x=>x.href),...structure.records.filter(x=>!x.aliasOf).map(x=>x.id)]).size);
assert.equal(model.edges.length,db.edges.length);assert.equal(model.groups.length,13);
assert.equal(model.nodes.filter(n=>!n.indexed).length,19);assert(model.nodes.filter(n=>!n.indexed).every(n=>n.degree===0));
for(const n of model.nodes){const m=again.by.get(n.href);assert.equal(n.x,m.x);assert.equal(n.y,m.y);assert(n.x>=0&&n.x<=G.W&&n.y>=0&&n.y<=G.H);assert(fs.existsSync(n.href));assert.equal(n.degree,model.adj.get(n.href).length)}
assert.equal(G.localizedTitle(model.by.get('gothic-architecture.html'),'zh').original,false);assert.equal(G.localizedTitle(model.by.get('van-velthoven-family.html'),'zh').original,true);
assert(G.search(model,'VA01','ar').some(x=>x.href==='gothic-architecture.html'));assert(G.search(model,'哥特式建筑','zh').some(x=>x.href==='gothic-architecture.html'));
const src=G.visible(model,{mode:'sources'}),qs=G.visible(model,{mode:'questions'});
assert.equal(src.edges.length,db.stats.sources);assert(qs.edges.every(e=>e.questions.length));
const c=G.visible(model,{cluster:'civilization'});assert(c.nodes.every(n=>n.cluster==='civilization'));assert(c.edges.every(e=>c.ids.has(e.a)&&c.ids.has(e.b)));
const d=G.visible(model,{domain:'religion'});assert(d.nodes.every(n=>n.domains.includes('religion')));
const e=G.visible(model,{kind:'editorial'});assert(e.edges.every(e=>e.editorial.length));
const p=G.shortest(model.edges,'gothic-architecture.html','grote-kerk-breda.html');assert.equal(p.length,1);assert.equal(G.shortest(model.edges,'van-velthoven-family.html','gothic-architecture.html'),null);
const cam=G.fit(1200,650),before=G.world(cam,400,320,1200,650),z=G.zoom(cam,2,400,320,1200,650),after=G.world(z,400,320,1200,650);assert(Math.abs(before.x-after.x)<1e-8&&Math.abs(before.y-after.y)<1e-8);
const scene=G.validateScene({mode:'bad',cluster:'not',domain:'none',focus:'../../x',q:'x'.repeat(200),camera:{x:Infinity,y:1,k:1},trail:['gothic-architecture.html','x']},model);assert.equal(scene.mode,'all');assert.equal(scene.cluster,'');assert.equal(scene.focus,'');assert.equal(scene.q.length,160);assert.equal(scene.camera,null);assert.deepEqual(scene.trail,['gothic-architecture.html']);
assert(fs.readFileSync('knowledge-graph.html','utf8').includes('living-graph33.js'));console.log('LX33 passed:',model.nodes.length,'records;',model.edges.length,'existing pairs;',L.languages.length,'languages; deterministic layout, focus, filtering, path, camera and scene validation.');
