const assert=require('node:assert/strict'),fs=require('node:fs');
const {normalize,rank}=require('../knowledge-explorer.js');
const db=require('../search-index.json'),m=require('../data/knowledge-spectrum.json');
assert.equal(db.length,m.count);
assert.equal(new Set(db.map(x=>x.href)).size,db.length);
assert.equal(m.domains.length,22);
for(const r of db){assert(fs.existsSync(r.href),r.href);for(const d of r.domains)assert(m.domains.some(x=>x.id===d),d);for(const e of r.related)assert(db.some(x=>x.href===e.href),e.href)}
for(const p of ['support.html','legal-affairs.html','media-center.html','kids-galaxy.html','parapsychology.html','nabd.html','knowledge-explorer.html'])assert(db.some(x=>x.href===p),p);
assert(!db.some(x=>/witness-vault|report-verify|memory-submit|player-shell|preview\.html/.test(x.href)));
assert.equal(rank(db,'NG02')[0].href,'num-606.html');
assert(rank(db,'راعوث').length);assert(rank(db,'Ruth').length);assert(rank(db,'licht').length);
assert(!rank(db,'Ruth').some(r=>r.href==='value-truth.html'));
assert(rank(db,'','religion','B').every(r=>r.domains.includes('religion')&&r.confidence==='B'));
assert.equal(rank(db,'zzzxq12345',null,null).length,0);
assert(db.find(r=>r.href==='num-606.html').related.length>0);
console.log('Knowledge index QA:',db.length,'pages;',m.classified,'classified;',m.connections,'links; LKI, Arabic/English/Dutch, filter and privacy exclusions passed.');
