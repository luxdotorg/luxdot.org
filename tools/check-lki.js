const fs=require('node:fs');const assert=require('node:assert/strict');const vm=require('node:vm');const path=require('node:path');
const src=fs.readFileSync('luxdot-sls-spectrum.js','utf8');
const readConst=name=>JSON.parse(src.match(new RegExp('const '+name+'=([^;]*);'))[1]);
const data=readConst('LKI_DATA'),catalog=readConst('catalog'),domains=readConst('domains'),manifest=JSON.parse(fs.readFileSync('research-manifest.json','utf8'));
assert.equal(Object.keys(data.domainLetters).length,22);
assert.equal(new Set(Object.values(data.domainLetters)).size,22);
assert.deepEqual(Object.keys(data.domainLetters).sort(),domains.map(d=>d[0]).sort());
const canonical=new Set();const allPaths=new Set(catalog.map(r=>r[0]));
for(const [p,c] of Object.entries(data.assignments)){assert(allPaths.has(p),p);assert(/^[A-Z]{2}\d{2}$/.test(c),c);assert(data.subcategories[c.slice(0,2)],c);assert(!data.reserved.includes(c),c);if(data.aliases[p]){assert.equal(c,data.assignments[data.aliases[p]]);assert(!data.aliases[data.aliases[p]])}else{assert(!canonical.has(c),c);canonical.add(c)}}
for(const [p,r] of Object.entries(manifest))assert.equal(r.lki,data.assignments[p],p);
const ctx={window:{},document:{readyState:'loading',addEventListener(){},documentElement:{lang:'en'}},location:{origin:'https://luxdot.org',search:'',pathname:'/research.html'},localStorage:{getItem(){return 'en'}},URL,URLSearchParams,Map,Set,console};vm.runInNewContext(src,ctx);
const api=ctx.window.LuxDotLKI;assert.equal(api.count,canonical.size);assert.equal(api.resolve('ls01').path,'sls-system.html');assert.equal(api.codeFor('/research/global-savior-atlas.html?lang=ar'),'DS00');assert.equal(api.codeFor('https://example.com/sls-system.html'),null);assert(api.search('DP').every(r=>r.code.startsWith('DP')));assert.equal(api.search('LS01').length,1);assert.equal(api.resolve('GI01'),null);
console.log('LKI: '+canonical.size+' unique codes; '+Object.keys(data.aliases).length+' aliases; '+Object.keys(manifest).length+' manifest records validated.');

// RE00 is an explicit organizational cluster, not a renumbering or redesign of LKI.
const frontier=Object.values(manifest).filter(r=>r.cluster==='RE00');
assert.equal(frontier.length,15);assert.deepEqual(frontier.map(r=>r.lki).sort(),['RE00','RE01','RE02','RE03','RM01','RM02','PH01','PH02','PH03','RP01','RP02','RP03','RP04','DF08','RC01'].sort());
assert.equal(api.resolve('RE00').path,'science-unknown-frontier.html');assert.equal(api.resolve('RE01').path,'luxdot-hypothesis-philadelphia.html');assert.equal(api.resolve('PH01').path,'nikola-tesla.html');
for(const r of frontier){assert(fs.existsSync(r.id),r.id);assert(/^[A-E]$/.test(r.confidence));if(r.lki!=='RE00')assert(r.related.some(q=>q.id==='science-unknown-frontier.html'));}
assert.equal(frontier.filter(r=>r.confidence==='E').length,7);
console.log('RE00: parent + 14 child dossiers; stable identifiers and parent links validated.');
