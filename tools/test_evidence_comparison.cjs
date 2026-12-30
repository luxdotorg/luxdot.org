const assert=require("node:assert/strict"),fs=require("fs"),r=require("../data/research-quality.json"),d=require("../data/evidence-comparison.json"),m=require("../data/research-reviewed-claims.json").records;
const entries=Object.entries(d.records);
assert.equal(entries.length,100);assert.equal(r.stats.comparison_records,100);assert.equal(r.stats.comparison_scoped,83);assert.equal(r.stats.comparison_unique_sources,135);
for(const [p,v] of entries){const rr=r.records[p];assert.deepEqual(rr.comparison,v);for(const field of ["question","context","counter","test"]){assert.equal(v[field].length,3);assert(v[field].every(x=>typeof x==="string"&&x.length>15))}assert(v.support_sources.length&&v.counter_sources.length);
 const h=fs.readFileSync(p,"utf8");assert.equal((h.match(/id="lx16-evidence"/g)||[]).length,1);for(const l of ["ar","en","nl"])assert(h.includes('data-lx16-lang="'+l+'"'));
 for(const s of [...v.support_sources,...v.counter_sources]){assert(h.includes(s.url.replaceAll("&","&amp;")));const x=rr.sources.find(x=>x.url===s.url);assert(x&&x.origin==="page");assert(["context-reviewed","checked-for-scoped-claim"].includes(x.review))}
 if(v.scoped){if(["chaam-deep-history.html","chaam-genealogy.html"].includes(p)){assert.equal(m[p].review_cycle,42);assert.equal(m[p].prior_review.cycle,v.review_cycle);assert.equal(m[p].prior_review.claims,1);assert.equal(m[p].claims.length,3)}else{assert.equal(m[p].review_cycle,v.review_cycle||16);assert.equal(m[p].claims.length,1);}assert.deepEqual(m[p].claims[0].claim,v.context);assert.deepEqual(m[p].claims[0].scope,v.counter)}else assert.notEqual(m[p]?.review_cycle,16);
}
for(const p of ["chosen-balance.html","chosen-falsification.html","chosen-hypothesis.html","name-date-matrix.html"]){assert.equal(d.records[p].disposition,"unsupported");assert(!d.records[p].scoped);assert.equal(r.records[p].claims.length,0)}
assert.equal(r.stats.awaiting_review,16);assert.equal(r.stats.unassigned_confidence,108);assert.equal(r.stats.no_listed_links,0);
const dash=fs.readFileSync("research-quality.html","utf8");assert(dash.includes('id="evidence-comparison"'));assert(dash.includes('id="rq-comparison-filter"'));
console.log("Evidence comparison: 100 records; 83 scoped checks, 135 distinct sources; 3 languages, provenance and non-endorsement checked.");
