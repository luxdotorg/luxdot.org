const assert=require('node:assert/strict');
require('../observatory-v2-data.js');
const {cell,matching,choose,csv}=require('../observatory-v2.js');
const d=globalThis.LX_OBS_DATA,L=globalThis.LX_OBS_LOCALE,old=require('../data/human-systems/observatory-v1.0.json');
assert.deepEqual(d,require('../data/human-systems/observatory-v2.0.json'));
assert.equal(d.countries.length,12);assert.equal(d.indicators.length,13);
const obs=d.indicators.flatMap(i=>i.observations);assert.equal(obs.length,156);assert.equal(obs.filter(o=>o.value!==null).length,118);
for(const i of d.indicators){assert.equal(new Set(i.observations.map(o=>o.iso)).size,12);for(const l of Object.keys(L.ui))assert(i.names[l]);for(const o of i.observations){assert.equal(o.value!==null,o.status==='reported');if(o.value!==null){assert(o.value>=0&&o.value<=i.max);assert(o.sourceUrl&&o.year)}}}
for(const i of old.indicators.filter(i=>i.source!=='undp'))for(const o of i.observations)assert.equal(cell(d.indicators.find(x=>x.id===i.id),o.iso).value,o.value);
assert.equal(cell(choose(d,'SS00','ihdi'),'SAU').status,'not-reported');assert.equal(cell(choose(d,'JG03','civil-justice'),'SAU').status,'not-reviewed');
assert.equal(cell(choose(d,'YE02','school-expected'),'IDN').year,'2022');
assert.equal(d.trend.series.length,12);for(const s of d.trend.series){assert.equal(s.values.length,8);assert.equal(s.values.at(-1),cell(choose(d,'SS00','hdi'),s.iso).value)}
assert.equal(matching(d,'YE02').length,2);assert.equal(csv(d,matching(d,'SS00'),['SYR','NLD']).split('\r\n').length,7);
assert.equal(Object.keys(L.ui).length,18);assert(!/[\u0600-\u06ff]/.test(JSON.stringify(L.ui.he)));
console.log('PASS: 156 cells, 118 observations, 96 trend points, 18 interface locales, old data preservation and CSV');
