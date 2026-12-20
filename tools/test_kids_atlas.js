'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const d=JSON.parse(fs.readFileSync('data/kids-galaxy-atlas.json','utf8'));
assert.equal(d.groups.length,8);assert.ok(d.records.length>=35);assert.equal(new Set(d.records.map(r=>r.id)).size,d.records.length);
const groups=new Set(d.groups.map(g=>g[0]));
for(const r of d.records){assert.ok(groups.has(r.group)&&d.categories[r.cat]);for(const k of ['ar','en','nl','he','learn','learnEn','act','actEn','question','questionEn','source','url','sourceLang'])assert.ok(r[k],r.id+' missing '+k);assert.ok(r.answer>=0&&r.answer<r.options.length&&r.options.length===r.optionsEn.length);assert.equal(new URL(r.url).protocol,'https:');assert.ok(Number.isInteger(r.age)&&r.age>=0&&r.age<=3)}
const animal=d.records.filter(r=>r.group==='animals');assert.equal(new Set(animal.map(r=>r.cat)).size,7);assert.ok(animal.every(r=>r.source==='National Geographic Kids'));assert.ok(d.records.some(r=>r.age===3));
const page=fs.readFileSync('kids-galaxy.html','utf8');assert.ok(!/iframe|kids-welcome\.js|luxdot-radio\.js|content-language-core\.js/.test(page));assert.ok(page.includes('data-lux-private-page'));
console.log('Kids Atlas: 8 worlds, '+Object.keys(d.categories).length+' classifications, '+d.records.length+' lessons and validated HTTPS sources. No autoplay, profiles or embeds.');

const js=fs.readFileSync('kids-galaxy-atlas.js','utf8');const packs=JSON.parse(js.match(/const UI=([\s\S]*?);\nconst GROUP_LABELS=/)[1]);assert.equal(Object.keys(packs).length,18);for(const [l,p] of Object.entries(packs))assert.equal(p.length,39,l+' interface keys');console.log('18 × 39 local interface labels checked.');
