const assert=require("node:assert/strict"),fs=require("fs"),r=require("../data/research-quality.json"),d=require("../data/source-foundation.json"),n=require("../data/semantic-network.json"),m=require("../data/research-reviewed-claims.json").records;
const entries=Object.entries(d.records);
assert.equal(entries.length,54);assert.equal(r.stats.foundation_records,54);assert.equal(r.stats.foundation_scoped,36);assert.equal(r.stats.foundation_context,18);assert.equal(r.stats.foundation_unique_sources,57);assert.equal(r.stats.foundation_source_assignments,67);
assert.equal(r.stats.no_listed_links,0);assert.equal(r.stats.scoped_reviews,d.baseline.scoped_reviews+36+14+26+14+12+14 +3+5+3);assert.equal(r.stats.reviewed_claims,d.baseline.reviewed_claims+36+14+26+14+12+14 +3+10+10);
for(const [p,v] of entries){
 const rr=r.records[p];assert.deepEqual(rr.foundation,v);assert.equal(v.statement.length,3);assert.equal(v.scope.length,3);assert(v.statement.every(Boolean)&&v.scope.every(Boolean));
 const h=fs.readFileSync(p,"utf8");assert.equal((h.match(/id="lx15-source"/g)||[]).length,1);for(const l of ["ar","en","nl"])assert(h.includes('data-lx15-lang="'+l+'"'));
 assert(v.sources.length>0);
 for(const x of v.sources){assert(/^https:\/\//.test(x.url));assert(h.includes(x.url.replaceAll("&","&amp;")));const s=rr.sources.find(s=>s.url===x.url);assert(s&&s.origin==="page");assert.equal(s.review,v.kind==="scoped"||rr.claims.some(c=>c.sources.some(z=>z.url===x.url))?"checked-for-scoped-claim":"context-reviewed");assert.equal(s.class,x.class)}
 if(v.kind==="scoped"){assert.equal(rr.review_cycle,15);assert.equal(m[p].claims.length,1);assert.deepEqual(m[p].claims[0].claim,v.statement);assert.deepEqual(m[p].claims[0].scope,v.scope)}
 else if(rr.review_cycle===20){assert.equal(rr.stage,"scoped-review");assert.equal(rr.claims.length,1);assert(rr.comparison?.review_cycle===20);assert.deepEqual(rr.claims[0].claim,rr.comparison.context)}else{assert.equal(rr.claims.length,0);assert(!rr.sources.some(s=>s.review==="checked-for-scoped-claim"))}
 assert(n.nodes.some(x=>x.href===p));
}
assert.equal(n.stats.nodes,292);assert.equal(n.stats.isolated,0);
const dash=fs.readFileSync("research-quality.html","utf8");assert(dash.includes('id="source-foundation"'));assert(dash.includes('id="rq-foundation-filter"'));
console.log("Foundation: all 54 baseline source gaps closed, 57 distinct sources, 67 assignments, 36 bounded claims and 18 contextual reviews; native tri-language panels and provenance passed.");
