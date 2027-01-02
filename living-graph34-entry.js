/* LX34: keep exact collection/domain scope, selected language and legacy navigation. */
(function(){
'use strict';
const L=window.LuxDotLenses34Locales;if(!L)return;
const lang=new URLSearchParams(location.search).get('lang')||window.LuxLang?.get?.()||document.documentElement.lang||'en',locale=L.languages.includes(lang)?lang:'en',dir=['ar','he','fa'].includes(locale)?'rtl':'ltr';
for(const a of document.querySelectorAll('a[data-lx34-lens]')){
 const u=new URL('/knowledge-graph.html',location.origin),ds=a.dataset;u.searchParams.set('lang',locale);u.searchParams.set('lens',ds.lx34Lens);
 for(const k of ['cluster','domain','collection','focus']){const v=ds['lx34'+k.charAt(0).toUpperCase()+k.slice(1)];if(v)u.searchParams.set(k,v)}
 a.href=u.pathname+u.search;if(!a.querySelector('[data-lux-content-key]')){a.textContent=L.lookup(locale,ds.lx34Label||ds.lx34Lens);a.dataset.luxBiEnglish=L.lookup('en',ds.lx34Label||ds.lx34Lens)}a.lang=locale;a.dir=dir;a.setAttribute('translate','no');a.dataset.luxLocalized=locale;
}
const nav=document.querySelector('[data-lx34-main]');if(nav){nav.setAttribute('aria-label',L.lookup(locale,'lenses'));nav.lang=locale;nav.dir=dir;nav.dataset.luxLocalized=locale}
const archive=document.getElementById('lx34-archive');if(archive){const summary=archive.querySelector('summary');summary.textContent=L.lookup(locale,'archive');summary.lang=locale;summary.dir=dir;summary.dataset.luxLocalized=locale;summary.setAttribute('translate','no');
 const p=new URLSearchParams(location.search);
 // Bookmarked legacy view URLs retain their original scope; new entries use the shared engine.
 if(p.has('view')||p.get('legacy')==='1')archive.open=true;
 archive.addEventListener('toggle',()=>{if(archive.open)window.dispatchEvent(new Event('resize'))});
}
})();
