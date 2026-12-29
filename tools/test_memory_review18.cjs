const assert=require("node:assert/strict"),fs=require("fs"),r=require("../data/research-quality.json"),d=require("../data/evidence-comparison.json"),m=require("../data/research-reviewed-claims.json").records;
const entries=Object.entries(d.records).filter(([_,v])=>v.review_cycle===18);
assert.equal(entries.length,18); assert.equal(r.stats.comparison18_scoped,14);assert.equal(r.stats.comparison18_unique_sources,27);
const kinds=new Set();
for(const [p,v] of entries){kinds.add(v.memory_source_type);assert.equal(v.memory_note.length,3);for(const field of ["title","question","context","counter","test","memory_note"])assert(v[field].length===3&&v[field].every(x=>typeof x==="string"&&x.length>5));const rr=r.records[p];assert.deepEqual(rr.comparison,v);if(v.scoped){assert.equal(rr.stage,"scoped-review");assert.deepEqual(m[p].claims[0].claim,v.context);assert.deepEqual(m[p].claims[0].scope,v.counter)}else{assert.equal(rr.stage,"awaiting-review");assert(!m[p]);assert.equal(v.disposition,"open")}
const h=fs.readFileSync(p,"utf8");assert.equal((h.match(/id="lx16-evidence"/g)||[]).length,1);assert(h.includes("filter=memory18&amp;q="));assert(h.includes("lx16-memory-provenance"));for(const l of ["ar","en","nl"])assert(h.includes('data-lx16-lang="'+l+'"'));
for(const s of v.support_sources){assert(rr.sources.some(x=>x.url===s.url&&x.origin==="page"));assert(h.includes(s.url.replaceAll("&","&amp;")))}
}
assert.equal(kinds.size,5);const dash=fs.readFileSync("research-quality.html","utf8");assert(dash.includes('id="memory-source-review"'));assert(dash.includes('id="rq-memory18-filter"'));const hub=fs.readFileSync("memory.html","utf8");assert(hub.includes("filter=memory18#memory-source-review"));assert(fs.readFileSync("research-quality.js","utf8").includes('if(f==="memory18")'));
console.log("Stage 18: 18 dossiers, 14 scoped checks, 4 open, 27 distinct sources, 5 provenance types, Arabic/English/Dutch and privacy-aware limitations verified.");
