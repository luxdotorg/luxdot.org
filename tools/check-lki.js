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
const ctx={window:{},document:{readyState:'loading',addEventListener(){},documentElement:{lang:'en',dataset:{}}},location:{origin:'https://luxdot.org',search:'',pathname:'/research.html'},localStorage:{getItem(){return 'en'}},URL,URLSearchParams,Map,Set,console};vm.runInNewContext(src,ctx);
const api=ctx.window.LuxDotLKI;assert.equal(api.count,canonical.size);assert.equal(api.resolve('XC00').path,'christianity-atlas.html');assert.equal(api.resolve('XC00').code,'DA00');assert.equal(api.search('XC00')[0].path,'christianity-atlas.html');assert.equal(api.codeFor('christianity-atlas.html'),'DA00');assert.equal(api.resolve('ls01').path,'sls-system.html');assert.equal(api.codeFor('/research/global-savior-atlas.html?lang=ar'),'DS00');assert.equal(api.codeFor('https://example.com/sls-system.html'),null);assert(api.search('DP').every(r=>r.code.startsWith('DP')));assert.equal(api.search('LS01').length,1);assert.equal(api.resolve('GI01').path,'island-socotra.html');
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
assert.equal(systems.length,13);assert.deepEqual(systems.map(r=>r.lki).sort(),["DC02","EG01","IG01","JG03","MG01","SS00","SS01","SS02","SS03","SS04","TG01","VM05","YE02"]);assert.equal(api.resolve('SS00').path,'human-systems-lab.html');for(const r of systems){assert(fs.existsSync(r.id),r.id);if(r.lki==='SS04'){assert.equal(r.review_status,'draft-study-protocols');assert.equal(r.external_sources,1);continue}if(r.lki==='SS03'){assert.equal(r.review_status,'illustrative-model');assert.equal(r.external_sources,2);continue}if(r.lki==='SS02'){assert.equal(r.review_status,'source-checked-historical-snapshot');assert.equal(r.external_sources,6);continue}assert.equal(r.review_status,'foundational-source-review');if(r.lki!=='SS00'){assert(r.related.some(q=>q.id==='human-systems-lab.html'));assert.equal(r.external_sources,1)}}const hsl=fs.readFileSync('human-systems-lab.html','utf8');const hslV2=JSON.parse(fs.readFileSync('data/human-systems/v0.2.0.json','utf8'));assert.equal(hslV2.systems.length,9);for(const r of hslV2.systems){assert.equal(api.resolve(r.code).path,r.path);assert(fs.existsSync(r.path))}assert(hsl.includes('id="system-nodes"'));console.log('SS00: 9 systems; stable IDs and parent links validated.');

const obs=JSON.parse(fs.readFileSync('data/human-systems-observatory.json','utf8'));assert.equal(api.resolve('SS02').path,'human-systems-observatory.html');assert.equal(obs.indicators.length,10);assert.equal(obs.countries.length,6);assert.equal(new Set(obs.indicators.map(i=>i.lki)).size,9);assert.equal(obs.indicators.flatMap(i=>i.observations).filter(o=>o.value!==null).length,58);for(const i of obs.indicators){assert.equal(i.observations.length,6);assert(api.resolve(i.lki));for(const o of i.observations){assert(obs.countries.some(c=>c.iso===o.iso));assert(o.value===null?o.sourceUrl===null:typeof o.value==='number'&&o.value>=0&&o.value<=i.max&&o.sourceUrl.startsWith('https://'));}}const obsPage=fs.readFileSync('human-systems-observatory.html','utf8');assert.deepEqual(JSON.parse(obsPage.match(/<script type="application\/json" id="obs-data">([\s\S]*?)<\/script>/)[1]),obs);console.log('SS02: 10 indicators, 6 countries, 58 verified values, 2 explicit missing cells; embedded data matches JSON.');

// SS03: scenario coverage, data parity, and arithmetic invariants.
const sim=JSON.parse(fs.readFileSync('data/human-systems-simulation.json','utf8')),model=require('../human-systems-simulation-model.js');
const simPage=fs.readFileSync('human-systems-simulation.html','utf8');
assert.deepEqual(JSON.parse(simPage.match(/<script type="application\/json" id="sim-data">([\s\S]*?)<\/script>/)[1]),sim);
assert.equal(api.resolve('SS03').path,'human-systems-simulation.html');
assert.equal(sim.scenarios.length,9);assert.equal(new Set(sim.scenarios.map(s=>s.code)).size,9);
for(const s of sim.scenarios){assert.equal(api.resolve(s.code).path,s.path);assert.equal(s.options.length,3);assert(fs.readFileSync(s.path,'utf8').includes('human-systems-simulation.html?system='+s.code));for(const p of s.options){const r=model.calculate(s.demand,p);assert(r.feasible);assert(r.completed+r.unmet===s.demand);assert(r.cost<=p.budget);assert(r.completed*p.minutes<=p.hours*60);assert(r.coverage>=0&&r.coverage<=100);assert(model.sensitivity(s.demand,p).every(x=>x.result));}}
const testP={hours:10,minutes:60,budget:100,fixed:10,variable:10};
assert.equal(model.calculate(25,testP).completed,9);assert.deepEqual(model.calculate(25,testP).binding,['budget']);assert.deepEqual(model.calculate(5,testP).binding,['demand']);assert.deepEqual(model.calculate(25,{...testP,budget:500}).binding,['hours']);assert.equal(model.calculate(25,{...testP,budget:9}).feasible,false);assert.equal(model.calculate(25,{...testP,budget:9}).cost,null);assert.equal(model.calculate(25,{...testP,variable:0}),null);assert.equal(model.calculate(0,testP),null);assert.equal(model.calculate(25,{...testP,hours:0}).completed,0);
console.log('SS03: nine scenarios, three options each, data parity, input validation, feasibility and binding constraints validated.');

// SS04 and separately authored reading layer.
const field=JSON.parse(fs.readFileSync('data/human-systems-field-protocols.json','utf8'));assert.equal(api.resolve('SS04').path,'human-systems-field-lab.html');assert.equal(field.status,'draft_not_authorized_or_launched');assert.equal(field.protocols.length,9);assert.equal(new Set(field.protocols.map(p=>p.code)).size,9);assert.equal(field.checklist.length,6);for(const q of field.protocols)assert(api.resolve(q.code));
const as01=manifest['gobekli-tepe.html'];assert.equal(as01.lki,'AS01');assert.equal(as01.enrichment_status,'expanded-v1');assert.equal(as01.preview.status,'expanded-reading');assert(as01.preview.sections.length>=5);assert.deepEqual(as01.preview,JSON.parse(fs.readFileSync('data/as01-reading-preview.json','utf8')));assert.equal(as01.preview.media_count.images,3);assert.equal(as01.preview.media_count.videos,2);
const graph=fs.readFileSync('research-graph.js','utf8');assert(graph.includes('showDetail(n,g)'));assert(graph.includes('aria-haspopup'));assert(!graph.includes('showHover('));assert(!graph.includes('location.href=n.href'));console.log('SS04 / AS01: draft protocols, full research brief, unchanged IDs and click-only reading layer validated.');

const gi01=manifest['island-socotra.html'];assert.equal(gi01.enrichment_status,'expanded-v1');assert.equal(gi01.preview.status,'expanded-reading');assert.deepEqual(gi01.preview,JSON.parse(fs.readFileSync('data/gi01-reading-preview.json','utf8')));assert.equal(gi01.preview.media_count.images,3);assert.equal(gi01.preview.media_count.videos,2);console.log('GI01: separate bilingual reading and expanded research validated.');

const praxis=JSON.parse(fs.readFileSync('data/praxis-research-index.json','utf8'));assert.equal(api.resolve('SP01').path,'praxis.html');assert.equal(praxis.records.length,31);assert.equal(new Set(praxis.records.map(r=>r.code)).size,31);assert.equal(praxis.records.filter(r=>r.status==='expanded-v1').length,5);for(const r of praxis.records){assert.equal(api.resolve(r.code).path,r.path);assert.equal(manifest[r.path].cluster,'SP01');assert.deepEqual(manifest[r.path].preview,r.preview);assert(fs.existsSync(r.path));const html=fs.readFileSync(r.path,'utf8');assert(html.includes(r.code));assert(html.includes('praxis.html'));if(r.status==='expanded-v1'){assert(r.preview.sections.length>=5);assert(r.preview.sources.length>=6);assert(html.includes('media-gallery'));assert(html.includes('id="videos"'));assert(html.includes('id="sources"'));}else{assert.equal(manifest[r.path].external_sources,0);assert(html.includes('لم تُضف مصادر جديدة'));}}
assert(graph.includes("SP01 · Ways & practices"));assert(graph.includes("'data-research-href'"));console.log('SP01 Praxis: 31 stable dossiers, 5 expanded bilingual studies, 26 clearly labelled foundation records; registry, previews and destinations validated.');

const values=JSON.parse(fs.readFileSync('data/values-research-index.json','utf8'));assert.equal(values.parent,'FM09');assert.equal(values.records.length,24);assert.equal(api.resolve('FM09').path,'values.html');assert.equal(new Set(values.records.map(x=>x.code)).size,24);
const inv=JSON.parse(fs.readFileSync('source-inventory.json','utf8'));const queue=JSON.parse(fs.readFileSync('data/editorial-queue.json','utf8'));assert.equal(queue.practice.filter(x=>x.state==='source-reviewed').length,5);assert.equal(queue.practice.filter(x=>x.state==='queued').length,26);assert.equal(queue.values.length,24);
const expandedValues=values.records.filter(v=>v.status==='expanded-v1');assert.equal(expandedValues.length,12);assert.equal(queue.values.filter(x=>x.state==='expanded-v1').length,12);assert.equal(values.records.filter(v=>v.status==='applied-extension-v1').length,3);assert.equal(queue.values.filter(x=>x.state==='applied-extension-v1').length,3);
assert.deepEqual(JSON.parse(fs.readFileSync('values-data.js','utf8').replace(/^window.LUX_VALUES = /,'').replace(/;\s*$/,'')),values.records);
for(const v of values.records){assert.equal(api.resolve(v.code).path,v.path);assert.equal(manifest[v.path].cluster,'FM09');assert.deepEqual(manifest[v.path].preview,v.preview);assert(v.sources.length>=2);assert.equal(inv[v.path].length,v.sources.length);assert.equal(manifest[v.path].external_sources,v.sources.length);assert(fs.existsSync(v.path));const html=fs.readFileSync(v.path,'utf8');for(const m of v.methods){assert.equal(api.resolve(m.code).path,m.path);assert(fs.existsSync(m.path));assert(html.includes(m.path))}if(v.status==='expanded-v1'){assert.equal(v.preview.status,'expanded-reading');assert(v.sections.length>=10);assert(v.preview.sections.length>=5);assert(v.sources.length>=6);assert.deepEqual(v.preview.sections,v.sections.slice(0,5));assert.equal(v.preview.media_count.images,v.images.length);assert.equal(v.preview.media_count.videos,v.videos.length);assert.equal(manifest[v.path].review_status,'expanded-source-review');for(const id of ['media-gallery','videos','sources'])assert(html.includes('id="'+id+'"'));}else if(v.status==='applied-extension-v1'){assert.equal(v.sections.length,8);assert.equal(v.preview.status,'expanded-reading');assert.equal(manifest[v.path].review_status,'applied-source-review');assert.equal(v.preview.media_count.images,0);assert(html.includes('#practice-lab'));}else{assert.equal(v.status,'concept-reviewed-v1');assert.equal(v.sections.length,5);}}
assert(graph.includes("FM09 · Living Values"));assert(graph.includes("concept-reading"));console.log("FM09: 24 stable dossiers, 12 comparative studies, 3 applied extensions, 9 first reviews; source inventory, media, method links, preview data and queue validated.");

// LX-WENDEL: a source-based local history dossier with pending field material.
const wendel=manifest['waalse-kerk-breda.html'];assert.equal(api.resolve('HA10').path,'waalse-kerk-breda.html');assert.equal(wendel.cluster,'HA10');assert.equal(wendel.preview.sections.length,7);assert.equal(inv['waalse-kerk-breda.html'].length,wendel.external_sources);assert(fs.readFileSync('waalse-kerk-breda.html','utf8').includes('id="field"'));assert(fs.readFileSync('research.html','utf8').includes('waalse-kerk-breda.html'));assert(graph.includes('LX-WENDEL'));console.log('LX-WENDEL: 7 bilingual research pathways, 15 sources, registered and linked; field evidence pending.');
