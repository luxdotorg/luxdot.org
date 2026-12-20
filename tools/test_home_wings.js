/* Run with node tools/test_home_wings.js from the repository root. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('home.html','utf8'),js=fs.readFileSync('luxdot-home-wings.js','utf8');
const langCodes=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
const sections=['identity','knowledge','products','labs','galaxies','human'];
const allSections=[...html.matchAll(/<section class="lx-home-wing lx-wing-([^"]+)"/g)].map(x=>x[1]);
assert.deepEqual(allSections,sections);
const labels=[...html.matchAll(/data-lx-home-label="([^"]+)"/g)].map(x=>x[1]);
const cards=[...html.matchAll(/data-lx-home-link="([^"]+)"/g)].map(x=>x[1]);
assert.equal(cards.length,38);
assert.equal(new Set(cards).size,cards.length,'No duplicate destinations');
for(const href of ['what-is-luxdot.html','luxdot-philosophy.html','luxdot-method.html','luxdot-charter.html','nabd.html','radio.html','media.html','tv.html','library.html','research.html','faith.html','nusantara.html','memory.html','praxis.html','values.html','audiovisual.html','projects.html','knowledge-graph.html','humanity.html','media-center.html','kids-galaxy.html','pet-galaxy.html'])assert(cards.includes(href),href);
assert.match(html,/<div class="lx-wing-grid lx-grid-galaxies"><a id="luxdotKidsGalaxyCard"[\s\S]*?<\/a>\s*<a id="luxdotPetGalaxyCard"/);
assert.equal((html.match(/id="luxdotKidsGalaxyCard"/g)||[]).length,1);
assert.equal((html.match(/id="luxdotPetGalaxyCard"/g)||[]).length,1);
const oldPaths=cards.filter(x=>!fs.existsSync(x));if(fs.existsSync('VERSION'))assert.deepEqual(oldPaths,[],'All destination files exist');
for(const lang of langCodes){
 const nodes=labels.map(k=>({dataset:{lxHomeLabel:k},textContent:'',lang:''}));
 const anchors=cards.map(path=>({dataset:{lxHomeLink:path},href:path}));
 const root={dataset:{},querySelectorAll:s=>s==='[data-lx-home-label]'?nodes:anchors};
 let handlers={};
 const document={readyState:'complete',documentElement:{lang},getElementById:id=>id==='lx-home-map'?root:null,addEventListener:(name,fn)=>handlers[name]=fn};
 const window={LuxLang:{get:()=>lang},addEventListener:()=>{}};
 vm.runInNewContext(js,{document,window,location:{href:'https://luxdot.org/home.html?lang='+lang,search:'?lang='+lang},URL,URLSearchParams});
 assert.equal(root.lang,lang);assert.equal(root.dir,['ar','he','fa'].includes(lang)?'rtl':'ltr');
 for(const n of nodes){assert(n.textContent.trim(),lang+' '+n.dataset.lxHomeLabel);assert.equal(n.lang,lang);assert.equal(n.dataset.luxLocalized,lang);}
 for(const a of anchors)assert(a.href.endsWith('?lang='+lang),a.href);
 // Confirm in-page language changes also relabel and reroute all cards.
 handlers.luxlang({detail:{lang:'nl'}});assert.equal(root.lang,'nl');assert.equal(root.dir,'ltr');assert(anchors.every(a=>a.href.endsWith('?lang=nl')));
 if(!['ar','fa'].includes(lang))assert(nodes.every(n=>!/\p{Script=Arabic}/u.test(n.textContent)),'No Arabic fallback in '+lang);
}
console.log('PASS: six sections; 38 unique links; galaxies adjacent; 18 native UI languages; language-switch routing.');

