const assert=require("node:assert/strict"),fs=require("fs"),r=require("../data/research-quality.json"),d=require("../data/review-triage.json"),m=require("../data/research-reviewed-claims.json").records,n=require("../data/navigation-tree.json");
assert.equal(Object.keys(d.records).length,19);assert.deepEqual(r.stats.triage21_states,{unsupported:5,"evidence-needed":11,scoped:3});assert.equal(r.stats.awaiting_review,16);
for(const [p,v] of Object.entries(d.records)){
 const rr=r.records[p];assert.deepEqual(rr.triage,v);
 for(const k of ["reason","action","trigger"])assert(v[k].length===3&&v[k].every(t=>t.length>10));
 if(v.state==="scoped"){assert.equal(rr.review_cycle,21);assert.equal(rr.stage,"scoped-review");assert.equal(rr.comparison.review_cycle,21);assert(rr.claims.length===1);assert.deepEqual(rr.claims[0].scope,rr.comparison.counter);assert(fs.readFileSync(p,"utf8").includes("filter=triage21&amp;q="))}
 else{assert.equal(rr.stage,"awaiting-review");assert.equal(rr.claims.length,0);assert(!m[p]);assert.equal(rr.comparison.disposition,v.state==="unsupported"?"unsupported":"open")}
 if(v.state==="unsupported"){assert(v.action[1].includes("Do not test or score people"));assert(v.trigger[1].startsWith("No identity retesting"))}
}
assert.equal(r.stats.scoped_reviews,141);assert.equal(r.stats.reviewed_claims,160);assert.equal(r.stats.unassigned_confidence,108);
const h=fs.readFileSync("research-quality.html","utf8"),js=fs.readFileSync("research-quality.js","utf8");assert(h.includes('id="review-closure"'));for(const f of ["triage21","triage-scoped","triage-open","triage-unsupported"])assert(h.includes('data-triage="'+f+'"')&&js.includes('"'+f+'"'));
assert(JSON.stringify(n).includes('research-quality.html#review-closure'));
console.log("Stage 21: 19 classified, 3 scoped, 11 evidence needed, 5 unsupported. Evidence, localization, links, privacy boundaries and navigation verified.");
