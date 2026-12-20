'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),data=require(path.join(root,'radio-minutes-data.js')),code=fs.readFileSync(path.join(root,'radio-minutes.js'),'utf8'),html=fs.readFileSync(path.join(root,'radio.html'),'utf8');
assert.equal(data.episodes.length,14);
assert.equal(new Set(data.episodes.map(e=>e.id)).size,14);
for(const s of Object.keys(data.series))assert.equal(data.episodes.filter(e=>e.series===s).length,2);
for(const e of data.episodes){for(const lang of data.languages){assert.equal(e[lang].length,2);assert(e[lang][0].length>5);assert(e[lang][1].length>150);}if(e.source)assert(e.source.url.startsWith('https://'));}
assert.equal(data.forDay(data.start).id,'water-cycle');
assert.equal(data.forDay('2027-01-03').id,'water-cycle');
assert.equal(data.forDay('2026-02-31'),null);
assert.equal(data.forDay('bad-date'),null);
assert.equal(data.localDay(new Date('2026-12-20T23:10:00Z')),'2026-12-21');
assert.equal(data.localDay(new Date('2027-07-01T22:10:00Z')),'2027-07-02');
for(let i=0;i<365;i++){const day=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);assert(data.forDay(day));}
assert(html.includes('id="lx-minutes" translate="no" hidden'));
assert(html.includes('radio-minutes-data.js')&&html.includes('radio-minutes.js')&&html.includes('LuxDotMinutesRadioPlaying'));
assert(html.includes('radio-live-config.js')&&html.includes('radio-program-v2.js')&&html.includes('audioEntries')&&html.includes('calendarWindows'));
class E {
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.attributes={};this.dataset={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[...nodes];}
 setAttribute(k,v){this.attributes[k]=v;}
 addEventListener(k,f){(this.handlers[k]||=[]).push(f);}
 dispatchEvent(e){for(const f of this.handlers[e.type]||[])f(e); }
 focus(){this.focused=true;}
}
function descendants(e){return [e,...e.children.flatMap(descendants)];}
function setup(lang='ar',search=''){
 const section=new E('section'),calendar=new E('input'),calendarToday=new E('button');calendar.value='2026-12-20';calendar.min='2026-01-01';calendar.max='2028-12-31';
 let playing=false,count=0,cancels=0,voices=[],current=null;const ticks=[],observers=[],win=new E('window'),doc=new E('document');
 doc.documentElement={lang};doc.hidden=false;doc.createElement=t=>new E(t);doc.getElementById=id=>({'lx-minutes':section,calendarDate:calendar,calendarToday}[id]||null);
 win.LuxDotMinutesData=data;win.LuxDotMinutesRadioPlaying=()=>playing;win.SpeechSynthesisUtterance=function(s){this.text=s};
 win.speechSynthesis={speaking:false,getVoices:()=>voices,speak:u=>{count++;current=u;win.speechSynthesis.speaking=true;u.onstart?.();},cancel:()=>{cancels++;win.speechSynthesis.speaking=false;current=null;}};
 vm.runInNewContext(code,{document:doc,window:win,location:{search},URLSearchParams,SpeechSynthesisUtterance:win.SpeechSynthesisUtterance,MutationObserver:class{constructor(f){observers.push(f)}observe(){}},Event:class{constructor(type){this.type=type;}},setTimeout:()=>1,clearTimeout:()=>{},setInterval:f=>ticks.push(f)});
 const find=cls=>descendants(section).find(x=>x.className===cls),all=cls=>descendants(section).filter(x=>x.className===cls),click=x=>x.dispatchEvent({type:'click'}),change=x=>x.dispatchEvent({type:'change'});
 return {section,doc,calendar,calendarToday,find,all,click,change,voices:v=>voices=v,playing:v=>playing=v,stats:()=>({count,cancels}),tick:()=>ticks.forEach(f=>f()),changeLang:l=>{doc.documentElement.lang=l;observers.forEach(f=>f());},end:()=>{const u=current;win.speechSynthesis.speaking=false;current=null;u?.onend?.();}};
}
let p=setup();assert.equal(p.stats().count,0,'must not autoplay');
assert.equal(p.find('lm-script').textContent,data.episodes[0].ar[1]);
assert.equal(p.all('lm-entry').length,14);
const listen=p.find('lm-listen'),stop=p.find('lm-actions').children[1];
p.click(listen);assert.equal(p.stats().count,0,'missing voice must not fall through to wrong language');assert(p.find('lm-status').textContent.includes('لا يتوفر'));
p.voices([{lang:'ar-SA'}]);p.playing(true);p.click(listen);assert.equal(p.stats().count,0,'radio playing must block reading');
p.playing(false);p.click(listen);assert.equal(p.stats().count,1);assert(listen.disabled&&!stop.disabled);
p.playing(true);p.tick();assert.equal(p.stats().cancels,1,'radio start must stop speech');assert(!listen.disabled&&stop.disabled);
p.playing(false);p.click(listen);p.end();assert(!listen.disabled);assert(p.find('lm-status').textContent.includes('انتهت'));
p.click(listen);p.click(stop);assert.equal(p.stats().cancels,2);
const selects=descendants(p.section).filter(x=>x.tagName==='select'),langSelect=selects[0],filterSelect=selects[1];
langSelect.value='nl';p.change(langSelect);assert.equal(p.find('lm-script').lang,'nl');assert.equal(p.find('lm-script').textContent,data.episodes[0].nl[1]);
filterSelect.value='science';p.change(filterSelect);assert.equal(p.all('lm-entry').length,2);p.click(p.all('lm-entry')[1]);assert.equal(p.find('lm-script').textContent,data.episodes.find(e=>e.id==='map-scale').nl[1]);
p.calendar.value='2026-12-21';p.change(p.calendar);assert.equal(p.find('lm-script').textContent,data.episodes[1].nl[1]);
const date=descendants(p.section).find(x=>x.type==='date');date.value='2026-12-22';p.change(date);assert.equal(p.calendar.value,'2026-12-22');assert.equal(p.find('lm-script').textContent,data.episodes[2].nl[1]);
p.changeLang('he');assert.equal(p.find('lm-head').children[0].children[0].textContent,'דקות של אור');assert.equal(p.find('lm-script').lang,'nl');
const langs=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];const titles=new Set();
for(const l of langs){const x=setup(l);const nodes=descendants(x.section);for(const n of nodes){assert.notEqual(n.textContent,'undefined');}titles.add(x.find('lm-head').children[0].children[0].textContent);assert(x.find('lm-note').textContent.length>10);assert.equal(x.find('lm-script').lang,data.languages.includes(l)?l:'en');assert.equal(x.stats().count,0);}
assert.equal(titles.size,17); // Spanish and Portuguese share the same translated title.
const direct=setup('en','?episode=clay-tablets');assert.equal(direct.find('lm-script').textContent,data.episodes.find(e=>e.id==='clay-tablets').en[1]);
console.log('PASS: 14 episodes, 7 series, 42 scripts, 18 interface locales, 365-day/DST cycle, calendar sync, archive/filter, explicit language, safe audio guards and no autoplay.');
