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
const api=ctx.window.LuxDotLKI;assert.equal(api.count,canonical.size);assert.equal(api.resolve('ls01').path,'sls-system.html');assert.equal(api.codeFor('/research/global-savior-atlas.html?lang=ar'),'DS00');assert.equal(api.codeFor('https://example.com/sls-system.html'),null);assert(api.search('DP').every(r=>r.code.startsWith('DP')));assert.equal(api.search('LS01').length,1);assert.equal(api.resolve('GI01').path,'island-socotra.html');
console.log('LKI: '+canonical.size+' unique codes; '+Object.keys(data.aliases).length+' aliases; '+Object.keys(manifest).length+' manifest records validated.');

// RE00 is an explicit organizational cluster, not a renumbering or redesign of LKI.
const frontier=Object.values(manifest).filter(r=>r.cluster==='RE00');
assert.equal(frontier.length,15);assert.deepEqual(frontier.map(r=>r.lki).sort(),['RE00','RE01','RE02','RE03','RM01','RM02','PH01','PH02','PH03','RP01','RP02','RP03','RP04','DF08','RC01'].sort());
assert.equal(api.resolve('RE00').path,'science-unknown-frontier.html');assert.equal(api.resolve('RE01').path,'luxdot-hypothesis-philadelphia.html');assert.equal(api.resolve('PH01').path,'nikola-tesla.html');
for(const r of frontier){assert(fs.existsSync(r.id),r.id);assert(/^[A-E]$/.test(r.confidence));if(r.lki!=='RE00')assert(r.related.some(q=>q.id==='science-unknown-frontier.html'));}
assert.equal(frontier.filter(r=>r.confidence==='E').length,7);
console.log('RE00: parent + 14 child dossiers; stable identifiers and parent links validated.');

// GI00: only positively identified records have been activated.
const islands=Object.values(manifest).filter(r=>r.cluster==='GI00');
assert.equal(islands.length,21);assert.deepEqual(islands.map(r=>r.lki).sort(),Array.from({length:22},(_,i)=>'GI'+String(i).padStart(2,'0')).filter(c=>c!=='GI15'));
assert.equal(api.resolve('GI00').path,'mysterious-islands-atlas.html');
for(const c of ['GI15','GI22']){assert(data.reserved.includes(c));assert.equal(api.resolve(c),null);}
assert.equal(manifest['island-hy-brasil.html'].confidence,'C');
for(const r of islands){assert(fs.existsSync(r.id),r.id);if(r.lki!=='GI00')assert(r.related.some(q=>q.id==='mysterious-islands-atlas.html'));}
const atlas=fs.readFileSync('mysterious-islands-atlas.html','utf8');assert.equal((atlas.match(/data-pin="GI\d{2}"/g)||[]).length,19);assert(!atlas.includes('data-pin="GI14"'));assert(!atlas.includes('data-pin="GI15"'));assert(!atlas.includes('data-pin="GI22"'));
console.log('GI00: 20 child dossiers, 19 geographic markers, 1 cartographic myth, 2 reserved IDs.');

const underground=Object.values(manifest).filter(r=>r.cluster==='AU00');
assert.equal(underground.length,22);
assert.deepEqual(underground.map(r=>r.lki).sort(),["AC03","AM02","AM03","AO01","AS01","AS02","AS04","AS05","AS06","AU00","AU01","AU02","AU04","AU06","AU07","AU08","DF09","DF10","PG02","PG03","PH06","RE04"]);
assert.equal(api.resolve('AU00').path,'underground-world-atlas.html');
assert(data.reserved.includes('AU03'));assert(data.reserved.includes('AS03'));
assert.equal(manifest['hollow-earth-theory.html'].confidence,'E');
for(const r of underground){assert(fs.existsSync(r.id),r.id);if(r.lki!=='AU00')assert(r.related.some(q=>q.id==='underground-world-atlas.html'));}
const au=fs.readFileSync('underground-world-atlas.html','utf8');
assert.equal((au.match(/data-code="[A-Z]{2}\d{2}"/g)||[]).length,21);
console.log('AU00: 21 child dossiers; stable identifiers, parent links, statuses and reserved slots validated.');

const systems=Object.values(manifest).filter(r=>r.cluster==='SS00');
assert.equal(systems.length,11);assert.deepEqual(systems.map(r=>r.lki).sort(),["DC02","EG01","IG01","JG03","MG01","SS00","SS01","SS02","TG01","VM05","YE02"]);assert.equal(api.resolve('SS00').path,'human-systems-lab.html');for(const r of systems){assert(fs.existsSync(r.id),r.id);if(r.lki==='SS02'){assert.equal(r.review_status,'source-checked-historical-snapshot');assert.equal(r.external_sources,6);continue}assert.equal(r.review_status,'foundational-source-review');if(r.lki!=='SS00'){assert(r.related.some(q=>q.id==='human-systems-lab.html'));assert.equal(r.external_sources,1)}}const hsl=fs.readFileSync('human-systems-lab.html','utf8');assert.equal((hsl.match(/data-select="/g)||[]).length,9);console.log('SS00: 9 systems; stable IDs and parent links validated.');

const obs=JSON.parse(fs.readFileSync('data/human-systems-observatory.json','utf8'));assert.equal(api.resolve('SS02').path,'human-systems-observatory.html');assert.equal(obs.indicators.length,10);assert.equal(obs.countries.length,6);assert.equal(new Set(obs.indicators.map(i=>i.lki)).size,9);assert.equal(obs.indicators.flatMap(i=>i.observations).filter(o=>o.value!==null).length,58);for(const i of obs.indicators){assert.equal(i.observations.length,6);assert(api.resolve(i.lki));for(const o of i.observations){assert(obs.countries.some(c=>c.iso===o.iso));assert(o.value===null?o.sourceUrl===null:typeof o.value==='number'&&o.value>=0&&o.value<=i.max&&o.sourceUrl.startsWith('https://'));}}const obsPage=fs.readFileSync('human-systems-observatory.html','utf8');assert.deepEqual(JSON.parse(obsPage.match(/<script type="application\/json" id="obs-data">([\s\S]*?)<\/script>/)[1]),obs);console.log('SS02: 10 indicators, 6 countries, 58 verified values, 2 explicit missing cells; embedded data matches JSON.');
