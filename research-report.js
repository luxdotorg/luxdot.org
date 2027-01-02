/* LX-RPT-001 — shared cartouche reports. Runs on the public content UI, not forms or capture frames. */
(()=>{'use strict';
if(window.__lxReportLoader||new URLSearchParams(location.search).has('lxreport')||document.querySelector('[data-lux-private-page],main[data-lux-private]')||/\/(?:report-verify|player-shell|witness-vault|radio-studio|harm-dashboard|removing-harm-way|corrections|admin|login)(?:\.html)?\/?$/i.test(location.pathname))return;
window.__lxReportLoader=true;
const base='/assets/report/',version='20270101rpt22';
const privatePath=/\/(?:corrections(?:\.html)?|removing-harm-way(?:\.html)?|admin(?:[/-]|$)|[^/]*(?:vault|dashboard|private|login|account|studio|submission|complaint)[^/]*)(?:\/|$)/i;
const lex={ar:{button:'طباعة تقرير',title:'تقرير لوكسدوت',loading:'جارٍ التقاط المحتوى وإعداد التقرير…',ready:'التقرير جاهز للطباعة أو الحفظ بصيغة PDF.',print:'طباعة / حفظ PDF',manifest:'ملف التحقق JSON',verify:'التحقق من البصمة',close:'إغلاق',fail:'تعذّر إنشاء التقرير. حاول مجدداً.',fallback:'تعذّر فتح الملف المرتبط؛ تم إنشاء تقرير من محتوى الخرطوشة المتاح فقط.',page:'طباعة تقرير الصفحة'},en:{button:'Print report',title:'LuxDot report',loading:'Capturing content and preparing the report…',ready:'The report is ready to print or save as PDF.',print:'Print / save PDF',manifest:'Verification JSON',verify:'Verify fingerprint',close:'Close',fail:'Could not create the report. Try again.',fallback:'The linked dossier could not be opened; the report contains the available cartouche only.',page:'Print page report'},nl:{button:'Rapport afdrukken',title:'LuxDot-rapport',loading:'Inhoud vastleggen en rapport voorbereiden…',ready:'Rapport klaar om af te drukken of als pdf op te slaan.',print:'Afdrukken / opslaan als pdf',manifest:'Verificatie-JSON',verify:'Vingerafdruk controleren',close:'Sluiten',fail:'Het rapport kon niet worden gemaakt. Probeer opnieuw.',fallback:'Het gekoppelde dossier kon niet worden geopend; alleen de beschikbare cartouche is opgenomen.',page:'Paginarapport afdrukken'}};
const lang=()=>{let l=(new URLSearchParams(location.search).get('lang')||window.LuxLang?.get?.()||document.documentElement.lang||'ar').split('-')[0];return /^[a-z]{2,3}$/.test(l)?l:'en'};
const triggerLabels={"de":{"button":"Bericht drucken","page":"Seitenbericht drucken"},"fr":{"button":"Imprimer le rapport","page":"Imprimer le rapport de la page"},"es":{"button":"Imprimir informe","page":"Imprimir informe de la página"},"tr":{"button":"Raporu yazdır","page":"Sayfa raporunu yazdır"},"uk":{"button":"Друкувати звіт","page":"Друкувати звіт сторінки"},"pl":{"button":"Drukuj raport","page":"Drukuj raport strony"},"he":{"button":"הדפסת דוח","page":"הדפסת דוח העמוד"},"fa":{"button":"چاپ گزارش","page":"چاپ گزارش صفحه"},"hi":{"button":"रिपोर्ट प्रिंट करें","page":"पृष्ठ रिपोर्ट प्रिंट करें"},"id":{"button":"Cetak laporan","page":"Cetak laporan halaman"},"zh":{"button":"打印报告","page":"打印页面报告"},"pt":{"button":"Imprimir relatório","page":"Imprimir relatório da página"},"sw":{"button":"Chapisha ripoti","page":"Chapisha ripoti ya ukurasa"},"ku":{"button":"Raporê çap bike","page":"Rapora rûpelê çap bike"},"jv":{"button":"Cetak laporan","page":"Cetak laporan kaca"}};
const words=()=>({... (lex[lang()]||lex.en),...triggerLabels[lang()]});
const text=s=>String(s??'').replace(/\s+/gu,' ').trim();
const cardSel=['[data-lx-report-card]','.lx2-card','a.lux-sense-card','a.rg-system-card','a.ca-node','a.card','a.node','a.card-link','a.lx-review-tile','a.lx-system-link','a.px-project','.px-seed','.px-card','.lm-card','.hm-study','.kg-world','.lx2-cluster-records a','.lx2-person-card','.gi-card','.au-card','.lp-card','.av-tree > a','.lx-illustrated-cartouche','.research-card','.book-card','.library-card','.mc-card','.gw-station','.lx-system-station','.sls-page-cartouche','#luxResearchReading','#nodeDrawer','.mx-drawer','.rg-detail-card','.lx2-sky button','main a:has(>h2,>h3,>h4)','main article.card','main section.card'].join(',');
const excluded='nav,.top,.r-top,.lux-main-nav,.lux-header-43108,.lx2-landing-pet,.leaflet-container,.mapboxgl-map,form,svg,[data-lux-private],[data-lux-private-page],[data-report-private],[data-lx-report-ui],.lux-report-dialog,.lux-search-overlay';
const outer='.gw-station,.lx-system-station';
let ready;
function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
function load(){return ready||=(async()=>{if(!window.LuxDotQR)await script(base+'luxdot-qr.js?v='+version);if(!window.LuxDotReportCore)await script(base+'luxdot-report-core.js?v='+version);return window.LuxDotReportCore})().catch(e=>{ready=null;throw e})}
function node(tag,cls,value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n}
function localizedHeading(h){if(!h)return '';const l=(h.ownerDocument.documentElement.lang||lang()).split('-')[0];const keyed=h.querySelector('[data-lux-content-key].'+(l==='ar'?'hsl-ar':'hsl-en'));return keyed?.textContent||h.innerText||h.textContent}
function titleOf(c){return text(c.dataset.reportTitle||c.dataset.title||localizedHeading(c.querySelector('h1,h2,h3,h4,strong,b,[data-title]'))||c.getAttribute('aria-label')||Array.from(c.childNodes).filter(x=>x.nodeType===3).map(x=>x.textContent).join(' '))||text(localizedHeading(document.querySelector('h1'))||document.title)}
function allow(raw){try{let u=new URL(raw,location.href);return u.origin===location.origin&&!privatePath.test(u.pathname)&&!(/\.(?:pdf|zip|mp4|mp3|jpg|webp|png|svg|json|docx|pptx|txt)$/i.test(u.pathname))&&!/\/(?:report-verify|player-shell)(?:\.html)?\/?$/.test(u.pathname)?u:null}catch{return null}}
function primary(c){
 if(c.dataset.reportMode==='card'||c.matches('#nodeDrawer,.mx-drawer,.sls-page-cartouche'))return null;
 let explicit=c.dataset.reportTarget;if(explicit)return allow(explicit);
 let a=c.matches('a[href]')?c:c.querySelector('a.rr-full,a.lx-system-link,a.px-project,a[data-report-target],a[data-research-href]');
 if(!a&&c.matches('.lx2-person-card,.research-card,.book-card,.library-card')){
  const links=[...c.querySelectorAll('a[href]')].filter(x=>allow(x.href));if(links.length===1)a=links[0];
 }
 return a?allow(a.getAttribute('href')):null;
}
function rootOf(doc,u){let a=null;if(u.hash){try{a=doc.getElementById(decodeURIComponent(u.hash.slice(1)))}catch{}if(a&&!a.matches('a,button,input'))return a}
 return doc.querySelector('[data-lx-report-content]')||doc.querySelector('main,article[role="main"],[role="main"]')||doc.body
}
function pageSource(doc,actual){return doc.querySelector('meta[name="luxdot-report-source"]')?.content||window.LuxDotReportCore.canonicalSource(actual)}
function info(c){return {code:text(c.dataset.lki||c.querySelector('[data-lki],.lki-badge,.rr-code')?.getAttribute('data-lki')||c.querySelector('.lki-badge,.rr-code')?.textContent||''),state:text(c.dataset.reportState||c.querySelector('.sls-status-chip,.sls-page-state,.px-status,.mc-status,.rr-meta,.eyebrow')?.textContent||'')}}
let captureFrame=null;
function disposeCapture(){if(captureFrame){captureFrame.remove();captureFrame=null}}
async function linkedSnapshot(c,u,C,sourceLang){
 if(u.pathname===location.pathname&&u.search===location.search&&u.hash){const target=rootOf(document,u);if(target&&target!==document.body){return C.capture(target,{source:pageSource(document,u.href),base:document.baseURI,lang:sourceLang,title:titleOf(target),scope:'full',...info(c)})}}
 const next=new URL(u.href);next.searchParams.set('lang',sourceLang);next.searchParams.set('lxreport','1');next.searchParams.set('luxembed','1');
 const f=node('iframe','lx-report-capture');f.setAttribute('aria-hidden','true');f.setAttribute('tabindex','-1');f.setAttribute('sandbox','allow-same-origin allow-scripts');f.setAttribute('data-lx-report-ui','1');f.style.cssText='position:fixed;inset:auto auto 0 -5000px;width:1100px;height:850px;opacity:0;pointer-events:none;border:0';captureFrame=f;f.src=next.href;
 try{
  const loaded=new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(new Error('load timeout')),12000);f.addEventListener('load',()=>{clearTimeout(timer);resolve()},{once:true});f.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('frame error'))},{once:true})});
  document.body.append(f);await loaded;
  const doc=f.contentDocument;if(!doc||!doc.body)throw Error('capture unavailable');
  let r=rootOf(doc,u);const start=performance.now();let prior='',stable=0;
  while(performance.now()-start<5500){await new Promise(ok=>setTimeout(ok,350));r=rootOf(doc,u);const now=text(r?.innerText||r?.textContent);if(now===prior&&now.length>80)stable++;else stable=0;prior=now;if(stable>=2&&performance.now()-start>1100)break}
  if(!r||text(r.innerText||r.textContent).length<45)throw Error('empty dossier');
  const h=u.hash?(r.querySelector('h1,h2')||doc.querySelector('h1')):(doc.querySelector('h1')||r.querySelector('h1,h2'));let meta=info(r);const fallback=info(c);
  const targetCode=doc.querySelector('[data-lki],.lki-badge')?.getAttribute('data-lki')||f.contentWindow.LuxDotLKI?.codeFor?.(u.pathname);
  return C.capture(r,{source:pageSource(doc,u.href),base:doc.baseURI,lang:(doc.documentElement.lang||sourceLang).split('-')[0],title:text(localizedHeading(h)||doc.title)||titleOf(c),scope:'full',code:targetCode||meta.code||fallback.code,state:meta.state||fallback.state});
 }finally{if(captureFrame===f)captureFrame=null;f.remove()}
}
let dialog,frame,msg,outPrint,outManifest,outVerify,activeReport,seq=0;
function makeDialog(){
 if(dialog)return;
 dialog=node('dialog','lux-report-dialog');dialog.setAttribute('data-lx-report-ui','1');dialog.setAttribute('aria-labelledby','lx-report-title');
 const top=node('header','lx-report-top'),left=node('div'),heading=node('h2','',words().title);heading.id='lx-report-title';msg=node('p','lx-report-message');msg.setAttribute('role','status');left.append(heading,msg);
 const close=node('button','lx-report-close',words().close);close.type='button';close.onclick=()=>dialog.close();top.append(left,close);
 const actions=node('div','lx-report-controls');outPrint=node('button','lx-report-primary',words().print);outPrint.type='button';outManifest=node('button','',words().manifest);outManifest.type='button';outVerify=node('a','',words().verify);outVerify.target='_blank';outVerify.rel='noopener';actions.append(outPrint,outManifest,outVerify);
 frame=node('iframe','lx-report-frame');frame.title=words().title;frame.setAttribute('sandbox','allow-same-origin allow-modals');frame.referrerPolicy='no-referrer';
 dialog.append(top,actions,frame);document.body.append(dialog);dialog.addEventListener('close',()=>{seq++;disposeCapture();frame.removeAttribute('srcdoc');activeReport=null});
 outPrint.onclick=()=>{if(!activeReport)return;try{frame.contentWindow.focus();frame.contentWindow.print()}catch{const blob=new Blob([window.LuxDotReportCore.render(activeReport)],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),120000)}};
 outManifest.onclick=()=>{if(!activeReport)return;const u=URL.createObjectURL(new Blob([JSON.stringify(activeReport,null,2)],{type:'application/json'}));const a=node('a');a.href=u;a.download=activeReport.id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)};
}
async function run(c,forcePage=false){
 const l=lang(),T=words();makeDialog();const n=++seq;disposeCapture();activeReport=null;
 dialog.dir=['ar','fa','he','ur'].includes(l)?'rtl':'ltr';dialog.lang=l;
 dialog.querySelector('#lx-report-title').textContent=T.title;dialog.querySelector('.lx-report-close').textContent=T.close;msg.textContent=T.loading;outPrint.textContent=T.print;outManifest.textContent=T.manifest;outVerify.textContent=T.verify;outPrint.disabled=true;outManifest.disabled=true;outVerify.hidden=true;frame.removeAttribute('srcdoc');if(!dialog.open)dialog.showModal();
 try{
  const C=await load();let snap,failed=false,source=pageSource(document,location.href);
  if(!forcePage&&typeof c.__lxReportResolve==='function'){const custom=c.__lxReportResolve();snap=C.capture(custom.root,{source:custom.source||source,base:document.baseURI,lang:l,title:custom.title||titleOf(c),scope:custom.scope||'index',...info(c)})}
  else{
   let u=forcePage?null:primary(c);
   if(u){try{snap=await linkedSnapshot(c,u,C,l)}catch{failed=true}}
   if(!snap){const root=forcePage?rootOf(document,new URL(location.href)):c.matches('.sls-page-cartouche')?rootOf(document,new URL(location.href)):c;const page=forcePage||c.matches('.sls-page-cartouche');snap=C.capture(root,{source:source,base:document.baseURI,lang:l,title:page?titleOf(root):titleOf(c),scope:failed?'fallback':page?'page':'card',...info(c)});if(failed&&u)snap.links.unshift({url:C.canonicalSource(u.href),label:titleOf(c)})}
  }
  if(n!==seq||!dialog.open)return;
  const report=await C.create(snap);if(n!==seq||!dialog.open)return;activeReport=report;outVerify.href=C.verifyUrl(report);outVerify.hidden=false;
  frame.onload=async()=>{if(n!==seq||!dialog.open)return;try{await Promise.race([Promise.all([frame.contentDocument.fonts.ready,...Array.from(frame.contentDocument.images,i=>i.decode().catch(()=>{}))]),new Promise(ok=>setTimeout(ok,4000))])}catch{}if(n!==seq||!dialog.open)return;outPrint.disabled=false;outManifest.disabled=false;msg.textContent=(failed?T.fallback+' ':'')+T.ready};
  frame.srcdoc=C.render(report);
 }catch(e){if(n===seq){msg.textContent=T.fail;console.warn('LuxDot report',e)}}
}
// Small, accessible printer control: no text inside the cartouche, label stays available on hover and to screen readers.
function reportButton(label){
 const b=node('button','lx-report-trigger');b.type='button';b.setAttribute('data-lx-report-ui','1');
 b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-3a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3a2 2 0 0 1-2 2h-2M7 14h10v7H7zM17 11h.01"/></svg>';
 setButtonLabel(b,label);return b
}
function setButtonLabel(b,label){if(b.getAttribute('aria-label')!==label){b.setAttribute('aria-label',label);b.title=label}}
const buttons=new WeakMap();
function decorate(card){
 if(!(card instanceof HTMLElement)||card.closest(excluded)||privatePath.test(location.pathname)||card.closest('a,button')&&card.closest('a,button')!==card)return;
 if(card.closest(outer)&&!card.matches(outer))return;
 if(card.matches('#luxResearchReading')&&!card.querySelector('.rr-body'))return;
 if(card.matches('#nodeDrawer,.mx-drawer,.rg-detail-card')&&!card.querySelector('h2,h3,[data-title]'))return;
 if(card.matches('.sls-page-cartouche')&&!card.parentElement)return;
 if(!card.matches('.sls-page-cartouche,#luxResearchReading,#nodeDrawer,.mx-drawer,.rg-detail-card')&&!card.querySelector('h1,h2,h3,h4,strong,b,span,p,img')&&text(card.textContent).length<3)return;
 const existing=buttons.get(card);if(existing?.isConnected){setButtonLabel(existing,words().button+' · '+titleOf(card));return}
 const b=reportButton(words().button+' · '+titleOf(card));b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();run(card)});buttons.set(card,b);
 const actions=node('div','lx-report-card-actions');actions.setAttribute('data-lx-report-ui','1');actions.append(b);
 if(card.matches('a,button,[role="button"],[role="link"]')){
  let wrap=card.parentElement;if(!wrap?.classList.contains('lx-report-card-frame')){wrap=node('div','lx-report-card-frame');const st=getComputedStyle(card);wrap.style.gridColumn=st.gridColumn;wrap.style.gridRow=st.gridRow;wrap.style.order=st.order;card.before(wrap);wrap.append(card)}wrap.append(actions)
 }else if(card.matches('#luxResearchReading')){(card.querySelector('.rr-footer')||card).append(actions)}
 else if(card.matches('.sls-page-cartouche'))card.append(actions);else card.append(actions);
}
function scan(root=document){
 if(root.nodeType===1&&root.matches(cardSel))decorate(root);
 root.querySelectorAll?.(cardSel).forEach(decorate);
}
function pageButton(){
 if(privatePath.test(location.pathname)||document.querySelector('.sls-page-cartouche,.lx-report-page-trigger')||!document.querySelector('main'))return;
 const root=document.querySelector('main'),h=root.querySelector('h1');if(!h)return;const b=reportButton(words().page);b.classList.add('lx-report-page-trigger');b.onclick=()=>run(root,true);h.after(b)
}
function boot(){if(!document.body||privatePath.test(location.pathname))return;
 scan();setTimeout(pageButton,1200);let q=new Set(),pending=false;
 const obs=new MutationObserver(records=>{for(const r of records){if(r.target instanceof HTMLElement){const c=r.target.closest(cardSel);if(c)q.add(c)}for(const n of r.addedNodes)if(n.nodeType===1&&!n.matches('[data-lx-report-ui]'))q.add(n)}if(!pending&&q.size){pending=true;requestAnimationFrame(()=>{const batch=q;q=new Set();pending=false;for(const x of batch)if(x.isConnected)scan(x)})}});
 obs.observe(document.body,{childList:true,subtree:true});document.addEventListener('luxdot-editorial-localized',()=>scan());document.addEventListener('luxlang',()=>setTimeout(()=>{scan();const x=document.querySelector('.lx-report-page-trigger');if(x)setButtonLabel(x,words().page)},80));
}
window.LuxDotReports={report:run,scan};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,300),{once:true});else setTimeout(boot,300);
})();
