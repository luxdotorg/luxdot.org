const assert=require('node:assert/strict');
const {keys,rows,locale,symbols,resources,activities,durations,csvFor,initialOrder}=require('../pet-galaxy.js');
assert.equal(Object.keys(rows).length,10);
for(const [lang,row] of Object.entries(rows)){assert.equal(row.length,keys.length,lang);assert(row.every(x=>typeof x==='string'&&x.trim()),lang);assert(locale[lang].dogplay);}
assert.equal(Object.keys(symbols).length,8);
assert.equal(Object.values(resources).flat().length,12);
for(const list of Object.values(resources))for(const [key,source,url,kind] of list){assert(source&&url.startsWith('https://'));for(const dict of Object.values(locale))assert(dict[key]&&dict[kind],key)}
assert.deepEqual(initialOrder.slice(0,2),['play','enough']);assert.deepEqual(durations,[30,60,120]);for(const dict of Object.values(locale))for(const key of Object.values(activities).flat())assert(dict[key]);assert.equal(csvFor([{id:1,started_at:'2026-12-20T00:00:00.000Z',species:'cat',mode:'pet',limit:60,elapsed:12,reason:'manualEnd',observation:'notRecorded'}],[]).split('\n').length,2);
console.log('Pet Galaxy locale, board symbols and resource contracts passed.');
// Exercise the real event handlers with a minimal DOM simulation; no browser binary required.
const vm=require('node:vm'),fs=require('node:fs');
class Node{
 constructor(tag='DIV'){this.tagName=tag.toUpperCase();this.dataset={};this.style={setProperty(){}};this.classList={toggle(){}};this.children=[];this.attrs={};this.value='';this.checked=false;this.disabled=false;}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 querySelectorAll(){return this.children}
 click(){if(!this.disabled)this.onclick?.({detail:1})}
}
const ids={};for(const id of 'language rules worlds media selects tiles status timer mode size sound launch config feedback log export clear stop full session duration activities activity-species media-species session-count press-count session-result observation'.split(' '))ids[id]=new Node();
ids.mode.value='model';const events={};const document={documentElement:new Node('html'),getElementById:id=>ids[id.substring(3)],createElement:t=>new Node(t),querySelectorAll:()=>[],querySelector:()=>new Node(),addEventListener:(k,fn)=>events[k]=fn,fullscreenEnabled:false,title:''};
const location={href:'https://example.test/pet-galaxy?lang=ar'};const window={addEventListener(){}};let interval;const context={document,window,location,URL,history:{replaceState(){}},Date,console,setInterval:fn=>{interval=fn;return 1},clearInterval(){},setTimeout(){}};
vm.runInNewContext(fs.readFileSync(require.resolve('../pet-galaxy.js'),'utf8'),context);
assert.equal(ids.tiles.children.length,2);assert(ids.tiles.children[0].disabled);ids.size.value='8';ids.size.onchange();assert.equal(ids.tiles.children.length,8);
ids.selects.children[0].children[1].value='rest';ids.selects.children[0].children[1].onchange();assert.equal(ids.tiles.children[0].dataset.key,'rest');
ids.launch.click();assert(ids.duration.disabled);assert(ids.export.disabled);assert(!ids.tiles.children[0].disabled);ids.tiles.children[0].click();assert(ids.feedback.textContent.includes(locale.ar.rest));
events.keydown({key:'2',preventDefault(){},target:{tagName:'BODY'}});assert.equal(ids.log.children.length,2);
assert(ids.tiles.children[0].disabled);assert(ids['session-result'].textContent.includes(locale.ar.enoughEnd));assert(!ids.export.disabled);assert.equal(ids['session-count'].textContent,'1');assert.equal(ids['press-count'].textContent,'2');ids.observation.value='assisted';ids.observation.onchange();
ids.language.value='he';ids.language.onchange();assert.equal(document.documentElement.dir,'rtl');assert.equal(document.documentElement.lang,'he');
ids.clear.click();assert(ids.export.disabled);assert.equal(ids.log.children.length,1);
ids.launch.click();events.keydown({key:'Escape'});assert(ids['session-result'].textContent.includes(locale.he.manualEnd));ids.launch.click();document.hidden=true;events.visibilitychange();assert(ids.tiles.children[0].disabled);assert(ids['session-result'].textContent.includes(locale.he.hiddenEnd));console.log('Pet Galaxy event flow: customization, selection, keyboard, stop, language and session privacy passed.');

const html=fs.readFileSync(require.resolve('../pet-galaxy.html'),'utf8');for(const dict of Object.values(locale)){for(const [,key] of html.matchAll(/data-t="([^"]+)"/g))assert(dict[key],key);for(const key of ['observe','notRecorded','independent','incidental','assisted','left','uncomfortable','manualEnd','timerEnd','hiddenEnd','enoughEnd','viewType'])assert(dict[key],key)}
const exported=csvFor([{id:2,started_at:'2026-12-20T00:00:00.000Z',species:'dog',mode:'pet',limit:60,elapsed:8,reason:'enoughEnd',observation:'independent'}],[{session_id:2,time:'2026-12-20T00:00:08.000Z',key:'enough',input:'pointer',elapsed:8}]);assert(exported.includes('session,2,'));assert(exported.includes('press,2,'));assert(exported.includes('enoughEnd,independent,1'));assert(exported.includes(',enough,pointer,8'));
console.log('Pet Galaxy HTML translation coverage, activity keys and CSV session/press provenance passed.');
