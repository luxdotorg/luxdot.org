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
assert(engine.includes("window.LuxLang?.nav?.[l]?.[a.dataset.biKey]"));
assert(engine.includes("(!visible(e)&&!e.matches('.lux-main-nav>a[data-bi-key]'))"));
assert(shell.includes('luxdot-bilingual-v41840.css?v=bi3'));
console.log('BI navigation: single-row desktop, compact mobile menu, registry labels and style revisions verified.');
