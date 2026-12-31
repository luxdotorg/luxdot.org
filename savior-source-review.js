/* Native language selection for reviewed atlas branches; source-bound full editorial locales where available. */
(()=>{
"use strict";
const d=document, root=d.documentElement, hero=d.getElementById('lx17-atlas-hero'), main=d.getElementById('lx17-atlas-main'), box=d.getElementById('lx16-evidence'), notes=d.getElementById('lx17-legacy-notes');
const baseline=['ar','en','nl'], rtl=['ar','he','fa'];
const lang=()=> (new URLSearchParams(location.search).get('lang')||root.lang||'ar').toLowerCase().split('-')[0];
const direction=l=>rtl.includes(l)?'rtl':'ltr';
const path=location.pathname.replace(/^\/+|\/$/g,'')+(location.pathname.endsWith('.html')?'':'.html');
const pack=window.LuxDotSaviorLocales, record=pack?.records?.[path];
const text=e=>e?.textContent.trim();
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const set=(e,v,en)=>{e.textContent=v;e.dataset.luxBiEnglish=en;};
const questionNodes=panel=>[panel.querySelector('h3'),...panel.querySelectorAll('.lx16-sides article > p'),panel.querySelector(':scope > h4 + p')];
const archiveNodes=panel=>[...(panel.querySelector('.grid')?.querySelectorAll('p,li')||[]),...(record?.extraSelectors||[]).map(selector=>panel.querySelector(selector))];
let localState=null;
function prepare(){
 if(!record||!hero||!main||!box||!notes)return null;
 const groups=[...hero.querySelectorAll('.kicker,h1,.lead,.meta > .tag')];
 const raw=box.querySelector('[data-lx16-lang="ar"]'),template=box.querySelector('[data-lx16-lang="en"]'),archive=notes.querySelector(':scope > div[lang="ar"]');
 if(groups.length!==4||!raw||!template||!archive)return null;
 const actual=[text(groups[1].querySelector('[data-lx17-lang="ar"]')),text(groups[2].querySelector('[data-lx17-lang="ar"]')),...questionNodes(raw).slice(1).map(text),...archiveNodes(archive).map(text)];
 if(text(questionNodes(raw)[0])!==actual[1]||raw.querySelector('.lx16-disposition')?.dataset.disposition!=='historical-context'||!equal(actual,record.source)||!pack.languages.every(l=>record.locales[l]?.length===record.source.length&&pack.labels[l]?.length===18))return null;
 const originalHero=Object.fromEntries(baseline.map(l=>[l,groups.map(e=>text(e.querySelector('[data-lx17-lang="'+l+'"]')))]));
 const originalSummary=notes.querySelector('summary');
 if(!originalSummary)return null;
 return {groups,originalHero,originalSummary,template:template.cloneNode(true),archive:archive.cloneNode(true),foot:d.querySelector('footer.wrap.foot'),current:null};
}
localState=prepare();
function localUpdate(l){
 const s=localState, v=record.locales[l], en=record.locales.en, c=pack.labels[l], ce=pack.labels.en;
 if(s.current===l)return;
 const heroValues=s.originalHero[l]||[c[9],v[0],v[1],c[10]], heroEn=s.originalHero.en;
 s.groups.forEach((g,i)=>{const span=d.createElement('span');span.dataset.lx17Lang=l;span.lang=l;set(span,heroValues[i],heroEn[i]);g.replaceChildren(span);g.dataset.luxBiEnglish=heroEn[i]});
 hero.lang=l;hero.dir=direction(l);
 // Retain original reviewed panels and clone the English structure for other locales.
 let panel=box.querySelector('[data-lx16-lang="'+l+'"]');
 if(!panel){panel=s.template.cloneNode(true);panel.dataset.lx16Lang=l;box.append(panel)}
 for(const e of box.querySelectorAll('[data-lx16-lang]'))e.hidden=e!==panel;
 panel.lang=l;panel.dir=direction(l);
 const q=questionNodes(panel);
 q.forEach((e,i)=>set(e,v[i+1],en[i+1]));
 const h4=[...panel.querySelectorAll('h4')];
 [[panel.querySelector('h2'),0],[panel.querySelector('.lx16-disposition'),1],[h4[0],2],[h4[1],3],[h4[2],4]].forEach(([e,i])=>set(e,c[i],ce[i]));
 const foot=panel.querySelector('.lx16-foot'), link=foot.querySelector('a');
 const caution=d.createElement('span'), date=d.createElement('span');
 set(caution,c[11],ce[11]);set(date,c[12]+' ',ce[12]+' ');set(link,c[5],ce[5]);
 const u=new URL(link.getAttribute('href'),location.origin);u.searchParams.set('lang',l);link.href=u.pathname+u.search+u.hash;
 foot.replaceChildren(caution,d.createElement('br'),date,link);
 box.setAttribute('aria-label',c[0]);
 box.querySelectorAll('a[href^="http"]').forEach(a=>{a.lang='en';a.dataset.luxOriginal=''});
 // Keep the archival note status explicit, and use only a complete authored translation.
 const archive=s.archive.cloneNode(true);archive.lang=l;archive.dir=direction(l);archive.dataset.luxSaviorArchive=l;
 archiveNodes(archive).forEach((e,i)=>set(e,v[i+5],en[i+5]));
 const headings=[...archive.querySelector('.grid').querySelectorAll('h2,h3'),archive.querySelector('.sources h2')];
 [13,14,15,6,16].forEach((i,j)=>set(headings[j],c[i],ce[i]));
 set(archive.querySelector('.sources p'),c[17],ce[17]);archive.querySelectorAll('a').forEach(a=>{if(a.hasAttribute('data-lux-bi-english')){a.lang=l;delete a.dataset.luxOriginal}else{a.lang='en';a.dataset.luxOriginal=''}});
 const summarySpan=d.createElement('span');set(summarySpan,c[7],ce[7]);s.originalSummary.replaceChildren(summarySpan);s.originalSummary.dataset.luxBiEnglish=ce[7];
 for(const el of notes.querySelectorAll(':scope > div'))el.remove();
 notes.append(archive);notes.lang=l;notes.dir=direction(l);
 if(s.foot){const span=d.createElement('span');set(span,c[8],ce[8]);s.foot.replaceChildren(span);s.foot.lang=l;s.foot.dir=direction(l);s.foot.setAttribute('translate','no')}
 main.lang=l;main.dir=direction(l);main.dataset.luxNativeLanguage=pack.languages.join(',');main.dataset.luxSaviorEditorialLocale=l;root.dataset.luxNativeContentLang=l;
 s.current=l;d.title=v[0]+' · LuxDot';window.LuxDotBilingual?.refresh();
}
function update(){
 const requested=lang();
 if(localState){localUpdate(pack.languages.includes(requested)?requested:'en');return}
 const l=baseline.includes(requested)?requested:'en';
 for(const el of d.querySelectorAll('[data-lx17-lang]'))el.hidden=el.dataset.lx17Lang!==l;
 for(const el of d.querySelectorAll('#lx17-atlas-hero,#lx17-legacy-notes'))el.dir=direction(l);
}
update();
new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['lang','dir']});
window.addEventListener('popstate',update);
})();
