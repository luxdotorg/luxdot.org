const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'));
const base=read('data/common-ground/v0.1.0.json'),d=read('data/common-ground/v0.2.0.json');
require(path.join(dir,'common-ground-v2-data.js'));const {edition,ui,names}=global.CommonGroundData;
const {parseHash,readSelection,matrixCounts,filterRecords}=require(path.join(dir,'common-ground-v2.js'));
assert.deepEqual(edition,d);
for(const k of ['records','themes','traditions'])assert.deepEqual(d[k].slice(0,base[k].length),base[k]);
assert.equal(d.records.length,48);assert.equal(d.themes.length,8);assert.equal(d.traditions.length,9);assert.equal(new Set(d.records.map(r=>r.id)).size,48);
const ids=d.traditions.map(t=>t.id),topics=d.themes.map(t=>t.id),core=['ar','en','nl'];
assert.equal(d.traditions.find(t=>t.id==='rights').category,'civic');
for(const r of d.records){assert(ids.includes(r.tradition));assert(topics.includes(r.theme));assert.equal(new URL(r.url).protocol,'https:');for(const l of core){assert.equal(r[l].length,2);assert(r[l].every(s=>s.length>10))}assert(r.ref&&r.refAr&&r.refNl&&r.publisher)}
for(const t of d.themes){for(const l of core)assert.equal(t[l].length,4);assert.equal(d.practices[t.id].length,3)}
assert.equal(Object.keys(ui).length,18);assert.equal(Object.keys(d.localizedSummaries).length,15);
const keys=Object.keys(ui.ar).sort();
for(const l of Object.keys(ui)){assert.deepEqual(Object.keys(ui[l]).sort(),keys);assert(Object.values(ui[l]).every(x=>typeof x==='string'&&x.trim()));assert(names[l]);for(const r of d.records)assert(d.localizedKinds[l][r.kind]);if(!core.includes(l)){for(const id of ids)assert(d.localizedSummaries[l].perspectives[id]);for(const id of topics)assert.equal(d.localizedSummaries[l].themes[id].length,2)}}
assert(!/\p{Script=Arabic}/u.test(JSON.stringify([ui.he,d.localizedSummaries.he,d.localizedKinds.he])));
assert.equal(Object.keys(matrixCounts(d.records)).length,48);
assert.equal(parseHash('#ar-compassion'),'compassion');assert.equal(parseHash('#en-cg-001'),'cg-001');assert.equal(parseHash('#nl-cg-048'),'cg-048');
assert.deepEqual(readSelection(null,ids),ids);assert.deepEqual(readSelection('',ids),[]);assert.deepEqual(readSelection('rights,z,rights,confucian',ids),['rights','confucian']);
assert.equal(filterRecords(d.records,'dignity',['rights'],'','en').length,1);assert.equal(filterRecords(d.records,'dignity',[],'','ar').length,0);
assert.equal(filterRecords(d.records,'learning',ids,'cg-048','ar')[0].id,'cg-048');
assert.equal(filterRecords(d.records,'compassion',ids,'zzzzzyyyx','en').length,0);
const html=fs.readFileSync(path.join(dir,'common-ground.html'),'utf8');for(const m of html.matchAll(/data-t="([^"]+)"/g))assert(ui.ar[m[1]],m[1]);
const bridge=fs.readFileSync(path.join(dir,'luxdot-shell-bridge.js'),'utf8');assert(bridge.includes("'/common-ground.html'"));assert(bridge.includes('|common-ground'));
console.log('Common Ground: snapshots, 48 records, 18 locales, matrix, links, legacy hash and filters passed.');
