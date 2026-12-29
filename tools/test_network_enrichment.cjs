const assert=require("node:assert/strict"),fs=require("fs"),d=require("../data/semantic-network.json"),q=require("../data/research-quality.json").records,b=require("../data/semantic-bridges.json").bridges.filter(x=>x.cycle===14);
assert.equal(b.length,37);assert.equal(new Set(b.map(x=>x.record)).size,37);
assert.equal(b.filter(x=>x.kind==="learning-route").length,7);assert.equal(d.stats.isolated,0);assert.equal(d.stats.enrichment_new_scoped,6);
assert.equal(d.stats.enriched_records,37);assert.equal(d.stats.enriched_research,30);
for(const r of b){assert.equal(r.a,r.record);assert.notEqual(r.a,r.b);assert(d.edges.some(e=>[e.a,e.b].includes(r.a)&&[e.a,e.b].includes(r.b)&&e.questions.some(x=>x.record===r.a&&x.cycle===14)));const s=fs.readFileSync(r.a,"utf8");assert(s.includes('id="lx14-bridge"'));for(const lang of ["ar","en","nl"])assert(s.includes('data-lx14-lang="'+lang+'"'));assert(s.includes('/'+r.b+'?lang=ar'));assert(s.includes('/knowledge-graph.html?focus='+r.a));if(q[r.a]?.review_cycle===14){assert(q[r.a].claims.length);for(const c of q[r.a].claims)for(const x of c.sources)assert(s.includes(x.url.replaceAll("&","&amp;")))}}
for(const p of ["humanitarian-day-memory.html","saint-genis-memory.html"])assert.equal(q[p].dynamic_links,3)
assert.equal(q["red-heifer.html"].dynamic_links,6);assert.equal(q["shaam-breda.html"].dynamic_links,15);
assert.equal(q["charles-darwin.html"].stage,"scoped-review");assert.equal(q["red-heifer.html"].stage,"scoped-review");
console.log("Enrichment: all 37 previously isolated records covered, 30 questions/7 learning routes, 6 scoped reviews, 3 languages, linked page panels and inventory extraction.");
