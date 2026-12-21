const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
require(path.join(root,'human-systems-v2-data.js'));
const {edition:d,ui,names}=global.HSLData;
const {planFromSystem,planFromCase,planDocument,resolveSystem}=require(path.join(root,'human-systems-v2.js'));
const data=JSON.parse(fs.readFileSync(path.join(root,'data/human-systems/v0.2.0.json'),'utf8'));
assert.deepEqual(d,data);assert.equal(d.systems.length,9);assert.equal(d.cases.length,3);assert.equal(d.methods.length,3);
const ids=d.systems.map(s=>s.id),codes=d.systems.map(s=>s.code),core=['ar','en','nl'];
assert.equal(new Set(ids).size,9);assert.equal(new Set(codes).size,9);
assert.equal(Object.keys(ui).length,18);
const k=Object.keys(ui.ar).sort();
for(const l of Object.keys(ui)){
  assert(names[l]);assert.deepEqual(Object.keys(ui[l]).sort(),k);assert(Object.values(ui[l]).every(v=>typeof v==='string'&&v.trim()));
  for(const s of d.systems)assert(s.titles[l]);
  for(const c of d.cases)assert(c.titles[l]);
}
assert(!/\p{Script=Arabic}/u.test(JSON.stringify([ui.he,d.systems.map(s=>s.titles.he),d.cases.map(c=>c.titles.he)])));
for(const s of d.systems){assert(fs.existsSync(path.join(root,s.path)));assert(!s.related.includes(s.id));assert(s.related.every(id=>ids.includes(id)));assert(new URL(s.source.url).protocol==='https:');for(const l of core){assert.equal(s.reading[l].length,6);assert(s.reading[l].every(x=>x.length>5));const p=planFromSystem(s,l);assert.equal(p.fields.question,s.reading[l][0]);assert.equal(p.fields.limits,s.reading[l][5]);assert(p.systemIds.includes(s.id));const doc=planDocument(p,d.version,'2026-12-21T00:00:00Z');assert.equal(doc.status,'draft-not-approved-not-executed');assert.equal(doc.reviewRequired,true);assert.equal(doc.containsMeasuredResults,false)}assert.equal(resolveSystem(s.code.toLowerCase(),d.systems).id,s.id)}
for(const c of d.cases){assert.equal(c.systems.length,4);assert.equal(new Set(c.systems).size,4);assert(c.systems.every(id=>ids.includes(id)));for(const l of core){assert.equal(c[l].length,7);assert(c[l].every(x=>x.length>5));let p=planFromCase(c,l);assert.equal(p.fields.hypothesis,c[l][2]);assert.equal(p.fields.limits,c[l][6]);assert.deepEqual(p.systemIds,c.systems);p.fields.hypothesis='edited';assert.notEqual(c[l][2],p.fields.hypothesis);const doc=planDocument(p,d.version,'2026-12-21');assert.equal(doc.fields.hypothesis,'edited')}}
for(const m of d.methods)assert.equal(new URL(m.url).protocol,'https:');
const html=fs.readFileSync(path.join(root,'human-systems-lab.html'),'utf8');
for(const m of html.matchAll(/data-t="([^"]+)"/g))assert(ui.ar[m[1]],m[1]);
for(const page of ['human-systems-observatory.html','human-systems-simulation.html','human-systems-field-lab.html'])assert(fs.existsSync(path.join(root,page)));
assert(fs.readFileSync(path.join(root,'luxdot-shell-bridge.js'),'utf8').includes("'/human-systems-lab.html'"));assert(fs.readFileSync(path.join(root,'player-shell.html'),'utf8').includes("'human-systems-lab.html'"));
console.log('Human Systems v0.2: 9 dossiers, 3 cross-system cases, 18 locales, source links, related-system map and draft/export contracts passed.');
