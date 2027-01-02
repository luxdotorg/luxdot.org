(function(){
const L=window.LuxDotLifecycle37Locales;if(!L)return;const q=new URLSearchParams(location.search),requested=q.get('lang')||window.LuxLang?.get?.()||document.documentElement.lang,l=L.languages.includes(requested)?requested:'en';
for(const a of document.querySelectorAll('[data-lx37-review]')){a.textContent=L.lookup(l,'title');a.lang=l;a.dir=['ar','he','fa'].includes(l)?'rtl':'ltr';a.dataset.luxLocalized=l;a.dataset.luxBiEnglish=L.lookup('en','title');a.setAttribute('translate','no');a.href='/institutional-memory.html?review=1&lang='+encodeURIComponent(l)+'#lx37'}
})();
