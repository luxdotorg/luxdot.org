'use strict';
// Run the actual index filter with an in-memory DOM and real review records.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),data=f=>JSON.parse(read(f));
const structure=data('data/luxdot-2-clusters.json'),manifest=data('research-manifest.json'),records=data('data/research-excerpts29.json').records,quality=data('data/research-quality.json').records;
class Node {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this._text='';this.checked=false;this.disabled=false;this.value='';this.classList={add(){}};this.dataset={};this.events={}}
 set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 append(...children){this.children.push(...children)}replaceChildren(...children){this._text='';this.children=children}
 setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,f){this.events[k]=f}
}
function walk(n,fn){return fn(n)?n:n.children.map(x=>walk(x,fn)).find(Boolean)}
async function setup(lang,fail=false,stale=false){
 const root=new Node('div'), window={},document={querySelector:s=>s==='#lx2-clusters'?root:null,documentElement:{lang},createElement:t=>new Node(t),readyState:'loading',addEventListener(){}};
 const location={href:'https://test.invalid/research.html?lang='+lang,search:'?lang='+lang,pathname:'/research.html'};
 const changed={...records};if(stale){const k='num-606.html';changed[k]={...changed[k],anchorSources:['https://example.invalid/stale']}}
 let calls=[];const fetch=async p=>{calls.push(p);if(p.includes('research-excerpts29')){if(fail)throw Error('offline');return{ok:true,json:async()=>({records:changed})}}if(p.includes('research-quality'))return{ok:true,json:async()=>({records:quality})};if(p.includes('luxdot-2-clusters'))return{ok:true,json:async()=>structure};if(p.includes('research-manifest'))return{ok:true,json:async()=>manifest};throw Error(p)};
 const c={window,document,location,fetch,URL,URLSearchParams,console};vm.createContext(c);vm.runInContext(read('luxdot-research-locales29.js'),c);vm.runInContext(read('research-excerpts29.js'),c);await vm.runInContext(read('luxdot-2-research.js'),c);
 const box=walk(root,x=>x.id==='lx30-translated-only'),search=walk(root,x=>x.type==='search'),status=walk(root,x=>x.className==='lx30-coverage'),results=walk(root,x=>x.className==='lx2-cluster-records'),all=walk(root,x=>x.tagName==='BUTTON'&&x.textContent===window.LuxDotResearchLocales29.lookup(lang,'All studies')),sky=walk(root,x=>x.className==='lx2-sky');
 const reading=walk(root,x=>x.id==='lx32-reading-only');return{root,box,reading,search,status,results,all,sky,window,calls};
}
(async()=>{
 const x=await setup('de');assert.equal(x.root.dir,'ltr');assert.ok(x.status.textContent.includes('14 / 296'));
 assert.ok(x.status.textContent.includes('6 / 296'));
 x.reading.checked=true;x.reading.events.change();assert.equal(x.results.children.length,6);assert.ok(x.results.children.every(a=>a.href.includes('lang=de')));assert.ok(x.results.textContent.includes('Gotische Architektur'));
 x.box.checked=true;x.box.events.change();assert.equal(x.reading.checked,false);assert.equal(x.results.children.length,14);assert.ok(x.results.children.every(a=>a.href.includes('lang=de')));assert.ok(x.results.textContent.includes('Die Zahl 606'));
 x.search.value='goldpulver';x.search.oninput();assert.equal(x.results.children.length,1);assert.ok(x.results.textContent.includes('Kintsugi'));
 x.search.value='Museumsquellen';x.search.oninput();assert.equal(x.results.children.length,1);assert.ok(x.results.textContent.includes('Lesefassung der Studie'));
 x.search.value='';x.search.oninput();x.all.onclick();assert.equal(x.box.checked,false);assert.equal(x.results.children.length,296);
 const cosmos=x.sky.children[structure.clusters.findIndex(c=>c.id==='cosmos')];cosmos.onclick();x.box.checked=true;x.box.events.change();assert.equal(x.results.children.length,1);assert.equal(x.results.children[0].tagName,'P');assert.ok(x.results.textContent.includes('Keine passenden Studien'));
 const s=await setup('he',false,true);assert.equal(s.root.dir,'rtl');assert.ok(s.status.textContent.includes('13 / 296'));s.reading.checked=true;s.reading.events.change();assert.equal(s.results.children.length,5);s.box.checked=true;s.box.events.change();assert.equal(s.results.children.length,13);assert.ok(!s.results.children.some(a=>a.href.includes('num-606.html')));
 const f=await setup('zh',true);assert.equal(f.box.disabled,true);assert.equal(f.reading.disabled,true);assert.ok(f.status.textContent.includes(f.window.LuxDotResearchLocales29.lookup('zh','Translation coverage temporarily unavailable')));f.all.onclick();assert.equal(f.results.children.length,296);
 console.log('LX30 index interaction: translated-only filter, translated claim search, cluster empty state, RTL links, stale-source exclusion and unavailable-data fallback passed.');
})().catch(e=>{console.error(e);process.exit(1)});
