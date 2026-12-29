/* Translate a bounded, previously reviewed claim; never synthesize or replace the source dossier. */
(()=>{'use strict';
const L=window.LuxDotResearchLocales29;if(!L)return;
const lang=()=>{const l=new URLSearchParams(location.search).get('lang')||window.LuxLang?.get?.()||document.documentElement.lang;return L.languages.includes(l)?l:'en'};
const path=()=>{const p=location.pathname.replace(/^\/+|\/$/g,'');return p.endsWith('.html')?p:p+'.html'};
const dir=l=>['ar','fa','he'].includes(l)?'rtl':'ltr';
let catalogPromise,qualityPromise;
const json=url=>fetch(url).then(r=>{if(!r.ok)throw Error('LX30 '+r.status);return r.json()});
const quality=()=>qualityPromise||=json('/data/research-quality.json?v=cycle30');
function verified(record,quality){if(!record)return false;const c=quality?.claims?.[record.claimIndex];return !!(c&&c.claim?.[1]===record.anchorClaim&&c.scope?.[1]===record.anchorScope&&Array.isArray(c.sources)&&c.sources.length&&JSON.stringify(c.sources.map(s=>s.url))===JSON.stringify(record.anchorSources))}
function validatedCatalog(records,qualityRecords){
 if(!records||typeof records!=='object'||!qualityRecords||typeof qualityRecords!=='object')throw Error('LX30 invalid catalog');
 return Object.fromEntries(Object.entries(records).filter(([p,r])=>verified(r,qualityRecords[p])));
}
const catalog=()=>catalogPromise||=Promise.all([json('/data/research-excerpts29.json?v=32'),quality()]).then(([d,q])=>validatedCatalog(d.records,q.records));
function safeSource(s){try{const u=new URL(s.url);return ['http:','https:'].includes(u.protocol)?u:null}catch{return null}}
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a};
function readingWords(r,l){const v=r?.readingEdition?.translations?.[l];return [31,32].includes(r?.readingEdition?.stage)&&Array.isArray(v)&&v.length===3&&v.every(x=>typeof x==='string'&&x.trim())?v:null}
function restoreOriginal(){
 const prior=document.getElementById('lx31-reading'),archive=document.getElementById('lx31-original'),printer=prior?.querySelector('.lx-report-page-trigger');
 if(archive){archive.open=true;archive.removeAttribute('data-report-private');if(printer)archive.querySelector('h1')?.after(printer)}
 prior?.remove();
}
function mountReading(main,r,l,words,evidence,t,p){
 const archive=document.getElementById('lx31-original'),v=readingWords(r,l);
 if(!archive||!v)return false;
 const old=document.getElementById('lx31-reading');
 if(old?.lang===l)return true;
 const article=el('article',undefined,'lx31-reading');article.id='lx31-reading';article.lang=l;article.dir=dir(l);article.setAttribute('translate','no');article.classList.add('notranslate');article.dataset.luxLocalized=l;article.setAttribute('data-lx-report-content','');
 article.append(el('p',t('Research reading edition'),'lx31-kicker'),el('h1',words[0]),el('p',t('Editorial translation draft; not a review of every historical detail.'),'lx31-note'));
 const part=(title,body)=>{const s=el('section');s.append(el('h2',t(title)),el('p',body));return s};
 article.append(part('Context and concept',v[0]),evidence,part('Reading it in LuxDot',v[1]),part('Open research questions',v[2]));
 const register=el('a',t('Open research quality register'));register.href='/research-quality.html?lang='+encodeURIComponent(l)+'&q='+encodeURIComponent(p);article.append(register);
 if(p==='edith-stein.html'){
  const priorLink=archive.querySelector('a[href^="witness.html?source=edith-stein"]');
  if(priorLink){const u=new URL(priorLink.getAttribute('href'),location.href);u.searchParams.set('lang',l);const a=el('a',t('Share testimony or a memory'));a.href=u.pathname+u.search;const box=el('p');box.append(a);article.append(box)}
 }
 // Move the existing printer when present; its handler still captures the current page.
 const printer=main.querySelector('.lx-report-page-trigger');if(printer)article.querySelector('h1').after(printer);
 if(old)old.replaceWith(article);else archive.before(article);
 const summary=archive.querySelector('summary');summary.textContent=t('Earlier dossier and original review');summary.lang=l;summary.dir=dir(l);
 for(const id of ['lx15-source','lx16-evidence']){const legacy=document.getElementById(id);if(legacy&&!archive.contains(legacy))archive.append(legacy)}
 archive.setAttribute('data-report-private','');if(!old){let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}archive.open=!!(target&&archive.contains(target));}
 // Preserve existing fragment links to archived sections, even after localization.
 if(!archive.dataset.lx32HashBound){archive.dataset.lx32HashBound='1';window.addEventListener('hashchange',()=>{let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(target&&archive.contains(target)){archive.open=true;target.scrollIntoView()}})}
 document.title=words[0]+' · LuxDot';
 return true;
}
let mountVersion=0;
async function mount(){
 const p=path(),main=document.querySelector('main');if(!main||!main.hasAttribute('data-lux-evidence29'))return;
 const ver=++mountVersion;
 try {
  const [records,q]=await Promise.all([catalog(),quality()]),r=records[p],qr=q.records?.[p];
  if(ver!==mountVersion)return;
  const old=document.getElementById('lx29-reviewed-evidence'),l=lang(),words=r?.translations?.[l];
  if(!r||!verified(r,qr)||!words){restoreOriginal();old?.remove();return}
  const t=k=>L.lookup(l,k)||k;
  const section=el('section',undefined,'lx29-evidence');section.id='lx29-reviewed-evidence';section.lang=l;section.dir=dir(l);section.setAttribute('translate','no');section.classList.add('notranslate');section.dataset.luxLocalized=l;section.setAttribute('aria-labelledby','lx29-evidence-title');
  const label=el('h2',t('Reviewed evidence excerpt'));label.id='lx29-evidence-title';section.append(label,el('h3',words[0]));
  const dl=el('dl');dl.append(el('dt',t('What the source states')),el('dd',words[1]),el('dt',t('Scope and limitations')),el('dd',words[2]));section.append(dl);
  const links=el('div',undefined,'lx29-source-links');for(const s of qr.claims[r.claimIndex].sources){const u=safeSource(s);if(!u)continue;const a=el('a',t('Source')+' · '+u.hostname);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.title=s.title||u.hostname;links.append(a)}if(links.childElementCount)section.append(links);
  if(main.hasAttribute('data-lux-reading31')){if(mountReading(main,r,l,words,section,t,p))return;restoreOriginal();}
  section.append(el('p',t('Read the full dossier; its complete translation may not be available.'),'lx29-reading-note'));
  if(old){old.replaceWith(section);return}
  let anchor=main.querySelector('h1');while(anchor?.parentElement&&anchor.parentElement!==main)anchor=anchor.parentElement;
  if(anchor&&anchor.parentElement===main){if(anchor.tagName==='H1'&&anchor.nextElementSibling?.tagName==='P')anchor=anchor.nextElementSibling;anchor.after(section)}else main.prepend(section);
 }catch(e){if(ver===mountVersion){restoreOriginal();document.getElementById('lx29-reviewed-evidence')?.remove()}console.warn('LX30 excerpt not displayed:',e.message)}
}
window.LuxDotEvidence29={catalog,verified,validatedCatalog,lang,dir,readingWords};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
document.addEventListener('luxlang',mount);
})();
