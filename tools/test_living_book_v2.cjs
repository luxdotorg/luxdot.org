const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
global.window=global;require('../living-book-v2-data.js');
const {edition,ui,names}=global.LivingBookData;
const {parseHash,cleanRead,cleanNotes,content,status,filtered}=require('../living-book-v2.js');
const old=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/living-book/v0.1.0.json')));
const snapshot=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/living-book/v0.2.0.json')));
assert.deepEqual(edition,snapshot);assert.deepEqual(edition.entries.slice(0,9),old.entries);
assert.equal(edition.entries.length,12);assert.equal(edition.planned,99);assert.equal(edition.entries.filter(e=>status(e)==='draft').length,3);
assert.equal(Object.keys(ui).length,18);assert.equal(Object.keys(edition.readingSummaries).length,15);
const keys=Object.keys(ui.ar).sort();for(const [l,u] of Object.entries(ui)){
 assert.deepEqual(Object.keys(u).sort(),keys);assert(names[l]);for(const k of keys)assert(u[k]);
 for(const e of edition.entries){const v=content(edition,e,l);assert.equal(v.length,['ar','en','nl'].includes(l)?4:3);assert(v.every(s=>typeof s==='string'&&s.trim()));for(const ref of e.refs)assert(edition.sources[ref][l])}
}
assert(!/[\u0600-\u06ff]/u.test(JSON.stringify([ui.he,edition.readingSummaries.he])));
const ids=edition.entries.map(e=>e.id);assert.equal(parseHash('#ar-lb-001'),'lb-001');assert.equal(parseHash('#lb-012'),'lb-012');assert.equal(parseHash('#versions'),null);
assert.deepEqual(cleanRead(null,['lb-001','lb-001','x'],ids),{read:['lb-001'],last:null});assert.deepEqual(cleanRead({read:[],last:'lb-012'},['lb-001'],ids),{read:[],last:'lb-012'});
assert.deepEqual(cleanNotes({'lb-001':'note','x':'hidden','lb-002':' '},ids),{'lb-001':'note'});
assert.equal(filtered(edition,edition.entries,'ar','','all','draft',[]).length,3);
assert.equal(filtered(edition,edition.entries,'ar','lb-010','all','published',[]).length,0);
assert.deepEqual(filtered(edition,edition.entries,'en','lb-012','all','all',[]).map(e=>e.id),['lb-012']);
assert.equal(filtered(edition,edition.entries,'he','','all','read',['lb-001']).length,1);
for(const [path,needle] of [['luxdot-shell-bridge.js',"'/living-book.html'"],['player-shell.html',"'living-book.html'"]])assert(fs.readFileSync(require('node:path').join(__dirname,'../',path),'utf8').includes(needle));
console.log('Living Book: immutable founding edition; 3 drafts; 18 locales; 15 labeled summaries; progress migration, filters and notes verified.');
