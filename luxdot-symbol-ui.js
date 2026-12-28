
(()=>{
'use strict';
const BASE='/assets/icons/luxdot-symbols/';
const I={
 home:'home.svg',
 library:'library.svg',
 faith:'traditions.svg',
 memory:'memory.svg',
 research:'research.svg',
 signal:'signal.svg',
 radio:'radio.svg',
 tv:'tv.svg',
 media:'signal.svg',
 projects:'projects.svg',
 engineering:'engineering.svg',
 language:'language-switch.svg',
 info:'info.svg',
 correct:'correct.svg',
 challenge:'challenge.svg',
 report:'report.svg',
 certificate:'living-book.svg',
 atlas:'atlas.svg',
 knowledge:'knowledge.svg',
 investigation:'investigation.svg',
 calendar:'calendar.svg',
 livingBook:'living-book.svg',
 creativity:'creativity.svg'
};
const A={
 ar:{
  home:['الرئيسية','العودة إلى الصفحة الرئيسية'],library:['المكتبة','المكتبة والكتب'],
  faith:['التقاليد والأديان','التقاليد والأديان والمعتقدات'],memory:['الذاكرة','الذاكرة الحية'],
  research:['الأبحاث الحية','البحث العلمي وسماء المعرفة'],signal:['المرصد','مرصد لوكسدوت'],
  radio:['إذاعة نقطة نور','البث الصوتي من الشام'],tv:['نقطة نور المرئية','البث المرئي'],
  media:['المرصد','مرصد لوكسدوت الإعلامي والمعرفي'],projects:['المشاريع والأنظمة','المشاريع والأنظمة'],
  engineering:['الهندسة','المشاريع والهندسة'],language:['اللغة','تغيير اللغة'],
  info:['التعريف','تعريف LuxDot'],correct:['تصحيح','تصحيح معلومة أو مصدر'],
  challenge:['اعتراض','اعتراض منهجي على استنتاج أو فرضية'],report:['تبليغ','إبلاغ عن خلل أو رابط أو مشكلة'],
  certificate:['الشهادة','الشهادة أو التقرير'],atlas:['الأطلس','الخرائط والأطالس'],
  knowledge:['شبكة المعرفة','العلاقات بين العقد'],investigation:['البحث والتقصي','فحص الأدلة والمصادر'],
  calendar:['الرزنامة','هوية اليوم والوقت'],livingBook:['الكتاب الحي','الكتاب الحي'],
  creativity:['الإبداع','الأفكار والابتكار']
 },
 en:{
  home:['Home','Home'],library:['Library','Library and books'],faith:['Traditions & Faiths','Faiths and traditions'],
  memory:['Memory','Living memory'],research:['Live Research','Science and research observatory'],signal:['Observatory','LuxDot Observatory'],
  radio:['LuxDot Radio','Live audio from Chaam'],tv:['LuxDot TV','Visual channel'],media:['Observatory','LuxDot Media Observatory'],
  projects:['Projects & Systems','LuxDot projects and systems'],engineering:['Engineering','Engineering projects'],language:['Language','Change language'],
  info:['About','About LuxDot'],correct:['Correct','Correct a claim or source'],challenge:['Challenge','Challenge an inference'],
  report:['Report','Report a bug or broken link'],certificate:['Certificate','Certificate or report'],atlas:['Atlas','Maps and atlases'],
  knowledge:['Knowledge Network','Connected knowledge'],investigation:['Research','Evidence investigation'],
  calendar:['Calendar','Today and time'],livingBook:['Living Book','The Living Book'],creativity:['Creativity','Ideas and innovation']
 }
};
function lang(){return (new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'ar').toLowerCase()}
function tx(k){return (A[lang()]||A.en)[k]||(A.en[k]||[k,k])}
function keyFromHref(href){
 const p=(href||'').split('?')[0].split('#')[0],f=p.split('/').pop();
 const m={'index.html':'home','home.html':'home','library.html':'library','faith.html':'faith','memory.html':'memory',
 'research.html':'research','radio.html':'radio','tv.html':'tv','media.html':'media','projects.html':'projects',
 'calendar.html':'calendar','world-calendar.html':'calendar','knowledge-graph.html':'knowledge','visual-library.html':'atlas',
 'what-is-luxdot.html':'info'};
 return m[f]||null;
}
function iconHTML(key,label,desc){
 const src=BASE+(I[key]||I.info)+'?v=stone2';
 return `<img class="lux-color-icon" src="${src}" alt="" aria-hidden="true"><span class="lux-symbol-tooltip" role="tooltip"><b>${label}</b><small>${desc}</small></span>`;
}
function decorateHeader(){
 document.querySelectorAll('.lux-main-nav a, header nav a, .site-header nav a').forEach(a=>{
  const key=keyFromHref(a.getAttribute('href'));if(!key)return;
  const [label,desc]=tx(key);a.classList.add('lux-symbol-nav','lux-color-nav');
  a.setAttribute('aria-label',label);a.setAttribute('title',label);a.innerHTML=iconHTML(key,label,desc);
 });
 document.querySelectorAll('[data-lang-switch],.language-switcher,.lang-switcher,button[aria-label*="language" i]').forEach(b=>{
  const [label,desc]=tx('language');b.classList.add('lux-symbol-nav','lux-color-nav','lux-symbol-control');
  b.setAttribute('aria-label',label);b.setAttribute('title',label);b.innerHTML=iconHTML('language',label,desc);
 });
}
// LX-HEADER-FIT-001: a single accessible utility menu in the shared header row.
function addUtilityStrip(){
 const header=document.querySelector('.lux-header-43108'),inner=header?.querySelector('.lux-header-inner');
 if(!inner||inner.querySelector('.lx-header-utility'))return;
 const nav=inner.querySelector('.lux-main-nav'),toggle=inner.querySelector('.lux-menu-toggle');
 // Keep the existing visual rail, but remove its redundant About shortcut.
 inner.querySelectorAll('.lux-signal-strip-41832 [data-sig32="help"],.lux-signal-strip-41832 [data-sig32="inquiry"]').forEach(a=>a.remove());
 header.querySelectorAll('.lux-symbol-utility-strip').forEach(x=>x.remove());
 const menu=document.createElement('details');menu.className='lx-header-utility';
 const summary=document.createElement('summary');summary.textContent='⋯';summary.setAttribute('aria-expanded','false');
 const list=document.createElement('div');list.className='lx-header-utility-menu';
 menu.append(summary,list);
 inner.insertBefore(menu,inner.querySelector('.lux-language')||null);
 const names={
  ar:['المزيد: التعريف ومراجعة المحتوى','التعريف بلوكسدوت','مراجعة المحتوى','اعتراض','تصحيح','تبليغ','المرصد','إذاعة نقطة نور','نقطة نور المرئية','الرزنامة العالمية','دليل الطيف المعرفي'],
  en:['More: About and content review','About LuxDot','Review content','Challenge','Correct','Report','Observatory','LuxDot Radio','LuxDot TV','Global Calendar','Knowledge Spectrum'],
  nl:['Meer: uitleg en inhoud controleren','Over LuxDot','Inhoud controleren','Bezwaar','Corrigeren','Melden','Observatorium','LuxDot Radio','LuxDot TV','Wereldkalender','Kennisspectrum']
 };
 const current=()=>window.LuxNativeShell?.get?.()||window.LuxLang?.get?.()||lang();
 function render(){
  const l=current(),t=names[l]||names.en;
  summary.setAttribute('aria-label',t[0]);summary.title=t[0];list.dir=['ar','he','fa'].includes(l)?'rtl':'ltr';
  list.replaceChildren();
  const link=(href,label,key,small=false)=>{
   const a=document.createElement('a'),u=new URL(href,location.origin);u.searchParams.set('lang',l);a.href=u.pathname+u.search+u.hash;
   if(small)a.className='lx-header-mobile-shortcut';
   const image=document.createElement('img');image.src=BASE+I[key]+'?v=stone2';image.alt='';image.setAttribute('aria-hidden','true');
   const span=document.createElement('span');span.textContent=label;a.append(image,span);list.append(a);
  };
  link('/what-is-luxdot.html',t[1],'info');
  const label=document.createElement('span');label.className='lx-header-utility-label';label.textContent=t[2];list.append(label);
  link('/corrections.html#challenge',t[3],'challenge');link('/corrections.html#correct',t[4],'correct');link('/corrections.html#report',t[5],'report');
  // On narrow screens the full visual rail moves into this menu.
  link('/media.html',t[6],'signal',true);link('/radio.html',t[7],'radio',true);link('/tv.html',t[8],'tv',true);
  link('/world-calendar.html',t[9],'calendar',true);link('/sls-spectrum.html',t[10],'knowledge',true);
  link('/nabd.html',l==='ar'?'نبض نقطة نور':l==='nl'?'LuxDot-puls':'LuxDot Pulse','signal',true);
 }
 function closeNav(){nav?.classList.remove('open');toggle?.setAttribute('aria-expanded','false')}
 function closeTools(){menu.open=false}
 menu.addEventListener('toggle',()=>{summary.setAttribute('aria-expanded',String(menu.open));if(menu.open){closeNav();const langMenu=inner.querySelector('.lux-lang-menu');langMenu?.classList.remove('open');inner.querySelector('.lux-lang-btn')?.setAttribute('aria-expanded','false')}});
 document.addEventListener('click',e=>{if(!menu.contains(e.target))closeTools();if(!nav?.contains(e.target)&&!toggle?.contains(e.target))closeNav()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(menu.open){closeTools();summary.focus()}else if(nav?.classList.contains('open')){closeNav();toggle?.focus()}}});
 list.addEventListener('click',e=>{if(e.target.closest('a'))closeTools()});
 render();
 // When long translated labels do not fit, collapse the primary navigation
 // instead of allowing the row to overlap the icon/locale controls.
 let queued=false;
 function fit(reset=false){
  if(reset){delete header.dataset.luxFitCompact;closeNav()}
  if(queued)return;queued=true;requestAnimationFrame(()=>{
   queued=false;
   if(!nav||getComputedStyle(nav).display==='none'||nav.classList.contains('open'))return;
   if(nav.scrollWidth>nav.clientWidth+2||inner.scrollWidth>inner.clientWidth+2)header.dataset.luxFitCompact='1';
  });
 }
 window.addEventListener('resize',()=>fit(true),{passive:true});
 document.addEventListener('luxdot-language-ready',()=>{render();fit(true)});
 document.addEventListener('luxlang',()=>{render();fit(true)});
 inner.addEventListener('click',e=>{if(e.target.closest('.lux-bi-toggle'))fit(true)});
 if(window.ResizeObserver){const observer=new ResizeObserver(()=>fit());observer.observe(inner);if(nav)observer.observe(nav)}
 document.fonts?.ready.then(()=>fit());fit();
}
function boot(){decorateHeader();addUtilityStrip()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
