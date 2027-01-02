'use strict';
// Static regression guards for the responsive header contract.
const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync('luxdot-bilingual-v41840.css','utf8');
const symbols=fs.readFileSync('luxdot-symbol-ui.js','utf8');
const engine=fs.readFileSync('luxdot-bilingual-v41840.js','utf8');
const shell=fs.readFileSync('site-shell.js','utf8');
assert(!css.includes('@media(max-width:1300px)'));
assert(css.includes('@media(min-width:1000px)'));
assert(css.includes('@media(max-width:999px)'));
assert(css.includes('flex-direction:row!important;flex-wrap:nowrap!important'));
assert(css.includes('white-space:normal!important;overflow-wrap:anywhere!important'));
assert(css.includes('.lux-main-nav.open'));
assert(symbols.includes("document.documentElement.hasAttribute('data-lux-bilingual')&&window.innerWidth>=1000"));
assert(symbols.includes("if(a.matches('.lux-main-nav>a[data-bi-key]'))return"));
// Advanced research controls must retain their localized feature titles, not a generic graph label.
for(const selector of ['[data-lx34-lens]','.lx35-entry','[data-lx36-evidence]','[data-lx37-review]','[data-lx38-compare]','[data-lx39-argument]','[data-lx40-gap]','[data-lx41-enrich]','[data-lx42-link]']) assert(symbols.includes(selector));
const vm=require('node:vm');
for(const [file,global] of [
 ['living-graph35-entry.js','LuxDotIntel35Locales'],
 ['living-graph36-entry.js','LuxDotEvidence36Locales'],
 ['review-lifecycle37-entry.js','LuxDotReview37Locales'],
 ['comparison38-entry.js','LuxDotComparison38Locales'],
 ['argument39-entry.js','LuxDotArgument39Locales'],
 ['gap40-entry.js','LuxDotGap40Locales'],
 ['enrichment41-entry.js','LuxDotEnrichment41Locales'],
 ['local-atlas42-ui.js','LuxDotLocalAtlas42Locales']
]){
 const code=fs.readFileSync(file,'utf8');
 const name=/L=window\.(\w+)/.exec(code)[1];
 for(const lang of ['fa','zh','nl','en']){
  const a={dataset:{},setAttribute(k,v){this[k]=v}};
  const window={[name]:{languages:['fa','zh','nl','en'],lookup:(l,k)=>l+':'+k}};
  const document={documentElement:{lang:'ar'},querySelectorAll:()=>[a],getElementById:()=>null};
  vm.runInNewContext(code,{window,document,URL,URLSearchParams,location:{search:'?lang='+lang,origin:'https://luxdot.org'}});
  assert.equal(a.textContent,lang+':title',file);
  assert.equal(a.dataset.luxBiEnglish,'en:title',file);
  assert.equal(a.translate,'no',file);assert.equal(a.dir,lang==='fa'?'rtl':'ltr',file);
  assert.equal(new URL(a.href,'https://luxdot.org').searchParams.get('lang'),lang,file);
 }
}
assert(engine.includes("window.LuxLang?.nav?.[l]?.[a.dataset.biKey]"));
assert(engine.includes("(!visible(e)&&!e.matches('.lux-main-nav>a[data-bi-key]'))"));
assert(shell.includes('luxdot-bilingual-v41840.css?v=bi3'));
console.log('BI navigation: single-row desktop, compact mobile menu, registry labels and style revisions verified.');
