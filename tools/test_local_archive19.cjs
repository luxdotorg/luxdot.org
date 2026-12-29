const assert=require("node:assert/strict"),fs=require("fs"),r=require("../data/research-quality.json"),d=require("../data/evidence-comparison.json"),m=require("../data/research-reviewed-claims.json").records;
const entries=Object.entries(d.records).filter(([_,v])=>v.review_cycle===19);
assert.equal(entries.length,16);assert.equal(r.stats.comparison19_records,16);assert.equal(r.stats.comparison19_scoped,12);assert.equal(r.stats.comparison19_unique_sources,25);assert.equal(r.stats.comparison19_access_limits,2);const kinds=new Set();
for(const [p,v] of entries){kinds.add(v.local_source_type);for(const field of ["title","question","context","counter","test","local_note","archive_locator"])assert(v[field].length===3&&v[field].every(x=>typeof x==="string"&&x.length>5));const rr=r.records[p];assert.deepEqual(rr.comparison,v);
if(v.scoped){assert.equal(rr.stage,"scoped-review");assert.deepEqual(m[p].claims[0].claim,v.context);assert.deepEqual(m[p].claims[0].scope,v.counter)}else{assert.equal(rr.stage,"awaiting-review");assert.equal(v.disposition,"open");assert(!m[p])}
if(v.archive_access){assert(v.archive_access.length===3&&v.archive_access.every(Boolean));assert(!v.scoped)}
const h=fs.readFileSync(p,"utf8");assert.equal((h.match(/id="lx16-evidence"/g)||[]).length,1);assert(h.includes("filter=local19&amp;q="));assert(h.includes("lx16-archive-locator"));for(const l of ["ar","en","nl"])assert(h.includes('data-lx16-lang="'+l+'"'));
for(const s of v.support_sources){assert(rr.sources.some(x=>x.url===s.url&&x.origin==="page"));assert(h.includes(s.url.replaceAll("&","&amp;")))}
}
assert.equal(kinds.size,6);
assert(d.records["withagen-jansen-dekoning.html"].archive_locator[1].includes("record 116"));assert(d.records["chaam-midwives.html"].archive_locator[1].includes("folio 62"));
for(const p of ["van-velthoven-family.html","withagen-family.html","withagen-van-den-boom.html","jansen-de-koning-network.html"])assert(!d.records[p].scoped);
assert.equal(d.records["van-velthoven-grote-kerk.html"].disposition,"limited");assert.equal(d.records["jan-van-velthoven.html"].disposition,"limited");
const dash=fs.readFileSync("research-quality.html","utf8");assert(dash.includes('id="local-archive-review"'));assert(dash.includes('id="rq-local19-filter"'));const js=fs.readFileSync("research-quality.js","utf8");assert(js.includes('if(f==="local19")'));assert(js.includes('archive_locator||[]'));
console.log("Stage 19: 16 dossiers, 12 scoped checks, 4 open, 25 distinct sources, 6 provenance types, 2 access limits, searchable archival locators, 3 languages, attribution limits verified.");
