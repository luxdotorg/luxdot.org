const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const data=require('../radio-rafi-catalog.js');
assert.equal(data.tracks.length,39);assert.deepEqual(Object.fromEntries(['world','fairuz','arabic'].map(g=>[g,data.tracks.filter(t=>t.group===g).length])),{world:15,fairuz:14,arabic:10});
assert.equal(new Set(data.tracks.map(t=>t.id)).size,39);
for(const t of data.tracks){assert.equal(t.broadcast,false);assert.equal(t.rights,'recording-and-broadcast-permission-required');assert(/^https:\/\/(music\.apple\.com|www\.youtube\.com|open\.spotify\.com)\//.test(t.link));assert(!('url'in t));}
assert.equal(data.tracks.find(t=>t.id==='bby-wow').artist,'KAROL G, Judeline & rusowsky');
assert.equal(data.tracks.find(t=>t.id==='patient-zero').artist,'Taylor Swift');
let played=0;
class Audio {constructor(){this.paused=true;this.currentTime=0} removeAttribute(){} addEventListener(){} play(){played++;return Promise.resolve()}}
const storage={getItem:()=>null,setItem(){}};
const doc={currentScript:{src:'https://luxdot.org/luxdot-radio.js'},readyState:'loading',addEventListener(){}};
const ctx={URL,URLSearchParams,Intl,Date,Audio,document:doc,location:{href:'https://luxdot.org/radio.html',search:''},sessionStorage:storage,localStorage:storage,addEventListener(){},setTimeout(){},clearTimeout(){},console};ctx.window=ctx;ctx.top=ctx;ctx.self=ctx;
vm.runInNewContext(fs.readFileSync('luxdot-radio.js','utf8'),ctx);
const R=ctx.LuxDotRadio;assert(R);assert.equal(played,0);assert.equal(R.live().listening,false);
const list=Array.from(R.rafiMix('2026-12-30'));assert(list.length>=30);assert.equal(new Set(list).size,list.length);assert.equal(Array.from(R.rafiMix('2026-12-30')).join(),list.join());assert.notEqual(Array.from(R.rafiMix('2026-12-31')).join(),list.join());assert(list[0].startsWith('lx-'));
for(const id of list){const t=R.TRACKS[id];assert(R.playable(t));assert(!['sacred','spiritual','spoken'].includes(t.kind));assert(!t.id.startsWith('quran'));assert(!data.tracks.some(c=>c.id===id));}
for(const id of ['lx-olive-courtyard','lx-city-windows']){const t=R.TRACKS[id];assert(list.includes(id));const path=new URL(t.url).pathname.slice(1);assert(fs.statSync(path).size>500000);assert.equal(t.duration,100);}
const day=R.calendar.day('2026-12-30'),slot=day.windows.find(w=>w.id==='songs');assert(slot);assert.deepEqual(Array.from(slot.tracks),list);assert.equal(slot.start,'14:00');assert.equal(slot.end,'16:30');
const fri=R.calendar.day('2027-01-01');assert(!fri.windows.some(w=>w.id==='songs'));assert(fri.windows.some(w=>w.id==='friday-silk'));
assert(!R.playTrack('havana'));assert.equal(played,0);
console.log('Rafi radio:',list.length,'distinct eligible tracks per rotation; 39 external-only catalogue entries; local originals, daily shuffle, Friday priority, disabled commercial playback, no autoplay.');
class Elem {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.textContent='';this.value=''}
 append(...xs){this.children.push(...xs)} replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v} querySelectorAll(sel){assert.equal(sel,'button[data-track]');return descend(this).filter(x=>x.tagName==='button'&&x.dataset.track)}
}
const descend=e=>e.children.flatMap(x=>[x,...descend(x)]);
const UI=fs.readFileSync('radio-rafi-ui.js','utf8'),langs=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
function setup(l){
 const root=new Elem('section');let count=0,current=null,listening=false;
 const radio={live:()=>({manual:current,listening}),playTrack:id=>{count++;current=id;listening=true;return true},toggle:()=>{listening=!listening;return true},resumeProgram:()=>{current=null;}};
 const uiCtx={URLSearchParams,location:{search:'?lang='+l},document:{getElementById:()=>root,createElement:t=>new Elem(t),documentElement:{lang:l}},MutationObserver:class{observe(){}},setInterval(){},LuxDotRafiCatalog:data,LuxDotRadio:radio};uiCtx.window=uiCtx;uiCtx.top=uiCtx;uiCtx.self=uiCtx;
 vm.runInNewContext(UI,uiCtx);
 return {root,radio,plays:()=>count};
}
for(const l of langs){
 const {root,plays}=setup(l);assert.equal(plays(),0);assert(root.children[0].textContent);assert(descend(root).every(x=>x.textContent!=='undefined'));assert.equal(descend(root).filter(x=>x.tagName==='a').length,12);
}
const {root,plays}=setup('ar'),find=c=>descend(root).find(x=>x.className===c),nav=find('rafi-tabs');
nav.children.find(x=>x.dataset.group==='fairuz').onclick();assert.equal(find('rafi-list').children.length,12);find('btn rafi-more').onclick();assert.equal(find('rafi-list').children.length,14);
nav.children.find(x=>x.dataset.group==='world').onclick();const input=find('rafi-search');input.value='Patient Zero';input.oninput();assert.equal(find('rafi-list').children.length,1);assert.equal(descend(find('rafi-list')).find(x=>x.tagName==='strong').textContent,'Patient Zero');
const btn=descend(root).find(x=>x.dataset.track==='lx-olive-courtyard');btn.onclick();assert.equal(plays(),1);assert.equal(btn.attrs['aria-pressed'],'true');btn.onclick();assert.equal(btn.attrs['aria-pressed'],'false');assert.equal(plays(),1);
console.log('Rafi UI: 18 locales, category filters, search, expansion, explicit playback/stop, no autoplay.');
