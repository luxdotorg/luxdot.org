/* LX-UI-UNIFIED-001: connect self-contained modules to the one LuxDot header.
   Legacy controls remain in the DOM for their existing native JS; users see
   only the site-wide language selector. The native page keeps explicit locale
   coverage and no automatic translation is claimed for unavailable languages. */
(()=>{'use strict';
if(window.LuxNativeShell)return;
const d=document, root=d.documentElement;
const core=()=>window.LuxLang;
const supported=()=>core()?.supported||['ar','en','nl'];
const rtl=l=>['ar','he','fa'].includes(l)?'rtl':'ltr';
let requested=core()?.get()||new URLSearchParams(location.search).get('lang')||'ar';
if(!supported().includes(requested))requested='ar';
let control,actual,context,notice,ready=false,headerObserver;
const names=l=>core()?.names?.[l]||l;
const common=new Set(['','index','home','library','faith','memory','research','luxdot-hypotheses','projects','media','radio','tv','world-calendar','calendar','what-is-luxdot','corrections']);
function contentAnchor(){
 const main=d.querySelector('main');
 let node=main;while(node&&node.parentElement!==d.body)node=node.parentElement;
 return node||d.body.firstChild;
}
function pageLinks(){
 const legacy=d.querySelectorAll('[data-lux-legacy-header]');
 const a=[];
 for(const h of legacy)for(const link of [...h.querySelectorAll('a[href]')]){
  const raw=link.getAttribute('href');if(!raw)continue;
  if(raw.startsWith('#')){a.push(link);continue}
  try{const u=new URL(raw,location.href),name=u.pathname.replace(/\/+$/,'').split('/').pop().replace(/\.html$/i,'');
   if(u.origin===location.origin&&!common.has(name))a.push(link)
  }catch{}
 }
 if(a.length){context=d.createElement('nav');context.className='lux-native-context';context.setAttribute('aria-label','Related page navigation');context.append(...a);d.body.insertBefore(context,contentAnchor())}
}
function nativeOptions(){
 const listed=(d.body.dataset.luxNativeLanguages||'').trim().split(/\s+/).filter(Boolean);
 return listed.length?listed:[...control?.options||[]].map(o=>o.value).filter(x=>supported().includes(x));
}
function selectedContent(){
 const available=nativeOptions();
 return available.includes(control?.value)?control.value:available.includes(requested)?requested:available.includes('en')?'en':available[0]||requested;
}
function applyGlobal(mark=false){
 if(!supported().includes(requested))return;
 window.__LUX_LANG=requested;
 try{
  localStorage.setItem('luxdot.lang',requested);
  if(mark)localStorage.setItem('luxdot.lang.explicit','1');
  const u=new URL(location.href);
  if(u.searchParams.get('lang')!==requested){u.searchParams.set('lang',requested);history.replaceState(history.state,'',u)}
 }catch{}
 root.dataset.luxLang=requested;
 root.dataset.luxNativeContentLang=actual||requested;
 if(control){
  root.lang=requested;root.dir=rtl(requested);
  for(const el of d.querySelectorAll('main, [data-lux-native-content]')){
   el.lang=actual;el.dir=rtl(actual)
  }
  if(context){context.lang=actual;context.dir=rtl(actual)}
 }
 const header=d.querySelector('.lux-header-43108');
 if(header){
  header.lang=requested;header.dir=rtl(requested);
  if(!headerObserver){
   const measure=()=>root.style.setProperty('--lux-native-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');
   measure();
   if(window.ResizeObserver){headerObserver=new ResizeObserver(measure);headerObserver.observe(header)}
   window.addEventListener('resize',measure);
  }
 }
 if(control&&actual!==requested&&!root.dataset.luxTranslationMode){
  if(!notice){notice=d.createElement('p');notice.className='lux-native-locale-note';notice.setAttribute('role','status');d.body.insertBefore(notice,contentAnchor())}
  notice.hidden=false;
  const c=requested==='ar'?['لغة الموقع: ',' · محتوى هذه الصفحة متاح حالياً بـ ']:requested==='nl'?['Websitetaal: ',' · Deze pagina is momenteel beschikbaar in ']:['Site language: ',' · This page is currently displayed in '];
  notice.textContent=c[0]+names(requested)+c[1]+names(actual);
  notice.lang=['ar','nl'].includes(requested)?requested:'en';notice.dir=rtl(notice.lang);notice.dataset.luxLegacyLocaleNotice='1'
 }else if(notice)notice.hidden=true;
 if(header)d.dispatchEvent(new CustomEvent('luxdot-language-ready',{detail:{lang:requested}}));
}
function changeLanguage(l){
 if(!ready||!control||!supported().includes(l))return false;
 if(d.body.dataset.luxNativeLanguageMode==='reload'){
  core()?.navigate(l);return true
 }
 if(control.disabled)return true; // do not disrupt running local activities
 if(l===requested)return true;
 if(!nativeOptions().includes(l)||['auto-requested','auto-selected','fallback-untranslated'].includes(root.dataset.luxTranslationMode)){core()?.navigate(l);return true}
 const available=nativeOptions();if(!available.length)return false;
 requested=l;
 const shown=available.includes(l)?l:available.includes('en')?'en':available[0];
 if(control.value!==shown){control.value=shown;control.dispatchEvent(new Event('change',{bubbles:true}))}
 actual=selectedContent();
 applyGlobal(true);
 d.querySelector('.lux-lang-menu')?.classList.remove('open');
 d.querySelector('.lux-lang-btn')?.setAttribute('aria-expanded','false');
 return true
}
function prepare(){
 if(ready||!d.body)return;
 ready=true;control=d.querySelector('[data-lux-native-language]');
 pageLinks();
 actual=control?selectedContent():requested;
 if(control&&nativeOptions().includes(requested)&&control.value!==requested&&!control.disabled){control.value=requested;control.dispatchEvent(new Event('change',{bubbles:true}));actual=selectedContent()}
 // The application may have rewritten URL or stored its fallback locale
 // while booting. Restore the global selection after its native rendering.
 applyGlobal();
}
window.LuxNativeShell={get:()=>requested,changeLanguage,prepare,refresh:()=>{if(ready)applyGlobal()}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',prepare,{once:true});else prepare();
})();
