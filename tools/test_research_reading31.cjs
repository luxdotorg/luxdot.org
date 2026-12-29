'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f));
const d=json('data/research-excerpts29.json').records,q=json('data/research-quality.json').records,inv=json('data/i18n-coverage.json');
const pages=['praxis-kintsugi.html','abulafia-comparative-lab.html','gothic-architecture.html','num-606.html','edith-stein.html','ancient-megastructures-rockcut-axis.html'];
const window={},document={readyState:'loading',addEventListener(){}};
vm.runInNewContext(read('luxdot-research-locales29.js'),{window});vm.runInNewContext(read('research-excerpts29.js'),{window,document});
const L=window.LuxDotResearchLocales29,V=window.LuxDotEvidence29;
assert.deepEqual(Object.keys(d).filter(p=>d[p].readingEdition).sort(),pages.slice().sort());
for(const p of pages){
 const r=d[p];assert.ok(V.verified(r,q[p]));assert.deepEqual(Object.keys(r.readingEdition.translations),Array.from(L.languages));
 for(const l of L.languages){const v=V.readingWords(r,l);assert.equal(v.length,3);v.forEach(x=>assert.ok(x.length>(l==="zh"?35:60),p+" "+l));for(const k of ['Research reading edition','Context and concept','Reading it in LuxDot','Open research questions','Earlier dossier and original review','Editorial translation draft; not a review of every historical detail.','Open research quality register'])assert.ok(L.lookup(l,k));}
 assert.equal(V.readingWords(r,'xx'),null);assert.equal(V.readingWords({...r,readingEdition:{stage:31,translations:{en:['short']}}},'en'),null);
 const h=read(p);assert.ok(h.includes('data-lux-reading31')&&h.includes('id="lx31-original" open')&&h.includes('</details></main>'));assert.equal(inv[p].localizedModules['research-reading-edition'].length,18);assert.ok(inv[p].native.length<18);
}
assert.ok(!V.validatedCatalog({...d,[pages[0]]:{...d[pages[0]],anchorScope:'stale'}},q)[pages[0]]);
assert.ok(read('research-report.js').includes("doc.querySelector('[data-lx-report-content]')||"));
console.log('LX31–32: 6 × 18 three-part reading editions; claim scope/source anchors, localized labels, original archive, invalid/missing edition handling, report capture preference, and inventory honesty passed.');
