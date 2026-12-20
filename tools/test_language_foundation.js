'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const core=read('language-core.js');
const all=['ar','en','nl','de','fr','es','tr','uk','pl','he','fa','hi','id','zh','pt','sw','ku','jv'];
function loadLang(lang){
  const window={},document={readyState:'loading',currentScript:{src:'https://test.invalid/language-core.js'},documentElement:{dataset:{}},body:null,getElementById:()=>true,addEventListener(){}};
  const store=new Map(),localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
  const location=new URL('https://test.invalid/projects?lang='+lang);
  const c={window,document,localStorage,location,URL,URLSearchParams,navigator:{languages:['en']},CustomEvent:function(){}};
  vm.runInNewContext(core,c);
  return window.LuxLang;
}
for(const lang of all){
  const r=loadLang(lang);
  assert.equal(r.get(),lang);
  assert.equal(r.supported.length,18);
  assert.equal(r.dir[lang],['ar','he','fa'].includes(lang)?'rtl':'ltr');
  assert.ok(r.names[lang]);
  assert.ok(r.tier[lang]);
  for(const key of ['home','library','faith','memory','research','media','projects','hypotheses','calendar','help','inquiry','search','pulse','radio','tv'])
    assert.ok(r.nav[lang][key],lang+' missing '+key);
}
const content=read('content-language-core.js');
const lookup=vm.runInNewContext('('+content.match(/function lookup\([^\n]+/)[0]+')',{location:{pathname:'/'}});
const data={'home.html':{native:['ar']},'research/a.html':{native:['en']},'other/index.html':{native:['nl']},'index.html':{native:['ar','en']}};
assert.equal(lookup(data,'/home').native[0],'ar');
assert.equal(lookup(data,'/research/a').native[0],'en');
assert.equal(lookup(data,'/other/').native[0],'nl');
assert.equal(lookup(data,'/').native[0],'ar');
assert.equal(Object.keys(lookup(data,'/different/a')).length,0);
const cov=JSON.parse(read('data/i18n-coverage.json'));
assert.ok(Object.keys(cov).length>=599);
for(const [p,entry] of Object.entries(cov)){assert.ok(Array.isArray(entry.native),p);assert.ok(entry.signals,p);assert.ok(entry.review,p)}
for(const f of ['NotoKufiArabic-Regular.ttf','NotoKufiArabic-Bold.ttf']){const b=fs.readFileSync(path.join(root,'assets/fonts',f));assert.equal(b.readUInt32BE(0),0x00010000);assert.ok(b.length>10000)}
assert.match(read('assets/fonts/NotoKufiArabic-LICENSE.txt'),/SIL Open Font License/);
assert.match(read('luxdot-language-foundation.css'),/LuxDot Kufi/);
assert.match(read('luxdot-language-foundation.css'),/@layer lx-language-fonts/);
console.log('LX-QA-LANG-001: 18 locale registries, 5 route lookups, '+Object.keys(cov).length+' inventory records and local font files passed.');
