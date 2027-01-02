(function(){
const L=window.LuxDotArgument39Locales;if(!L)return;const q=new URLSearchParams(location.search),requested=q.get('lang')||window.LuxLang?.get?.()||document.documentElement.lang,l=L.languages.includes(requested)?requested:'en';
for(const a of document.querySelectorAll('[data-lx39-argument]')){a.textContent=L.lookup(l,'title');a.lang=l;a.dir=['ar','he','fa'].includes(l)?'rtl':'ltr';a.dataset.luxLocalized=l;a.dataset.luxBiEnglish=L.lookup('en','title');a.setAttribute('translate','no');const u=new URL('/knowledge-graph.html',location.origin);u.searchParams.set('argument','1');u.searchParams.set('lang',l);if(a.dataset.record)u.searchParams.set('argRecord',a.dataset.record);u.hash='lx39';a.href=u.pathname+u.search+u.hash}
})();
