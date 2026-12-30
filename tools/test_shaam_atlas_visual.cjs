const assert=require('node:assert/strict'),fs=require('fs'),C=require('../shaam-atlas-visual-core.js'),L=require('../shaam-atlas-visual-locales.js');
global.window={};require('../shaam-breda.js');require('../data/care-points.js');
const D=window.LuxShaamData,P=window.CARE_POINTS;
assert.equal(D.nodes.length,25);assert.equal(D.cross.length,8);assert.equal(D.events.length,8);
for(const mode of ['all','doc','hyp'])for(const rtl of [false,true])for(const open of [new Set(),new Set(D.nodes.map(n=>n.id))]){
 const t=C.tree(D.nodes,mode,open,rtl);assert.equal(t.edges.length,t.nodes.length-1);assert(t.nodes.every(n=>n.x>=0&&n.y>=0&&n.x+C.W<=t.width&&n.y+C.H<=t.height));for(const a of t.nodes)for(const b of t.nodes)if(a!==b)assert(a.x+C.W<=b.x||b.x+C.W<=a.x||a.y+C.H<=b.y||b.y+C.H<=a.y);if(mode==='doc')assert(t.nodes.every(n=>n.s==='verified'||n.context));if(mode==='hyp')assert(t.nodes.every(n=>['hypothesis','open','pruned'].includes(n.s)||n.context));
}
assert.equal(C.tree(D.nodes,'all',new Set(D.nodes.map(n=>n.id))).nodes.length,25);assert.equal(C.tree(D.nodes).nodes.length,8);
const pins=P.filter(C.canPin);assert.equal(pins.length,4);assert(P.filter(x=>!C.canPin(x)).every(p=>C.distance(p)===null));assert(pins.every(p=>Number.isFinite(C.distance(p))));assert.equal(C.filterCare(P,'elder','Chaam').every(p=>p.group==='elder'&&p.town==='Chaam'),true);
for(const z of [9,11,16]){const a=C.mercator(51.506,4.862,z),b=C.unproject(...a,z);assert(Math.abs(b[0]-51.506)<1e-8&&Math.abs(b[1]-4.862)<1e-8)}
const model=require('../local-atlas42-core.js').build(JSON.parse(fs.readFileSync('data/local-atlas42.json')),JSON.parse(fs.readFileSync('data/research-quality.json')));assert(model);
const list=C.timeline(D.events,model);assert.equal(list.length,18);assert.equal(list.filter(e=>!e.legacy).length,10);assert(list.every((e,i)=>!i||e.year>=list[i-1].year));assert.equal(Object.keys(L.packs).length,18);assert(Object.values(L.packs).every(p=>L.keys.every(k=>p[k])));
console.log('LX42b: 25 unchanged nodes; 8 prior cross-links, collision-free layouts, filters retain ancestors, 4 safe public pins from 76 care records, geographic projection round trip, 18 timeline entries, 18 interface locales.');
