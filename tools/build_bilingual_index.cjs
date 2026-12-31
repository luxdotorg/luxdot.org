'use strict';
// Build the index only from authored locale dictionaries and HTML translation pairs.
const fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const langs='ar nl de fr es tr uk pl he fa hi id zh pt sw ku jv'.split(' ');
const maps=Object.fromEntries(langs.map(l=>[l,new Map()]));
const norm=s=>typeof s==='string'?s.normalize('NFC').replace(/\s+/gu,' ').trim():'';
function add(l,a,b){a=norm(a);b=norm(b);if(!maps[l]||a.length<2||!b||a===b||a.length>4000||b.length>4000||!/[\p{L}]/u.test(a)||!/[\p{L}]/u.test(b))return;const m=maps[l],p=m.get(a);if(!p)m.set(a,new Set([b]));else p.add(b)}
function pair(l,a,b){if(typeof a==='string'&&typeof b==='string'){add(l,a,b);const x=a.split('|'),y=b.split('|');if(x.length===y.length&&x.length>1)x.forEach((v,i)=>add(l,v,y[i]));return}if(!a||!b||typeof a!=='object'||typeof b!=='object')return;if(Array.isArray(a)&&Array.isArray(b)&&a.length!==b.length)return;for(const k of Object.keys(b))if(Object.hasOwn(a,k))pair(l,a[k],b[k])}
const seen=new WeakSet();function walk(o,depth=0){if(!o||typeof o!=='object'||seen.has(o)||depth>12)return;seen.add(o);if(Object.hasOwn(o,'en'))for(const l of langs)if(Object.hasOwn(o,l))pair(l,o[l],o.en);for(const v of Object.values(o))walk(v,depth+1)}
for(const f of fs.readdirSync('.').filter(f=>/locales?\d*\.js$/.test(f)||f==='language-core.js')){
 const win={},doc={readyState:'loading',currentScript:{src:'https://test.invalid/'+f},documentElement:{dataset:{}},body:null,getElementById:()=>true,addEventListener(){},dispatchEvent(){},querySelector(){return null},querySelectorAll(){return []}};
 const ctx={window:win,document:doc,URL,URLSearchParams,location:new URL('https://test.invalid/home.html?lang=ar'),navigator:{languages:['en']},localStorage:{getItem:()=>null,setItem(){}},CustomEvent:function(){},setTimeout(){},setInterval(){},console:{log(){},warn(){},error(){}}};
 try{vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx,{timeout:1500})}catch(e){console.warn(f,e.message)}
 walk(win);for(const k of Object.keys(ctx))if(/^LX_/.test(k))walk(ctx[k]);
}
const rows=JSON.parse(cp.execFileSync('python',['tools/extract_bilingual_html.py'],{encoding:'utf8',maxBuffer:40*1024*1024}));for(const [l,a,b] of rows)add(l,a,b);
fs.mkdirSync('data/bilingual',{recursive:true});let total=0;for(const l of langs){const entries=[...maps[l]].filter(([,s])=>s.size===1).map(([a,s])=>[a,[...s][0]]).sort((a,b)=>a[0].localeCompare(b[0],'en'));fs.writeFileSync('data/bilingual/'+l+'.json',JSON.stringify(Object.fromEntries(entries))+'\n');total+=entries.length;console.log(l,entries.length,'unambiguous pairs')};console.log('Total',total);
