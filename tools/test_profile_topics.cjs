'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('luxdot-transformer-locales28.js','utf8'),win={};
vm.runInNewContext(source,{window:win,document:{readyState:'loading',addEventListener(){}}});
const {topics,packs,pending,sourceLink}=win.LuxTransformerLocales28;
const langs=Object.keys(packs);assert.equal(Object.keys(topics).length,242);let full=0;
for(const [ar,row] of Object.entries(topics)){
 assert.equal(row.ar,ar);assert.ok(row.en&&row.nl);assert.ok(!/[\u0621-\u064A]/u.test(row.en+row.nl));
 for(const [locale,value] of Object.entries(row)){assert.ok(langs.includes(locale)&&typeof value==='string'&&value.trim(),ar+'/'+locale);if(!['ar','fa'].includes(locale))assert.ok(!/[\u0621-\u064A]/u.test(value),ar+'/'+locale)}
 if(langs.every(l=>row[l]))full++;
}
assert.ok(full>=166);for(const l of langs)assert.ok(pending[l]&&sourceLink[l]);
const files=fs.readdirSync('transformers').filter(f=>f.endsWith('.html'));let tested=0;
for(const f of files){const s=fs.readFileSync('transformers/'+f,'utf8');if(!s.includes('data-lux-profile28'))continue;
 const m=s.match(/<h2>نقطة التحول<\/h2>\s*<p><b>(.*?)<\/b>/s);assert.ok(m&&topics[m[1]],f);tested++}
assert.equal(tested,242);
console.log(`242 profile source topics matched; 242 EN/NL and ${full} all-locale packs; 18 localized pending and source links.`);
