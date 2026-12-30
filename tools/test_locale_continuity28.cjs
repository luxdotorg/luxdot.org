'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),langs='ar en nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const core=read('language-core.js');
function langContext(l){
 const loc=new URL('https://test.invalid/transformers/example.html?lang='+l),listeners={},win={},store=new Map();
 const document={readyState:'loading',currentScript:{src:'https://test.invalid/language-core.js'},documentElement:{dataset:{}},body:null,getElementById:()=>true,addEventListener(k,f){listeners[k]=f}};
 const ctx={window:win,document,URL,URLSearchParams,location:loc,navigator:{languages:['en']},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},CustomEvent:function(){}};
 vm.runInNewContext(core,ctx);return{R:win.LuxLang,listeners,loc};
}
for(const l of langs){
 const {R,listeners,loc}=langContext(l);assert.equal(R.get(),l);
 for(const [src,expected] of [
  ['../research.html?filter=source#chapter','/research.html?filter=source&lang='+l+'#chapter'],
  ['/ruqayya-green-journey/?x=1#map','/ruqayya-green-journey/?x=1&lang='+l+'#map'],
  ['/library?lang=ar','/library?lang='+l],
  ['/projects.html','/projects.html?lang='+l],
  ['#section',null],['/data/record',null],['/assets/map.png',null],['/report.pdf',null],['https://external.test/home.html',null],['mailto:a@b.test',null]
 ])assert.equal(R.routeHref(src,l),expected,l+' '+src);
 for(const event of ['click','auxclick']){
  let raw='../library.html#books';const a={hasAttribute:()=>false,getAttribute:()=>raw,setAttribute:(_,v)=>raw=v};listeners[event]({target:{closest:()=>a}});assert.equal(raw,'/library.html?lang='+l+'#books');
 }
 let raw='../library.html?lang=en';const a={hasAttribute:k=>k==='data-lux-keep-lang',getAttribute:()=>raw,setAttribute:(_,v)=>raw=v};listeners.click({target:{closest:()=>a}});assert.equal(raw,'../library.html?lang=en');
}
assert.ok(core.includes('carryInserted(m.addedNodes)')&&core.includes("attributeFilter:['href']"));
const inv=JSON.parse(read('data/i18n-coverage.json')),profiles=[];
for(const [file,x] of Object.entries(inv)){
 const s=read(file);if(/<script[^>]+src=["'][^"']*site-shell\.js[?"]/i.test(s))assert.ok(x.signals.core,'missing registry '+file);
 if(x.interfaceLanguages){assert.deepEqual(x.interfaceLanguages,langs);assert.ok(x.native.length<18,'interface is not full translation '+file);assert.ok(s.includes('data-lux-profile28')&&s.includes('luxdot-transformer-locales28.js?v=28'));profiles.push(file)}
}
assert.equal(profiles.length,242);
const doc={readyState:'loading',addEventListener(){}},win={};vm.runInNewContext(read('luxdot-transformer-locales28.js'),{document:doc,window:win});
const {packs,categories}=win.LuxTransformerLocales28;assert.deepEqual(Object.keys(packs),langs);assert.equal(categories.size,16);
for(const l of langs){assert.equal(Object.keys(packs[l]).length,36);for(const v of Object.values(packs[l]))assert.ok(v.trim())}
assert.ok(read('content-language-core.js').includes("luxTranslationCoverage='interface-only'"));
for(const alias of ['chaam-werbeek-our-lady-of-the-snows.html','sacred-25km-atlas.html']){
 const h=read(alias);assert.ok(h.includes('next.search=location.search'));assert.ok(h.includes('location.replace(next.href)'));assert.ok(!/http-equiv=["']refresh/i.test(h));}
assert.ok(read('chaam-werbeek-our-lady-of-the-snows.html').includes("next.hash='snows'"));
// Actual shell routing code with in-memory frame/history, no live external interaction.
function shellCase(){
 const listeners={},historyCalls=[],state=new Map(),frameLoc={href:'about:blank',replace(url){this.href=new URL(url,'https://test.invalid').href}},frameEvents={};
 const frame={contentWindow:{location:frameLoc},contentDocument:{title:'Example',documentElement:{dataset:{}}},addEventListener(k,f){frameEvents[k]=f},get src(){return new URL(frameLoc.href).pathname+new URL(frameLoc.href).search+new URL(frameLoc.href).hash},set src(v){frameLoc.replace(v)}};
 const location=new URL('https://test.invalid/player-shell.html?page='+encodeURIComponent('transformers/example.html?lang=fa#context'));location.replace=x=>historyCalls.push(['direct',x]);
 const document={getElementById:()=>frame,documentElement:{},title:''},history={replaceState:(state,title,url)=>historyCalls.push(['replace',url,state]),pushState:(state,title,url)=>historyCalls.push(['push',url,state])};
 const localStorage={getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)};
 const body=read('player-shell.html').match(/<script>\s*([\s\S]*?)<\/script>/)[1],ctx={document,location,history,localStorage,URL,URLSearchParams,navigator:{languages:['en']},addEventListener:(k,f)=>listeners[k]=f};ctx.window=ctx;
 vm.runInNewContext(body,ctx);
 assert.equal(frame.src,'/transformers/example.html?lang=fa&luxembed=1#context');assert.equal(historyCalls[0][1],'/transformers/example.html?lang=fa#context');frameEvents.load();
 function send(url,origin=location.origin,source=frame.contentWindow,type='luxdot:navigate'){listeners.message({origin,source,data:{type,url}})}
 frameLoc.replace('/transformers/example.html?lang=zh&luxembed=1#context');send('transformers/example.html?lang=zh#context');assert.equal(historyCalls.at(-1)[1],'/transformers/example.html?lang=zh#context');
 send('other.html#notes',location.origin,frame.contentWindow,'luxdot:request-navigation');assert.equal(historyCalls.at(-1)[0],'push');assert.equal(historyCalls.at(-1)[1],'/other.html?lang=zh#notes');assert.equal(document.documentElement.lang,'zh');frameEvents.load();
 send('evil.html','https://external.test');assert.equal(historyCalls.at(-1)[1],'/other.html?lang=zh#notes');
 listeners.popstate({state:{luxdotShell:true,page:'transformers/example.html?lang=fa#context'}});assert.equal(frame.src,'/transformers/example.html?lang=fa&luxembed=1#context');frameEvents.load();
 send('home.html?lang=fa',location.origin,frame.contentWindow,'luxdot:request-navigation');assert.equal(historyCalls.at(-1)[0],'push');assert.equal(frame.src,'/home.html?lang=fa&luxembed=1');frameEvents.load();
 send('corrections.html?lang=fa',location.origin,frame.contentWindow,'luxdot:request-navigation');assert.deepEqual(historyCalls.at(-1).slice(0,2),['direct','/corrections.html?lang=fa']);
}
shellCase();
const hw={};vm.runInNewContext(read('luxdot-home-locales28.js'),{window:hw,document:{dispatchEvent(){}},CustomEvent:function(){}});
const hp=hw.LuxDotHomeLocales28.packs;assert.deepEqual(Object.keys(hp),langs);
const labels=[...read('home.html').matchAll(/data-lx2-label="([^"]+)"/g)].map(m=>JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&'))[1]);
assert.equal(labels.length,23);
for(const l of langs){assert.equal(Object.keys(hp[l]).length,36);for(const k of labels)assert.ok(hp[l][k],l+' '+k)}
assert.deepEqual(inv['home.html'].native,langs);
console.log('LX28: all 18 link languages, nested and dynamic routes, fixed aliases, history/iframe language state, protected links, 242 profiles × 36 local strings and honest interface-only coverage passed.');
