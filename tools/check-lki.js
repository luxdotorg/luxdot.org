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
