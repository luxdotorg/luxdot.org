const assert=require('node:assert/strict'),fs=require('node:fs');const d=require('../data/research-quality.json'),m=require('../research-manifest.json');const rows=Object.values(d.records);
assert.equal(d.stats.manifest_records,Object.keys(m).length);assert.equal(d.stats.records,rows.length);assert.equal(d.stats.duplicate_redirect_aliases,2);assert.equal(rows.length,297);
assert(!d.records['research/global-savior-atlas.html']);assert(d.records['savior-atlas.html']);assert(d.records['shaam-breda.html']);assert(!d.records['sacred-25km-atlas.html']);
assert.equal(d.stats.scoped_reviews,136);assert.equal(d.stats.reviewed_claims,150);assert.equal(d.stats.no_listed_links,rows.filter(r=>!r.listed_links).length);
for(const r of rows){assert(fs.existsSync(r.path));const old=m[r.manifest_path];assert.equal(r.legacy_confidence,old.confidence||'not-assigned');assert.equal(r.legacy_status,old.review_status||'not-reviewed');assert.equal(r.listed_links,r.sources.length);assert.equal(new Set(r.sources.map(s=>s.url)).size,r.sources.length);assert.equal(r.stage==='scoped-review',r.claims.length>0);for(const s of r.sources){assert(/^https?:\/\//.test(s.url));if(s.review==='checked-for-scoped-claim')assert(r.claims.some(c=>c.sources.some(cited=>cited.url===s.url)))}for(const c of r.claims){assert.equal(c.claim.length,3);assert.equal(c.scope.length,3);assert(c.sources.length);for(const s of c.sources)assert(r.sources.some(v=>v.url===s.url&&v.review==='checked-for-scoped-claim'))}}
assert.equal(d.records['num-606.html'].claims.length,3);
console.log('Quality register: '+rows.length+' distinct dossiers, '+d.stats.manifest_records+' manifest records; 136 scoped research records; alias, language, source, confidence and provenance contracts passed.');

assert.equal(d.stats.dynamic_records,16);assert.equal(d.stats.dynamic_links,73);
for(const r of rows.filter(r=>r.dynamic_links)){assert(r.sources.some(v=>v.origin==="dynamic-page"));assert(r.listed_links>=r.dynamic_links)}
