'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const shell=fs.readFileSync('player-shell.html','utf8'),bridge=fs.readFileSync('luxdot-shell-bridge.js','utf8').split('/* SLS v0.2')[0],radio=fs.readFileSync('luxdot-radio.js','utf8');
const root='https://test.invalid';
function bridgeCase(page,framed=false,playing=false){
 const messages=[],events={},loc=new URL(page,root),redirects=[],doc={readyState:'loading'};
 loc.replace=u=>redirects.push(u);const history={state:null,replaceState(){},pushState(){}};
 const ctx={URL,URLSearchParams,document:doc,location:loc,history,queueMicrotask:f=>f(),addEventListener:(k,f)=>events[k]=f};ctx.window=ctx;ctx.self=ctx;
 const parent={LuxDotShell:{isHostFor:()=>true,listening:()=>playing},postMessage:(data,origin)=>messages.push({data,origin}),location:{replace:u=>redirects.push(u)}};ctx.top=framed?parent:ctx;ctx.parent=parent;
 vm.runInNewContext(bridge,ctx);
 return{messages,events,redirects,ctx,click(href,attrs={},mods={}){const a={href:new URL(href,loc.href).href,attrs:{...attrs},hasAttribute:k=>k in attrs,getAttribute:k=>attrs[k],target:attrs.target||'',rel:''};let prevented=false;events.click?.({button:0,target:{closest:()=>a},preventDefault(){prevented=true},...mods});return{a,prevented}}};
}
for(const page of ['/index.html','/home.html','/radio.html','/library.html','/research.html','/projects.html','/knowledge-explorer.html','/shaam-breda.html','/luxdot-hypotheses.html']){const c=bridgeCase(page+'?lang=ar#test');assert.equal(c.redirects.length,1);assert(c.redirects[0].startsWith('/player-shell.html?page='));assert.equal(decodeURIComponent(c.redirects[0].split('page=')[1]),page.slice(1)+'?lang=ar#test')}
for(const page of ['/witness-vault.html','/radio-studio.html','/harm-dashboard.html','/removing-harm-way.html','/report-verify.html','/memory-submit.html','/corrections.html'])assert.deepEqual(bridgeCase(page).redirects,[]);
assert.deepEqual(bridgeCase('/radio.html?lxreport=1').redirects,[]);
const c=bridgeCase('/radio.html?lang=ar&luxembed=1',true,true);
assert.equal(c.redirects.length,0);c.events.DOMContentLoaded();assert.equal(c.messages[0].data.url,'radio.html?lang=ar');
const v=c.click('/library.html?lang=ar#books');assert(v.prevented);assert.equal(c.messages.at(-1).data.type,'luxdot:request-navigation');assert.equal(c.messages.at(-1).data.url,'/library.html?lang=ar#books');assert.equal(c.messages.at(-1).origin,root);
const secured=c.click('/witness-vault.html?lang=ar');assert(!secured.prevented);assert.equal(secured.a.target,'_blank');assert.equal(secured.a.rel,'noopener noreferrer');
const silent=bridgeCase('/radio.html?lang=ar&luxembed=1',true,false);assert.equal(silent.click('/report-verify.html').a.target,'_top');
assert(!c.click('/assets/test.pdf',{download:''}).prevented);assert(!c.click('/library.html',{target:'_blank'}).prevented);assert(!c.click('/library.html',{}, {ctrlKey:true}).prevented);assert(!c.click('https://external.test/example.html').prevented);assert(!c.click('#section').prevented);
let created=0,played=0;class Audio{constructor(){created++;this.paused=true;this.currentTime=0}removeAttribute(){}addEventListener(){}play(){played++;this.paused=false;return Promise.resolve()}}const storage={getItem:()=>null,setItem(){}};
function radioCase(framed){const doc={currentScript:{src:root+'/luxdot-radio.js'},readyState:'loading',addEventListener(){}};const ctx={URL,URLSearchParams,Intl,Date,Audio,document:doc,location:{href:root+'/radio.html',search:''},sessionStorage:storage,localStorage:storage,addEventListener(){},setTimeout(){},clearTimeout(){}};ctx.window=ctx;ctx.self=ctx;ctx.top=framed?{}:ctx;vm.runInNewContext(radio,ctx);return ctx}
assert(!radioCase(true).LuxDotRadio);assert.equal(created,0);const parent=radioCase(false);assert(parent.LuxDotRadio);assert.equal(created,1);assert.equal(played,0);assert.equal(parent.LuxDotRadio.live().listening,false);assert(!radioCase(true).LuxDotRadio);assert.equal(created,1);
assert(shell.includes('frame.contentWindow.location.replace(embedded(next))'));assert(shell.includes('window.LuxDotShell={navigate'));assert(shell.includes('e.source!==frame.contentWindow'));assert(shell.includes('window.LuxDotRadio?.refreshDock?.()'));assert(radio.includes("audio.id='luxdot-radio-audio'"));assert(radio.includes("window.LuxDotShell.navigate(e.currentTarget.href)"));assert(radio.includes("d.classList.toggle('lrd-listening',userOn)"));
console.log('Radio continuity: canonical public entry, native/legacy in one frame, trusted internal navigation, no second engine, no autoplay, new-tab standalone boundaries, protected/modified links and persistent dock.');
