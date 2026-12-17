(()=>{'use strict';const locales=['ar','en','nl'];const qs=(el,s)=>el.querySelector(s),all=(el,s)=>Array.from(el.querySelectorAll(s));const locale=()=>{try{const l=new URLSearchParams(location.search).get('lang')||localStorage.getItem('luxdot.lang')||document.documentElement.lang;return locales.includes(l)?l:'en'}catch(_){return 'ar'}};let controls=[];
function make(root){
 const l=root.dataset.locale,themes=all(root,'[data-theme]'),filters=all(root,'[data-filter]'),links=all(root,'[data-theme-link]'),cells=all(root,'[data-cell]'),rows=all(root,'[data-row]'),count=qs(root,'[data-count]'),prefix=count.textContent.split(':')[0];let active=themes[0].dataset.theme;let selected=new Set(filters.map(b=>b.dataset.filter));
 const themeById=id=>themes.find(s=>s.dataset.theme===id);const allSelected=()=>new Set(filters.map(b=>b.dataset.filter));
 const hash=()=>location.hash.slice(1).replace(/^(ar|en|nl)-/,'');const writeHash=id=>{try{history.replaceState(history.state,'','#'+l+'-'+id)}catch(_){}};
 function render(){
  const target=themeById(active);if(!target)return;
  themes.forEach(t=>t.hidden=t!==target);const records=all(target,'[data-record]');records.forEach(r=>r.hidden=!selected.has(r.dataset.tradition));const visible=records.filter(r=>!r.hidden).length;
  qs(target,'[data-empty]').hidden=visible!==0;count.textContent=prefix+': \u2066'+visible+' / '+records.length+'\u2069';
  filters.forEach(b=>b.setAttribute('aria-pressed',String(selected.has(b.dataset.filter))));
  links.forEach(a=>{if(a.dataset.themeLink===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  cells.forEach(a=>{if(a.dataset.forTheme===active&&selected.size===1&&selected.has(a.dataset.forTradition))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  rows.forEach(r=>r.classList.toggle('is-current',r.dataset.row===active));
 }
 function focus(id){const target=themeById(id)||qs(root,'[data-record="'+id+'"]');if(!target||target.hidden)return;qs(target,'h2,h3')?.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'})}
 function showTheme(id,focusIt=false){if(!themeById(id))return;active=id;selected=allSelected();render();if(focusIt){writeHash(id);focus(id)}}
 function showRecord(id,focusIt=false){const a=cells.find(x=>x.dataset.cell===id);if(!a)return;active=a.dataset.forTheme;selected=new Set([a.dataset.forTradition]);render();if(focusIt){writeHash(id);focus(id)}}
 const normal=e=>!(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0);
 links.forEach(a=>a.addEventListener('click',e=>{if(!normal(e))return;e.preventDefault();showTheme(a.dataset.themeLink,true)}));
 cells.forEach(a=>a.addEventListener('click',e=>{if(!normal(e))return;e.preventDefault();showRecord(a.dataset.cell,true)}));
 filters.forEach(b=>b.addEventListener('click',()=>{let id=b.dataset.filter;if(selected.has(id))selected.delete(id);else selected.add(id);render();writeHash(active)}));
 qs(root,'[data-reset]').addEventListener('click',()=>{selected=allSelected();render();writeHash(active)});
 qs(root,'[data-cg-controls]').hidden=false;
 function sync(){let h=hash();if(themeById(h))showTheme(h);else if(cells.some(x=>x.dataset.cell===h))showRecord(h);else render()}
 sync();return{sync};
}
function activate(){let l=locale();document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';all(document,'[data-cg]').forEach(r=>r.hidden=r.dataset.locale!==l);controls.forEach(c=>c.sync())}
function start(){controls=all(document,'[data-cg]').map(make);activate()}
document.addEventListener('luxlang',activate);window.addEventListener('hashchange',()=>controls.forEach(c=>c.sync()));if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();